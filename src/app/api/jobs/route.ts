import { NextRequest, NextResponse } from 'next/server';
import { getStoredJobs, updateJobStatus } from '@/lib/store';
import { JobStatus, PlatformId, DevCategory } from '@/lib/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('q')?.toLowerCase() || '';
  const platform = searchParams.get('platform') as PlatformId | 'all' | null;
  const category = searchParams.get('category') as DevCategory | 'all' | null;
  const status = searchParams.get('status') as JobStatus | 'all' | null;
  const remoteOnly = searchParams.get('remote') === 'true';

  let jobs = getStoredJobs();

  if (search) {
    jobs = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(search) ||
        j.company.toLowerCase().includes(search) ||
        j.description.toLowerCase().includes(search) ||
        j.skills.some((s) => s.toLowerCase().includes(search))
    );
  }

  if (platform && platform !== 'all') {
    jobs = jobs.filter((j) => j.platform === platform);
  }

  if (category && category !== 'all') {
    jobs = jobs.filter((j) => j.category === category);
  }

  if (status && status !== 'all') {
    jobs = jobs.filter((j) => j.status === status);
  }

  if (remoteOnly) {
    jobs = jobs.filter((j) => j.isRemote);
  }

  return NextResponse.json({ jobs, count: jobs.length });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: 'Missing id or status' }, { status: 400 });
    }

    const updated = updateJobStatus(id, status as JobStatus);
    if (!updated) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    return NextResponse.json({ job: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 500 });
  }
}
