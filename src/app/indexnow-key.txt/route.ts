/*
 * The IndexNow key file. Search engines fetch it to confirm that the key the
 * publish scripts send (scripts/lib/indexnow.mjs) belongs to this site.
 * Without INDEXNOW_KEY there is no file.
 */
export function GET() {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key) return new Response("Not found", { status: 404 });
  return new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
