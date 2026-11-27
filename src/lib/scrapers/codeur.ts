import * as cheerio from 'cheerio';
import { JobOffer, DevCategory } from '../types';
import { htmlToCleanText } from '../html';
import { categorizeOffer } from '../categorize';

interface CodeurQueryConfig {
  query: string;
  category: DevCategory;
  categoryLabel: string;
}

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'fr-FR,fr;q=0.9',
};

async function fetchCodeurDetails(url: string): Promise<{
  requiresSubscription: boolean;
  applicantsCount?: number;
  fullDescription?: string;
}> {
  try {
    const res = await fetch(url, {
      headers: HEADERS,
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return { requiresSubscription: false };

    const html = await res.text();
    const requiresSubscription =
      /r[eé]serv[eé]\s+aux\s+prestataires\s+abonn[eé]s|abonnement\s+requis/i.test(html);

    let applicantsCount: number | undefined;
    const match =
      html.match(/title="Nombre d&#39;offres"[^>]*>\s*(\d+)\s+offres?/i) ||
      html.match(/title="Nombre d'offres"[^>]*>\s*(\d+)\s+offres?/i);
    if (match) {
      applicantsCount = parseInt(match[1], 10);
    }

    const $ = cheerio.load(html);
    const descEl = $('.project-description, [class*="project-description"], .prose').first();
    const fullDescription = descEl.length
      ? htmlToCleanText(descEl.html() || '')
      : undefined;

    return { requiresSubscription, applicantsCount, fullDescription };
  } catch {
    return { requiresSubscription: false };
  }
}

export async function scrapeCodeur(searchWord?: string): Promise<JobOffer[]> {
  const isGeneric =
    !searchWord ||
    searchWord.toLowerCase() === 'developpeur' ||
    searchWord.toLowerCase() === 'dev';

  const configs: CodeurQueryConfig[] =
    !isGeneric && searchWord
      ? [{ query: searchWord, ...categorizeOffer(searchWord) }]
      : [
          { query: 'flutter', category: 'flutter', categoryLabel: 'Mobile Flutter' },
          { query: 'mobile', category: 'mobile', categoryLabel: 'Mobile App' },
          { query: 'api', category: 'api', categoryLabel: 'API & Backend' },
          { query: 'web', category: 'web', categoryLabel: 'Web Dev' },
        ];

  const results: JobOffer[] = [];
  const seenUrls = new Set<string>();

  for (const cfg of configs) {
    try {
      const url = `https://www.codeur.com/projects?q=${encodeURIComponent(cfg.query)}`;
      const res = await fetch(url, {
        headers: HEADERS,
        cache: 'no-store',
      });

      if (!res.ok) continue;

      const html = await res.text();
      const $ = cheerio.load(html);

      $('a[href*="/projects/"]').each((_, el) => {
        const href = $(el).attr('href');
        if (!href || href.includes('?') || href === '/projects') return;
        if (seenUrls.has(href)) return;
        seenUrls.add(href);

        const fullUrl = `https://www.codeur.com${href}`;
        const ariaLabel = $(el).attr('aria-label');
        const lines = $(el)
          .text()
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);

        const title = ariaLabel || lines[0] || 'Projet Développeur Freelance';

        let budget = 'Selon devis';
        let dateStr = 'Récemment';
        let desc = '';
        let applicantsCount: number | undefined;

        for (const l of lines) {
          if (l.includes('€')) {
            budget = l;
          }
          const offersMatch = l.match(/^(\d+)\s+Offres?$/i);
          if (offersMatch) {
            applicantsCount = parseInt(offersMatch[1], 10);
          }
          if (
            l.startsWith('Il y a') ||
            l.includes('heure') ||
            l.includes('jour') ||
            l.includes('min')
          ) {
            dateStr = l;
          }
          if (l.length > 40 && !desc && l !== title) {
            desc = l;
          }
        }

        const { category, categoryLabel, defaultSkills } = categorizeOffer(
          `${title} ${desc}`
        );

        const id = href.replace('/projects/', '').split('-')[0] || Math.random().toString();

        results.push({
          id: `codeur-${id}`,
          externalId: id,
          title: title.slice(0, 120),
          company: 'Client Codeur.com (France)',
          platform: 'codeur',
          platformLabel: 'Codeur.com',
          category,
          categoryLabel,
          description:
            desc ||
            `Projet freelance déposé sur Codeur.com : ${title}. Accédez à l'offre pour déposer une proposition et postuler.`,
          url: fullUrl,
          budget,
          location: 'Télétravail / France',
          isRemote: true,
          publishedAt: new Date().toISOString(),
          relativeDate: dateStr,
          scrapedAt: new Date().toISOString(),
          skills: defaultSkills,
          status: 'new',
          applicantsCount,
        });
      });
    } catch (err) {
      console.error(`Error scraping Codeur for ${cfg.query}:`, err);
    }
  }

  // Enrich with full description, subscription check & applicant count in batches of 10
  const batchSize = 10;
  for (let i = 0; i < results.length; i += batchSize) {
    const batch = results.slice(i, i + batchSize);
    const details = await Promise.all(batch.map((item) => fetchCodeurDetails(item.url)));
    details.forEach((detail, idx) => {
      batch[idx].requiresSubscription = detail.requiresSubscription;
      if (detail.applicantsCount !== undefined && batch[idx].applicantsCount === undefined) {
        batch[idx].applicantsCount = detail.applicantsCount;
      }
      if (detail.fullDescription && detail.fullDescription.length > 20) {
        batch[idx].description = detail.fullDescription;
        const recat = categorizeOffer(`${batch[idx].title} ${detail.fullDescription}`);
        batch[idx].category = recat.category;
        batch[idx].categoryLabel = recat.categoryLabel;
      }
    });
  }

  return results;
}
