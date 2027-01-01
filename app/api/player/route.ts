import { command } from "@/lib/commands";
import { gamePost, trusted, json, failure } from "@/lib/playerService";
export async function POST(req: Request) {
  if (!trusted(req))
    return json({ error: "Use this website to submit actions." }, 403);
  if (Number(req.headers.get("content-length")) > 8192)
    return json({ error: "Request too large." }, 413);
  const payload = await req.json().catch(() => null);
  const c = payload && command(payload);
  if (!c) return json({ error: "Check the form and selected players." }, 400);
  const result = await gamePost(c.path, c.body);
  if (!result.ok) return json({ error: await failure(result) }, result.status);
  await result.body?.cancel();
  return json({ ok: true });
}
