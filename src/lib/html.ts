import * as cheerio from 'cheerio';

/**
 * Converts HTML into clean, readable plain text while preserving paragraph and list breaks.
 */
export function htmlToCleanText(html: string): string {
  if (!html) return '';
  const withBreaks = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ');

  const $ = cheerio.load(withBreaks);
  return $.text()
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
