import * as cheerio from 'cheerio';
import { JobOffer } from '../types';
import { htmlToCleanText } from '../html';
import { categorizeOffer, formatRelativeFr } from '../categorize';

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept-Language': 'fr-FR,fr;q=0.9',
};

interface MeteojobLD {
  title?: string;
  description?: string;
  datePosted?: string;
  hiringOrganization?: { name?: string };
  jobLocation?: { address?: { addressLocality?: string; addressRegion?: string } };
  baseSalary?: { value?: { minValue?: number; maxValue?: number } };
}

async function fetchMeteojobDetail(url: string): Promise<MeteojobLD | null> {
  try {
    const res = await fetch(url, {
      headers: HEADERS,
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const $ = cheerio.load(html);
    let found: MeteojobLD | null = null;

    $('script[type="application/ld+json"]').each((_, el) => {
      if (found) return;
      try {
        const parsed = JSON.parse($(el).text());
        if (parsed['@type'] === 'JobPosting') {
          found = parsed;
        }
      } catch {
        // ignore invalid JSON-LD
      }
    });
    return found;
  } catch {
    return null;
  }
}

export async function scrapeMeteojob(searchWord?: string): Promise<JobOffer[]> {
  const queries =
    searchWord && searchWord.trim()
      ? [searchWord.trim()]
      : ['flutter', 'developpeur mobile', 'developpeur web', 'api'];

  const candidates: Array<{ href: string; id: string; rawTitle: string }> = [];
  const seen = new Set<string>();

  for (const q of queries) {
    try {
      const url = `https://www.meteojob.com/jobs?what=${encodeURIComponent(q)}`;
      const res = await fetch(url, { headers: HEADERS, cache: 'no-store' });
      if (!res.ok) continue;
      const html = await res.text();
      const $ = cheerio.load(html);

      $('a[href*="/jobs/"]').each((_, el) => {
        const href = $(el).attr('href');
        if (!href || seen.has(href)) return;
        const idMatch = href.match(/\/jobs\/(\d+)/);
        if (!idMatch) return;
        const rawTitle = $(el).text().replace(/\s+/g, ' ').trim();
        if (rawTitle.length < 5) return;

        seen.add(href);
        candidates.push({
          href: href.startsWith('http') ? href : `https://www.meteojob.com${href}`,
          id: idMatch[1],
          rawTitle,
        });
      });
    } catch (err) {
      console.error(`Error scraping Meteojob for ${q}:`, err);
    }
  }

  const limited = candidates.slice(0, 18);
  const offers: JobOffer[] = [];
  const batchSize = 9;

  for (let i = 0; i < limited.length; i += batchSize) {
    const batch = limited.slice(i, i + batchSize);
    const details = await Promise.all(batch.map((c) => fetchMeteojobDetail(c.href)));

    details.forEach((ld, idx) => {
      const item = batch[idx];
      if (!ld || !ld.description) return;

      const title = ld.title || item.rawTitle;
      const fullDescription = htmlToCleanText(ld.description);
      const { category, categoryLabel, defaultSkills } = categorizeOffer(
        `${title} ${fullDescription.slice(0, 400)}`
      );

      let budget: string | undefined;
      const val = ld.baseSalary?.value;
      if (val?.minValue && val?.maxValue) {
        budget = `${val.minValue} - ${val.maxValue} €`;
      } else if (val?.minValue) {
        budget = `${val.minValue} €`;
      }

      const loc =
        ld.jobLocation?.address?.addressLocality ||
        ld.jobLocation?.address?.addressRegion ||
        'France';
      const isRemote = /t[eé]l[eé]travail|remote|distanciel/i.test(
        `${title} ${fullDescription}`
      );
      const published = ld.datePosted ? new Date(ld.datePosted) : new Date();

      offers.push({
        id: `meteojob-${item.id}`,
        externalId: item.id,
        title,
        company: ld.hiringOrganization?.name || 'Entreprise (France)',
        platform: 'meteojob',
        platformLabel: 'Meteojob',
        category,
        categoryLabel,
        description: fullDescription,
        url: item.href,
        budget,
        location: loc,
        isRemote,
        publishedAt: published.toISOString(),
        relativeDate: formatRelativeFr(published),
        scrapedAt: new Date().toISOString(),
        skills: defaultSkills,
        status: 'new',
      });
    });
  }

  return offers;
}
