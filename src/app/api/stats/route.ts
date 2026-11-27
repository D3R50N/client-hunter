import { NextResponse } from 'next/server';

// Stats are now computed client-side from localStorage.
// This endpoint is kept for compatibility but returns empty stats.
export async function GET() {
  return NextResponse.json(
    {
      stats: {
        totalJobs: 0,
        newJobs: 0,
        flutterJobs: 0,
        mobileJobs: 0,
        webJobs: 0,
        apiJobs: 0,
        appliedJobs: 0,
        bookmarkedJobs: 0,
        remoteJobs: 0,
        lastScanAt: null,
        platformCounts: {
          codeur: 0,
          freework: 0,
          hellowork: 0,
          meteojob: 0,
          works404: 0,
        },
      },
      history: [],
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
