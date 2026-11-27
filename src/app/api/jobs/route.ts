import { NextResponse } from 'next/server';

// Jobs are now stored client-side in localStorage.
// This endpoint is kept for compatibility but returns empty.
export async function GET() {
  return NextResponse.json({ jobs: [], count: 0 });
}
