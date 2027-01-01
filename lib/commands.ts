// Explicit allowlist for player-initiated changes. The game is authoritative for grants and prices.
type Input = Record<string, unknown>;
const id = (v: unknown) => typeof v === "string" && /^[\w-]{24}$/.test(v);
const text = (v: unknown, len: number) =>
  typeof v === "string" && v.trim().length > 0 && v.length <= len;
const guid = (v: unknown) =>
  typeof v === "string" &&
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
export function command(input: Input) {
  const {
    op,
    requestId,
    itemId,
    expectedPrice,
    name,
    tag,
    capacity,
    action,
    target,
    roster,
    targetUserId,
  } = input;
  if (!guid(requestId)) return null;
  if (op === "purchase" || op === "equip") {
    if (!text(itemId, 160)) return null;
    if (
      op === "purchase" &&
      (!Number.isSafeInteger(expectedPrice) || Number(expectedPrice) < 0)
    )
      return null;
    return {
      path: "store/" + op,
      body: {
        requestId,
        itemId,
        ...(op === "purchase" ? { expectedPrice } : {}),
      },
    };
  }
  if (
    op === "createTournament" &&
    text(name, 32) &&
    [2, 4, 8, 16].includes(Number(capacity))
  )
    return {
      path: "tournaments",
      body: { requestId, name, capacity: Number(capacity) },
    };
  if (
    op === "createClan" &&
    text(name, 32) &&
    typeof tag === "string" &&
    /^[a-z0-9]{2,5}$/i.test(tag)
  )
    return { path: "clans", body: { requestId, name, tag } };
  if (
    op === "tournament" &&
    id(target) &&
    ["join", "leave", "start", "cancel"].includes(String(action)) &&
    typeof action === "string"
  ) {
    if (
      action === "join" &&
      (!Array.isArray(roster) ||
        !roster.length ||
        roster.length > 4 ||
        !roster.every(id) ||
        new Set(roster).size !== roster.length)
    )
      return null;
    return {
      path: "tournaments/" + target + "/actions",
      body: { requestId, action, ...(action === "join" ? { roster } : {}) },
    };
  }
  if (
    op === "clan" &&
    id(target) &&
    typeof action === "string" &&
    [
      "request",
      "cancel-request",
      "join",
      "approve",
      "reject",
      "accept-invite",
      "decline-invite",
      "leave",
    ].includes(action)
  ) {
    const person = ["approve", "reject"].includes(action);
    if (person && !id(targetUserId)) return null;
    return {
      path: "clans/" + target + "/actions",
      body: { requestId, action, ...(person ? { targetUserId } : {}) },
    };
  }
  return null;
}
export function inspectDraft(source: string, prefab: boolean) {
  if (!source || new TextEncoder().encode(source).length > 4194304)
    throw Error("Choose a Forge source up to 4 MiB.");
  const d = JSON.parse(source);
  const uuid = (v: unknown) =>
    guid(v) && !/^0{8}(-0{4}){3}-0{12}$/.test(String(v));
  if (
    !d ||
    d.Schema !== 1 ||
    !uuid(d.World) ||
    !Array.isArray(d.Pieces) ||
    !d.Pieces.length ||
    d.Pieces.length > 4096
  )
    throw Error("Choose a schema 1 Arena Forge draft with 1–4,096 pieces.");
  if (!text(d.Title, 32) || !/^[\p{L}\p{Nd} _()-]+$/u.test(d.Title))
    throw Error(
      "Use a title of 1–32 letters, digits, spaces, underscores, dashes or parentheses.",
    );
  const ids = new Set<string>();
  let spawns = 0;
  for (const p of d.Pieces) {
    if (
      !p ||
      !uuid(p.Id) ||
      ids.has(p.Id.toLowerCase()) ||
      !Number.isInteger(p.Kind) ||
      p.Kind < 0 ||
      p.Kind > 30
    )
      throw Error("Check the piece types and unique IDs in Arena Forge.");
    ids.add(p.Id.toLowerCase());
    if (p.Kind === 22) spawns++;
  }
  if (!prefab && spawns < 2)
    throw Error("An arena needs at least two player starts.");
  return { title: String(d.Title), pieces: d.Pieces.length, spawns };
}

// Browser sends the original bytes. Only the game service requires a JSON envelope.
export function publication(source: string, prefab: boolean) {
  const draft = inspectDraft(source, prefab);
  const request = { action: "publish", source, prefab, offset: 0 };
  if (
    new TextEncoder().encode(JSON.stringify(request)).byteLength >
    6 * 1024 * 1024
  )
    throw new Error(
      "This draft exceeds the game service’s transfer limit. Reduce it in Forge and try again.",
    );
  return { draft, request };
}
