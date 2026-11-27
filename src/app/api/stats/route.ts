import { NextRequest, NextResponse } from 'next/server';
import { getDashboardStats, getScanHistory } from '@/lib/store';

export async function GET(req: NextRequest) {
  // Read request search params to ensure dynamic execution
  const { searchParams } = new URL(req.url);
  searchParams.get('_t');

  const stats = getDashboardStats();
  const history = getScanHistory();
  return NextResponse.json(
    { stats, history: history.slice(0, 5) },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
