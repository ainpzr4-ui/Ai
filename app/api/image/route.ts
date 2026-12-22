export const runtime = "edge";

function pollinationsUrl(prompt: string) {
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?model=flux&nologo=true`;
}

export async function POST(request: Request) {
  let body: { prompt?: unknown };
  try {
    body = (await request.json()) as { prompt?: unknown };
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (typeof body.prompt !== "string" || !body.prompt.trim()) {
    return Response.json({ error: "A non-empty image prompt is required." }, { status: 400 });
  }
  const prompt = body.prompt.trim().slice(0, 1000);
  const key = process.env.PEXELS_API_KEY;
  if (key) {
    try {
      const search = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(prompt)}&per_page=1`, {
        headers: { Authorization: key },
      });
      if (search.ok) {
        const data = (await search.json()) as { photos?: Array<{ src?: { large2x?: string; large?: string } }> };
        const url = data.photos?.[0]?.src?.large2x ?? data.photos?.[0]?.src?.large;
        if (url) return Response.json({ url, demo: false });
      }
    } catch {
      // A Pexels outage should not prevent the free image fallback from working.
    }
  }
  return Response.json({ url: pollinationsUrl(prompt), demo: true });
}
