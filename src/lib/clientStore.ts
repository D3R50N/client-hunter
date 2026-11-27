/**
 * Client-side localStorage store for jobs and favorites.
 * The server still writes scanned raw jobs to data/jobs.json.
 * After a scan, we sync the results into localStorage here.
 */

import { JobOffer, JobStatus } from './types';
import { ExternalUserInfo } from './verifyKey';

const JOBS_KEY = 'jobfind_jobs';
const FAVS_KEY = 'jobfind_favorites';
const LAST_SCAN_KEY = 'jobfind_last_scan';
const API_KEY_STORAGE = 'client_hunter_api_key';
const USER_INFO_STORAGE = 'client_hunter_user';

// ─── API Key & User Info ─────────────────────────────────────────────────────

export function lsGetApiKey(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(API_KEY_STORAGE);
  } catch {
    return null;
  }
}

export function lsSetApiKey(apiKey: string): void {
  try {
    localStorage.setItem(API_KEY_STORAGE, apiKey.trim());
  } catch {}
}

export function lsClearApiKey(): void {
  try {
    localStorage.removeItem(API_KEY_STORAGE);
  } catch {}
}

export function lsGetUserInfo(): ExternalUserInfo | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_INFO_STORAGE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function lsSetUserInfo(user: ExternalUserInfo): void {
  try {
    localStorage.setItem(USER_INFO_STORAGE, JSON.stringify(user));
  } catch {}
}

export function lsClearUserInfo(): void {
  try {
    localStorage.removeItem(USER_INFO_STORAGE);
  } catch {}
}

// ─── Last Scan ───────────────────────────────────────────────────────────────

export function lsGetLastScanAt(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(LAST_SCAN_KEY);
  } catch {
    return null;
  }
}

export function lsSetLastScanAt(iso: string): void {
  try {
    localStorage.setItem(LAST_SCAN_KEY, iso);
  } catch {}
}

// ─── Jobs ───────────────────────────────────────────────────────────────────

export function lsGetJobs(): JobOffer[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(JOBS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function lsSaveJobs(jobs: JobOffer[]): void {
  try {
    localStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
  } catch {}
}

/**
 * Merge incoming (freshly scanned) jobs with existing ones,
 * preserving user-set statuses. Returns { total, added }.
 */
export function lsUpsertJobs(incoming: JobOffer[]): { total: number; added: number } {
  const current = lsGetJobs();
  const map = new Map<string, JobOffer>();
  for (const job of current) map.set(job.id, job);

  let added = 0;
  for (const job of incoming) {
    if (!map.has(job.id)) {
      map.set(job.id, job);
      added++;
    } else {
      const existing = map.get(job.id)!;
      // Preserve user status
      map.set(job.id, { ...job, status: existing.status });
    }
  }

  const updated = Array.from(map.values()).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  lsSaveJobs(updated);
  return { total: updated.length, added };
}

export function lsUpdateJobStatus(id: string, status: JobStatus): void {
  const jobs = lsGetJobs();
  const updated = jobs.map((j) => (j.id === id ? { ...j, status } : j));
  lsSaveJobs(updated);
}

// ─── Favorites (bookmarked) ──────────────────────────────────────────────────

export function lsGetFavorites(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FAVS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function lsSetFavorites(ids: string[]): void {
  try {
    localStorage.setItem(FAVS_KEY, JSON.stringify(ids));
  } catch {}
}

export function lsToggleFavorite(id: string): boolean {
  const favs = lsGetFavorites();
  const isFav = favs.includes(id);
  const updated = isFav ? favs.filter((f) => f !== id) : [...favs, id];
  lsSetFavorites(updated);
  // Also update job status to match
  const jobs = lsGetJobs();
  const updatedJobs = jobs.map((j) =>
    j.id === id ? { ...j, status: isFav ? 'new' : 'bookmarked' as JobStatus } : j
  );
  lsSaveJobs(updatedJobs);
  return !isFav;
}
