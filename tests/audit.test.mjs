import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { outcome, readable, duration, reasonText } from "../lib/results.ts";
import { publication } from "../lib/commands.ts";
import { inviteCode } from "../lib/invites.ts";
import { arenas, art, captures, modes, supports } from "../lib/arenas.ts";
import { pages, metadataFor } from "../lib/pages.ts";
const catalog = JSON.parse(
  readFileSync(new URL("../lib/catalog.json", import.meta.url), "utf8"),
);

test("Capture winner stays a winner even when the match is too short", () => {
  const history = { won: false, eligible: false, placement: 1 };
  assert.equal(
    outcome(history, { won: true, draw: false, eligible: false }),
    "Victory",
  );
  assert.equal(outcome(history), "Unrated");
  assert.equal(outcome({ eligible: true, won: false }), "Defeat");
  assert.equal(outcome({ eligible: true, won: true }, { draw: true }), "Draw");
  assert.equal(outcome(undefined), "Result pending");
  assert.match(reasonText("match_too_short"), /30 seconds/);
  assert.equal(readable("ScoreLimit"), "Score Limit");
  assert.equal(readable("team-battle"), "Team Battle");
  assert.equal(duration(61), "1m 01s");
});
test("Protocol 111 release catalog agrees with every classic map and mode", () => {
  assert.equal(catalog.protocol, 111);
  const names = Object.keys(catalog.maps);
  assert.equal(names.length, 57);
  for (const name of arenas)
    for (const mode of modes)
      assert.equal(
        catalog.maps[name].includes(mode.toLowerCase().replaceAll(" ", "-")),
        supports(name, mode),
        name + " " + mode,
      );
  for (const [prefix, count] of [
    ["Prime", 13],
    ["Echoes", 18],
  ])
    assert.equal(
      names.filter((n) => n.startsWith(prefix + " · ")).length,
      count,
    );
  assert.equal(
    new Set(
      Object.values(catalog.maps)
        .flat()
        .filter((id) => !id.startsWith("team-")),
    ).size,
    17,
  );
});
test("Gallery thumbnail paths resolve and stay smaller than full captures", () => {
  for (const path of [...arenas.map(art), ...captures.map((c) => c.src)]) {
    const thumb = readFileSync(
      new URL("../public/thumbs" + path, import.meta.url),
    );
    assert.equal(thumb.toString("ascii", 8, 12), "WEBP");
    assert.ok(
      thumb.length <
        readFileSync(new URL("../public" + path, import.meta.url)).length,
      path,
    );
  }
});
test("Invite form only accepts known lobby link forms and bare game codes", () => {
  const code = "aB12".repeat(6),
    service = "https://example.org/game";
  for (const s of [
    code,
    service + "/join#" + code,
    "https://projectprime.gg/join#" + code,
    "projectprime://join/" + code,
  ])
    assert.equal(inviteCode(s, service), code);
  for (const s of [
    "#" + code,
    "https://example.org/#" + code,
    "unknown#" + code,
    "a".repeat(23),
    "bad",
  ])
    assert.equal(inviteCode(s, service), undefined);
});
test("Forge preflight bounds the local file and serialized game request separately", () => {
  const text = JSON.stringify({
    Schema: 1,
    Title: "Court",
    World: randomUUID(),
    Pieces: Array.from({ length: 4096 }, (_, i) => ({
      Id: randomUUID(),
      Kind: i < 2 ? 22 : 0,
    })),
  });
  const source = text.padEnd(4194304);
  const { request, draft } = publication(source, false);
  assert.equal(draft.pieces, 4096);
  assert.equal(request.source, source);
  assert.ok(Buffer.byteLength(JSON.stringify(request)) > 4194304);
  assert.throws(() => publication(source + " ", false), /4 MiB/);
  assert.throws(
    () => publication(text.padEnd(4194304, "\n"), false),
    /transfer limit/,
  );
});
test("Indexable pages have specific canonical URLs and local share art", () => {
  const descriptions = new Set();
  for (const path of Object.keys(pages)) {
    const meta = metadataFor(path);
    assert.equal(meta.alternates.canonical, path);
    assert.ok(
      existsSync(
        new URL("../public" + meta.openGraph.images[0], import.meta.url),
      ),
    );
    descriptions.add(meta.description);
  }
  assert.equal(descriptions.size, Object.keys(pages).length);
  for (const path of ["/license", "/armory", "/join", "/maps/account"])
    assert.ok(!(path in pages));
});
