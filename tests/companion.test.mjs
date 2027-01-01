import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { command, inspectDraft } from "../lib/commands.ts";
import { parseRecording } from "../lib/replay.ts";

const requestId = randomUUID(),
  target = "a".repeat(24);
test("Store actions preserve the confirmation price and request ID", () => {
  const purchase = {
    op: "purchase",
    requestId,
    itemId: "banner-ember",
    expectedPrice: 150,
  };
  assert.deepEqual(command({ ...purchase, salvage: 9999 }), {
    path: "store/purchase",
    body: { requestId, itemId: "banner-ember", expectedPrice: 150 },
  });
  for (const expectedPrice of [-1, undefined, 0.5, "0"])
    assert.equal(command({ ...purchase, expectedPrice }), null);
  assert.equal(command({ ...purchase, op: "equip" }).path, "store/equip");
  assert.equal(command({ ...purchase, requestId: "" }), null);
});
test("Squads must have one to four distinct player IDs", () => {
  const join = { op: "tournament", requestId, target, action: "join" };
  assert.equal(
    command({ ...join, roster: [target] }).path,
    "tournaments/" + target + "/actions",
  );
  for (const roster of [
    [],
    [target, target],
    ["player"],
    [..."abcde"].map((c) => c.repeat(24)),
  ])
    assert.equal(command({ ...join, roster }), null);
  assert.equal(command({ ...join, action: "unknown" }), null);
  assert.equal(
    command({ op: "clan", requestId, target, action: "approve" }),
    null,
  );
});
test("Forge sources distinguish prefab pieces from arena starts", () => {
  const draft = {
    Schema: 1,
    World: randomUUID(),
    Title: "Relay Court",
    Pieces: [0, 22, 22].map((Kind) => ({ Kind, Id: randomUUID() })),
  };
  const inspect = (prefab = false) =>
    inspectDraft(JSON.stringify(draft), prefab);
  assert.deepEqual(inspect(), { title: draft.Title, pieces: 3, spawns: 2 });
  draft.Pieces.pop();
  assert.throws(() => inspect());
  assert.equal(inspect(true).spawns, 1);
  draft.Pieces.push(draft.Pieces[1]);
  assert.throws(() => inspect());
  assert.throws(() => inspectDraft(" ".repeat(4194305), true));
});
test("All Hunter and cannon meshes have complete triangle and vertex data", () => {
  for (const name of [
    "samus",
    "kanden",
    "trace",
    "noxus",
    "sylux",
    "spire",
    "weavel",
  ])
    for (const suffix of ["", "-cannon"]) {
      const bytes = readFileSync(
        new URL("../public/models/" + name + suffix + ".bin", import.meta.url),
      );
      assert.equal(bytes.toString("ascii", 0, 4), "PPM1");
      const n = bytes.readUInt32LE(4),
        indices = bytes.readUInt32LE(8);
      assert.ok(n && indices && indices % 3 === 0);
      assert.equal(bytes.length, 12 + 10 * n + indices * 2);
      for (let i = 12 + 10 * n; i < bytes.length; i += 2)
        if (bytes.readUInt16LE(i) >= n)
          assert.fail(name + " vertex outside mesh");
    }
});
function recording(indexed) {
  const digest = (data) => createHash("sha256").update(data).digest(),
    json = (obj) => Buffer.from(JSON.stringify(obj));
  const le = (...values) => {
    const b = Buffer.alloc(4 * values.length);
    values.forEach((v, i) => b.writeUInt32LE(v, i * 4));
    return b;
  };
  const meta = json({
    Schema: 9,
    TickRate: 120,
    Protocol: 110,
    ArenaName: "Ice Hive",
    Round: 1,
    Complete: true,
    Highlights: [{ StartTick: 240, Title: "Finish" }],
  });
  const section = Buffer.concat([le(meta.length), digest(meta), meta]);
  const parts = [Buffer.from("PPEREPL1"), le(5), section],
    rows = [];
  const offset = () => parts.reduce((sum, p) => sum + p.length, 0);
  for (const tick of [120, 240]) {
    const data = json({
        Frame: {
          Tick: tick,
          Players: [{ Id: 1, State: { Position: { x: tick / 120, z: 10 } } }],
        },
      }),
      packed = gzipSync(data);
    const header = Buffer.concat([
      le(tick, data.length + (tick === 240 ? 2 << 24 : 0), packed.length),
      digest(data),
    ]);
    rows.push(le(offset() + 48), header);
    parts.push(le(0x4652414d), header, packed);
  }
  const pos = offset();
  if (indexed) {
    const table = Buffer.concat(rows);
    parts.push(le(0x58445050, 2), digest(table), table);
  }
  parts.push(le(0x454e4421, 2, 120, 240), section);
  if (indexed) parts.push(le(0x4c445050, pos, 0));
  return Buffer.concat(parts);
}
test("Portable recordings decode GZIP frames and positions", async () => {
  const result = await parseRecording(new Blob([recording(false)]));
  assert.deepEqual(result.bounds, [1, 10, 2, 10]);
  assert.equal(result.frames[1].dots[0].x, 2);
  assert.equal(result.marks[0].tick, 240);
});
test("Indexed recordings expose elimination timing and reject invalid index digests", async () => {
  const bytes = recording(true);
  const result = await parseRecording(new Blob([bytes]));
  assert.equal(result.frames[1].flags, 2);
  assert.equal(result.complete, true);
  bytes[bytes.indexOf("PPDX") + 8] ^= 1;
  await assert.rejects(parseRecording(new Blob([bytes])));
});
test("Truncated or damaged recording metadata is rejected", async () => {
  const bytes = recording(false);
  await assert.rejects(parseRecording(new Blob([bytes.subarray(0, -5)])));
  bytes[50] ^= 1;
  await assert.rejects(parseRecording(new Blob([bytes])));
});
