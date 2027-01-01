import { publication } from "@/lib/commands";
import { gamePost, trusted, json, failure } from "@/lib/playerService";
export async function POST(req: Request) {
  if (!trusted(req)) return json({ error: "Use the Forge page." }, 403);
  const format = new URL(req.url).searchParams.get("publish");
  const length = Number(req.headers.get("content-length"));
  if (!length || length > (format ? 4194304 : 8192))
    return json({ error: "Use a Forge source up to 4 MiB." }, 413);
  let payload;
  if (format !== null) {
    if (format !== "arena" && format !== "prefab")
      return json({ error: "Choose an arena or prefab." }, 400);
    try {
      payload = publication(await req.text(), format === "prefab").request;
    } catch {
      return json(
        { error: "Check the draft size, format and player starts." },
        400,
      );
    }
  } else {
    const { action, prefab, asset, offset } =
      (await req.json().catch(() => null)) ?? {};
    if (
      typeof prefab !== "boolean" ||
      !["browse", "download", "withdraw"].includes(action) ||
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      offset > 100000
    )
      return json({ error: "Invalid Forge request." }, 400);
    if (
      action !== "browse" &&
      (typeof asset !== "string" || !/^[a-f0-9]{32}$/i.test(asset))
    )
      return json({ error: "Choose a release." }, 400);
    payload = {
      action,
      prefab,
      offset,
      asset: action === "browse" ? undefined : asset,
    };
  }
  const response = await gamePost("forge", payload);
  if (!response.ok)
    return json({ error: await failure(response) }, response.status);
  const data = await response.json();
  if (payload.action === "download") {
    if (typeof data.source !== "string" || !data.source)
      return json({ error: "Source missing." }, 502);
    return new Response(new Blob([data.source]).stream(), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": "application/json",
        "Content-Disposition": "attachment",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  return json({ entries: data.entries, notice: data.notice });
}
