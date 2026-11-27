import fs from 'fs';
import path from 'path';
import { JobOffer, JobStatus, ScanResult, DashboardStats, PlatformId } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const JOBS_FILE = path.join(DATA_DIR, 'jobs.json');
const SCANS_FILE = path.join(DATA_DIR, 'scans.json');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getStoredJobs(): JobOffer[] {
  ensureDataDir();
  if (!fs.existsSync(JOBS_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(JOBS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStoredJobs(jobs: JobOffer[]): void {
  ensureDataDir();
  fs.writeFileSync(JOBS_FILE, JSON.stringify(jobs, null, 2), 'utf-8');
}

export function upsertJobs(incoming: JobOffer[]): { total: number; added: number } {
  const current = getStoredJobs();
  const map = new Map<string, JobOffer>();

  for (const job of current) {
    map.set(job.id, job);
  }

  let added = 0;
  for (const job of incoming) {
    if (!map.has(job.id)) {
      map.set(job.id, job);
      added++;
    } else {
      const existing = map.get(job.id)!;
      map.set(job.id, {
        ...job,
        status: existing.status,
      });
    }
  }

  const updated = Array.from(map.values()).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  saveStoredJobs(updated);
  return { total: updated.length, added };
}

export function updateJobStatus(id: string, status: JobStatus): JobOffer | null {
  const jobs = getStoredJobs();
  const index = jobs.findIndex((j) => j.id === id);
  if (index === -1) return null;

  jobs[index].status = status;
  saveStoredJobs(jobs);
  return jobs[index];
}

export function getScanHistory(): ScanResult[] {
  ensureDataDir();
  if (!fs.existsSync(SCANS_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(SCANS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function recordScanResults(results: ScanResult[]): void {
  ensureDataDir();
  const current = getScanHistory();
  const updated = [...results, ...current].slice(0, 50);
  fs.writeFileSync(SCANS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
}

export function getDashboardStats(): DashboardStats {
  const jobs = getStoredJobs();
  const scans = getScanHistory();

  const platformCounts: Record<PlatformId, number> = {
    codeur: 0,
    freework: 0,
    hellowork: 0,
    meteojob: 0,
    works404: 0,
  };

  let newJobs = 0;
  let flutterJobs = 0;
  let mobileJobs = 0;
  let webJobs = 0;
  let apiJobs = 0;
  let appliedJobs = 0;
  let bookmarkedJobs = 0;
  let remoteJobs = 0;

  for (const job of jobs) {
    if (job.platform in platformCounts) {
      platformCounts[job.platform]++;
    }
    if (job.category === 'flutter') flutterJobs++;
    if (job.category === 'mobile') mobileJobs++;
    if (job.category === 'web') webJobs++;
    if (job.category === 'api') apiJobs++;

    if (job.status === 'new') newJobs++;
    if (job.status === 'applied') appliedJobs++;
    if (job.status === 'bookmarked') bookmarkedJobs++;
    if (job.isRemote) remoteJobs++;
  }

  const lastScanAt = scans.length > 0 ? scans[0].scannedAt : null;

  return {
    totalJobs: jobs.length,
    newJobs,
    flutterJobs,
    mobileJobs,
    webJobs,
    apiJobs,
    appliedJobs,
    bookmarkedJobs,
    remoteJobs,
    lastScanAt,
    platformCounts,
  };
}
