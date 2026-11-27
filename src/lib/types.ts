export type PlatformId = 'codeur' | 'freework' | 'hellowork' | 'meteojob' | 'works404';

export type DevCategory = 'all' | 'flutter' | 'mobile' | 'web' | 'api';

export type JobStatus = 'new' | 'bookmarked' | 'applied' | 'archived';

export interface JobOffer {
  id: string;
  externalId: string;
  title: string;
  company: string;
  platform: PlatformId;
  platformLabel: string;
  category: DevCategory;
  categoryLabel: string;
  description: string;
  url: string;
  budget?: string;
  location?: string;
  isRemote?: boolean;
  publishedAt: string;
  relativeDate?: string;
  scrapedAt: string;
  skills: string[];
  status: JobStatus;
  applicantsCount?: number;
  requiresSubscription?: boolean;
}

export interface ScanResult {
  platform: PlatformId;
  platformLabel: string;
  scannedAt: string;
  count: number;
  newCount: number;
  status: 'success' | 'error';
  error?: string;
}

export interface DashboardStats {
  totalJobs: number;
  newJobs: number;
  flutterJobs: number;
  mobileJobs: number;
  webJobs: number;
  apiJobs: number;
  appliedJobs: number;
  bookmarkedJobs: number;
  remoteJobs: number;
  lastScanAt: string | null;
  platformCounts: Record<PlatformId, number>;
}
