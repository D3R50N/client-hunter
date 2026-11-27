import * as cheerio from 'cheerio';
import { JobOffer } from '../types';
import { htmlToCleanText } from '../html';
import { categorizeOffer } from '../categorize';

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept-Language': 'fr-FR,fr;q=0.9',
};

async function fetch404Detail(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: HEADERS,
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const $ = cheerio.load(html);
    const metaDesc = $('meta[name="description"]').attr('content') || '';
    const mainText = htmlToCleanText($('main, .project-detail, article').first().html() || '');
    return mainText.length > metaDesc.length ? mainText : metaDesc;
  } catch {
    return null;
  }
}

export async function scrapeWorks404(): Promise<JobOffer[]> {
  const pages = [
    'https://www.404works.com/fr/projects',
    'https://www.404works.com/fr/projects/page:2',
    'https://www.404works.com/fr/projects/page:3',
  ];

  const candidates: JobOffer[] = [];
  const seen = new Set<string>();

  for (const pageUrl of pages) {
    try {
      const res = await fetch(pageUrl, { headers: HEADERS, cache: 'no-store' });
      if (!res.ok) continue;
      const html = await res.text();
      const $ = cheerio.load(html);

      $('a[href*="/fr/project/"]').each((_, el) => {
        const href = $(el).attr('href');
        const linkText = $(el).text().replace(/\s+/g, ' ').trim();
        if (!href || seen.has(href) || linkText.toLowerCase() === 'postuler') return;
        seen.add(href);

        const cardText = $(el).closest('div').parent().text().replace(/\s+/g, ' ').trim();
        const isDev =
          /d[eé]veloppe|web|mobile|flutter|api|site|application|app|react|node|php|wordpress|shopify|saas|python|logiciel|int[eé]gration/i.test(
            `${linkText} ${cardText}`
          );
        if (!isDev) return;

        const propMatch = cardText.match(/(\d+)\s+propositions?/i);
        const applicantsCount = propMatch ? parseInt(propMatch[1], 10) : undefined;

        const dateMatch = cardText.match(/Il y a\s+\d+\s+\w+/i);
        const relativeDate = dateMatch ? dateMatch[0] : 'Récent';

        const budgetMatch = cardText.match(/(\d[\d\s]*€[^A-Za-z]*)/i);
        const budget = budgetMatch ? budgetMatch[1].trim() : 'Selon devis';

        const slug = href.split('/fr/project/')[1] || href;
        const { category, categoryLabel, defaultSkills } = categorizeOffer(
          `${linkText} ${cardText}`
        );

        candidates.push({
          id: `404works-${slug.slice(0, 60)}`,
          externalId: slug,
          title: linkText,
          company: 'Client 404Works (France)',
          platform: 'works404',
          platformLabel: '404Works',
          category,
          categoryLabel,
          description: cardText,
          url: `https://www.404works.com${href}`,
          budget,
          location: /t[eé]l[eé]travail/i.test(cardText) ? 'Télétravail / France' : 'France',
          isRemote: /t[eé]l[eé]travail/i.test(cardText),
          publishedAt: new Date().toISOString(),
          relativeDate,
          scrapedAt: new Date().toISOString(),
          skills: defaultSkills,
          status: 'new',
          applicantsCount,
        });
      });
    } catch (err) {
      console.error(`Error scraping 404Works ${pageUrl}:`, err);
    }
  }

  // Enrich with detail description
  const batchSize = 8;
  for (let i = 0; i < candidates.length; i += batchSize) {
    const batch = candidates.slice(i, i + batchSize);
    const details = await Promise.all(batch.map((c) => fetch404Detail(c.url)));
    details.forEach((fullDesc, idx) => {
      if (fullDesc && fullDesc.length > 30) {
        batch[idx].description = fullDesc;
      }
    });
  }

  return candidates;
}
