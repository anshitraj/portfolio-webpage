import { fetchPublicPulls } from '@/lib/github';
import { orderFeed } from '@/lib/pull-requests';

export async function GET() {
  try {
    const [merged, open] = await Promise.all([fetchPublicPulls('merged'), fetchPublicPulls('open')]);
    return Response.json(orderFeed({ merged, open }), {
      headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600' },
    });
  } catch {
    return Response.json({ error: 'GitHub unavailable' }, { status: 502 });
  }
}
