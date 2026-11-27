import { NextRequest, NextResponse } from 'next/server';
import { runScraping } from '@/lib/scrapers';
import { PlatformId } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    let body = {};
    try {
      body = await req.json();
    } catch {
      // Empty body
    }

    const { query, platforms } = body as { query?: string; platforms?: PlatformId[] };

    const result = await runScraping({
      query: query ? query.trim() : undefined,
      platforms,
    });

    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Scraping failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
