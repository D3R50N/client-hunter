import { JobOffer } from '../types';
import { htmlToCleanText } from '../html';
import { categorizeOffer, formatRelativeFr } from '../categorize';

interface FreeWorkItem {
  id: number;
  title: string;
  slug: string;
  description?: string;
  candidateProfile?: string;
  contracts?: string[];
  minDailySalary?: number | null;
  maxDailySalary?: number | null;
  currency?: string;
  location?: { label?: string; shortLabel?: string; country?: string };
  skills?: Array<{ name: string }>;
  company?: { name?: string };
  publishedAt?: string;
  remoteMode?: string;
}

export async function scrapeFreeWork(): Promise<JobOffer[]> {
  try {
    const url = 'https://www.free-work.com/api/job_postings?contracts=contractor';

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      throw new Error(`Free-Work HTTP ${res.status}`);
    }

    const data = await res.json();
    const items: FreeWorkItem[] = Array.isArray(data)
      ? data
      : data['hydra:member'] || [];

    const offers: JobOffer[] = [];

    for (const item of items) {
      const lowerTitle = (item.title || '').toLowerCase();
      const skillsNames = (item.skills || []).map((s) => s.name.toLowerCase());
      const allText = `${lowerTitle} ${skillsNames.join(' ')}`;

      const isDev =
        /flutter|dart|mobile|ios|android|react|vue|angular|next|web|front|back|fullstack|api|node|nest|python|java|php|symfony|développeur|developer|devops|data/.test(
          allText
        );
      if (!isDev) continue;

      const { category, categoryLabel } = categorizeOffer(allText);

      let budget: string | undefined;
      if (item.minDailySalary && item.maxDailySalary) {
        budget = `${item.minDailySalary} - ${item.maxDailySalary} € / j`;
      } else if (item.minDailySalary) {
        budget = `À partir de ${item.minDailySalary} € / j`;
      } else if (item.maxDailySalary) {
        budget = `Jusqu'à ${item.maxDailySalary} € / j`;
      }

      const locationStr =
        item.location?.label || item.location?.shortLabel || 'France';
      const isRemote =
        item.remoteMode === 'full' || item.remoteMode === 'partial';

      const mainDesc = htmlToCleanText(item.description || '');
      const profileDesc = htmlToCleanText(item.candidateProfile || '');
      const fullDescription = profileDesc
        ? `${mainDesc}\n\nProfil recherché :\n${profileDesc}`
        : mainDesc;

      const published = item.publishedAt ? new Date(item.publishedAt) : new Date();

      offers.push({
        id: `freework-${item.id}`,
        externalId: String(item.id),
        title: item.title,
        company: item.company?.name || 'Client IT (France)',
        platform: 'freework',
        platformLabel: 'Freelance-Info',
        category,
        categoryLabel,
        description: fullDescription,
        url: `https://www.free-work.com/fr/tech-it/jobs/${item.slug}`,
        budget,
        location: locationStr,
        isRemote,
        publishedAt: item.publishedAt || new Date().toISOString(),
        relativeDate: formatRelativeFr(published),
        scrapedAt: new Date().toISOString(),
        skills: (item.skills || []).map((s) => s.name).slice(0, 5),
        status: 'new',
      });
    }

    return offers;
  } catch (error) {
    console.error('Error scraping Free-Work:', error);
    return [];
  }
}
