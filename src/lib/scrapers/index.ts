import { JobOffer, PlatformId, ScanResult } from '../types';
import { scrapeCodeur } from './codeur';
import { scrapeFreeWork } from './freework';
import { scrapeHelloWork } from './hellowork';
import { scrapeMeteojob } from './meteojob';
import { scrapeWorks404 } from './works404';
import { upsertJobs, recordScanResults } from '../store';

export interface ScanOptions {
  query?: string;
  platforms?: PlatformId[];
}

export async function runScraping(options: ScanOptions = {}): Promise<{
  results: ScanResult[];
  totalScraped: number;
  totalNew: number;
  jobs: JobOffer[];
}> {
  const selectedPlatforms = options.platforms || [
    'codeur',
    'freework',
    'hellowork',
    'meteojob',
    'works404',
  ];

  const tasks: Array<{
    id: PlatformId;
    label: string;
    fn: () => Promise<JobOffer[]>;
  }> = [];

  if (selectedPlatforms.includes('codeur')) {
    tasks.push({
      id: 'codeur',
      label: 'Codeur.com',
      fn: () => scrapeCodeur(options.query),
    });
  }

  if (selectedPlatforms.includes('freework')) {
    tasks.push({
      id: 'freework',
      label: 'Freelance-Info',
      fn: () => scrapeFreeWork(),
    });
  }

  if (selectedPlatforms.includes('hellowork')) {
    tasks.push({
      id: 'hellowork',
      label: 'HelloWork',
      fn: () => scrapeHelloWork(options.query),
    });
  }

  if (selectedPlatforms.includes('meteojob')) {
    tasks.push({
      id: 'meteojob',
      label: 'Meteojob',
      fn: () => scrapeMeteojob(options.query),
    });
  }

  if (selectedPlatforms.includes('works404')) {
    tasks.push({
      id: 'works404',
      label: '404Works',
      fn: () => scrapeWorks404(),
    });
  }

  let allScrapedJobs: JobOffer[] = [];

  const scanResults: ScanResult[] = await Promise.all(
    tasks.map(async (task) => {
      const timestamp = new Date().toISOString();
      try {
        const offers = await task.fn();
        allScrapedJobs = allScrapedJobs.concat(offers);
        return {
          platform: task.id,
          platformLabel: task.label,
          scannedAt: timestamp,
          count: offers.length,
          newCount: 0,
          status: 'success' as const,
        };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          platform: task.id,
          platformLabel: task.label,
          scannedAt: timestamp,
          count: 0,
          newCount: 0,
          status: 'error' as const,
          error: msg,
        };
      }
    })
  );

  const { added } = upsertJobs(allScrapedJobs);

  if (allScrapedJobs.length > 0) {
    for (const r of scanResults) {
      if (r.count > 0) {
        r.newCount = Math.round((r.count / allScrapedJobs.length) * added);
      }
    }
  }

  recordScanResults(scanResults);

  return {
    results: scanResults,
    totalScraped: allScrapedJobs.length,
    totalNew: added,
    jobs: allScrapedJobs,
  };
}
