import { inspectDraft } from "@/lib/commands";
import { gamePost, trusted, json, failure } from "@/lib/playerService";
export async function POST(req: Request) {
  if (!trusted(req)) return json({ error: "Use the Forge page." }, 403);
  const length = Number(req.headers.get("content-length"));
  if (!length || length > 6 * 1024 * 1024)
    return json({ error: "Check the upload size." }, 413);
  const { action, prefab, asset, source, offset } =
    (await req.json().catch(() => null)) ?? {};
  if (
    typeof prefab !== "boolean" ||
    !["browse", "publish", "download", "withdraw"].includes(action) ||
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    offset > 100000
  )
    return json({ error: "Invalid Forge request." }, 400);
  if (
    ["download", "withdraw"].includes(action) &&
    (typeof asset !== "string" || !/^[a-f0-9]{32}$/i.test(asset))
  )
    return json({ error: "Choose a release." }, 400);
  if (action === "publish") {
    try {
      if (typeof source !== "string") throw Error();
      inspectDraft(source, prefab);
    } catch {
      return json(
        { error: "Check the Arena Forge draft and player starts." },
        400,
      );
    }
  }
  const response = await gamePost("forge", {
    action,
    prefab,
    offset,
    asset: typeof asset === "string" ? asset : undefined,
    source: action === "publish" ? source : undefined,
  });
  if (!response.ok)
    return json({ error: await failure(response) }, response.status);
  const data = await response.json();
  return json({
    entries: data.entries,
    notice: data.notice,
    source: action === "download" ? data.source : undefined,
  });
}
