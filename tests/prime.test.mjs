import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { arenas, art, modes, supports, captures } from "../lib/arenas.ts";
import { currentRelease, readRelease } from "../lib/projectPrimeRelease.ts";
import { read, validId, origin } from "../lib/prime.ts";
test("Native arena availability follows the game mode matrix", () => {
  assert.equal(new Set(arenas).size, 26);
  assert.deepEqual(
    modes.map((m) => arenas.filter((n) => supports(n, m)).length),
    [26, 26, 15, 5, 20, 25, 26],
  );
  assert.ok(supports("Sic Transit", "Capture"));
  assert.ok(!supports("Fault Line", "Nodes"));
});
test("Every shipped gallery image exists", () => {
  for (const path of [...arenas.map(art), ...captures.map((i) => i.src)])
    assert.ok(existsSync(new URL("../public" + path, import.meta.url)), path);
});
test("Account and clan IDs use the game's 18-byte base64url representation", () => {
  assert.ok(validId("aA01_-".repeat(4)));
  for (const id of ["", "0".repeat(32), "x".repeat(23) + "/"])
    assert.ok(!validId(id));
});
test("Feed verification fails closed", async (t) => {
  const bad = { payload: Buffer.from("{}").toString("base64"), signature: "" };
  assert.throws(() => readRelease(bad));
  const feed = t.mock.method(globalThis, "fetch", async () => Response.json(bad));
  assert.equal(await currentRelease(), null);
  const [url, options] = feed.mock.calls[0].arguments;
  assert.ok(url.endsWith("/ppe-tower-v2/preview-win-x64.json"));
  assert.equal(options.cache, "no-store");
});
test("Empty records, service failures and live schedules stay distinct", async (t) => {
  const call = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ total: 0, entries: [] }),
  );
  assert.deepEqual(await read("/v1/public/leaderboards"), {
    total: 0,
    entries: [],
  });
  const [url, options] = call.mock.calls[0].arguments;
  assert.equal(url, origin + "/v1/public/leaderboards");
  assert.equal(options.cache, "no-store");
  call.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  assert.equal(await read("/v1/play-night", 60), null);
  call.mock.mockImplementation(async () => Response.json({ open: false }));
  assert.deepEqual(await read("/v1/play-night", 60), { open: false });
});
