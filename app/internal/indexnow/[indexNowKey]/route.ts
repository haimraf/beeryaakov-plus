import { getIndexNowKey } from "@/lib/indexnow";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ indexNowKey: string }> }
) {
  const { indexNowKey } = await params;
  const key = getIndexNowKey();

  if (!key || indexNowKey !== key) {
    return new Response(null, { status: 404 });
  }

  return new Response(key, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
