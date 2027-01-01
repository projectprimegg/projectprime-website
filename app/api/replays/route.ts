import { gamePost, trusted, json, failure } from "@/lib/playerService";
export async function POST(req: Request) {
  if (!trusted(req)) return json({ error: "Open Theatre to continue." }, 403);
  const { op, code, revision, search, offset } =
    (await req.json().catch(() => null)) ?? {};
  if (op === "library" || op === "community") {
    if (
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      offset > 1000000 ||
      typeof search !== "string" ||
      search.length > 72
    )
      return json({ error: "Check your search." }, 400);
    const r = await gamePost("replays/" + op, undefined, {
      "X-Replay-Revision": String(offset),
      "X-Replay-Search": Buffer.from(search.trim()).toString("base64url"),
    });
    if (!r.ok)
      return json(
        {
          error:
            r.status === 404
              ? "Cloud replays are disabled on this server."
              : await failure(r),
        },
        r.status,
      );
    const data = await r.json();
    return json({ items: data.items, more: data.more });
  }
  if (
    op !== "fetch" ||
    typeof code !== "string" ||
    !/^[-_a-zA-Z0-9]{16}$/.test(code) ||
    !Number.isSafeInteger(revision) ||
    revision < 1
  )
    return json({ error: "Choose a recording." }, 400);
  const r = await gamePost("replays/fetch", undefined, {
    "X-Replay-Code": code,
    "X-Replay-Revision": String(revision),
  });
  if (!r.ok) return json({ error: await failure(r) }, r.status);
  return new Response(r.body, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
