import { read } from "@/lib/netlify-blobs";

// Serves photos saved in Netlify Blobs. Names are random and never reused, so they can be cached for a year.
export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const type = /^[0-9a-f-]{36}\.(jpeg|png|webp)$/.exec(key)?.[1];
  if (!type) return new Response("Not found", { status: 404 });

  const data = await read(`netlify/${key}`);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(data, {
    headers: { "Content-Type": `image/${type}`, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
