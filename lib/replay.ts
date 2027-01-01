// ReplayArchive.cs and ReplayArchive.Offsets.cs. Read metadata locally. Decode
// portable community observations only. Never execute or simulate a recording.
export type Dot = { id: number; x: number; z: number };
export type Sample = { tick: number; flags: number; dots: Dot[] };
export type Recording = {
  complete: boolean;
  arena: string;
  protocol: number;
  round: number;
  rate: number;
  frames: Sample[];
  marks: { title: string; tick: number }[];
  bounds: number[];
};
const check = (ok: unknown) => {
  if (!ok)
    throw Error(
      "Incomplete or unsupported replay. Use a complete Project Prime recording.",
    );
};
const str = (bytes: Uint8Array) =>
  new TextDecoder("utf-8", { fatal: true }).decode(bytes);
async function verify(bytes: Uint8Array, expected: Uint8Array) {
  const digest = new Uint8Array(
    await crypto.subtle.digest("SHA-256", bytes.slice().buffer),
  );
  check(expected.length === 32 && digest.every((v, i) => v === expected[i]));
}
async function inflate(packed: Uint8Array, len: number) {
  const reader = new Blob([packed.slice().buffer])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"))
    .getReader();
  const raw = new Uint8Array(len);
  let pos = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      check(pos + value.length <= len);
      raw.set(value, pos);
      pos += value.length;
    }
  } finally {
    await reader.cancel();
  }
  check(pos === len);
  return raw;
}
export async function parseRecording(file: Blob) {
  check(file.size <= 2147483648 && file.size >= 100);
  const read = async (at: number, len: number) => {
    check(at >= 0 && at + len <= file.size);
    return new Uint8Array(await file.slice(at, at + len).arrayBuffer());
  };
  const header = await read(0, 48),
    u32 = (a: Uint8Array, i = 0) =>
      new DataView(a.buffer, a.byteOffset, a.length).getUint32(i, true);
  check(str(header.slice(0, 8)) === "PPEREPL1" && u32(header, 8) === 5);
  async function metadata(start: number, prefix: Uint8Array) {
    const n = u32(prefix);
    check(n > 0 && n <= 262144);
    const data = await read(start + 36, n);
    await verify(data, prefix.slice(4, 36));
    const meta = JSON.parse(str(data));
    check(
      meta.Schema === 9 &&
        meta.TickRate === 120 &&
        Number.isSafeInteger(meta.Protocol) &&
        typeof meta.ArenaName === "string",
    );
    return meta;
  }
  const first = await metadata(12, header.subarray(12));
  const frames: Sample[] = [];
  let offset = 48 + u32(header, 12),
    footer = 0;
  let loX = Infinity,
    loZ = Infinity,
    hiX = -Infinity,
    hiZ = -Infinity;
  function add(tick: number, flags: number, dots: Dot[] = []) {
    check(
      frames.length < 432008 &&
        (!frames.length || tick > frames.at(-1)!.tick) &&
        (!frames.length || tick - frames[0].tick <= 432000),
    );
    frames.push({ tick, flags, dots });
  }
  const locator = await read(file.size - 12, 12);
  if (u32(locator) === 0x4c445050) {
    const index = Number(new DataView(locator.buffer).getBigInt64(4, true));
    check(index >= offset && index < file.size);
    const head = await read(index, 40),
      count = u32(head, 4);
    check(u32(head) === 0x58445050 && count > 0 && count <= 432008);
    const rows = await read(index + 40, count * 48);
    await verify(rows, head.slice(8));
    for (let i = 0; i < rows.length; i += 48) {
      const packed = u32(rows, i + 12);
      check(u32(rows, i) === offset + 48 && packed > 0 && packed <= 1114112);
      offset += 48 + packed;
      add(u32(rows, i + 4), rows[i + 11] & 7);
    }
    check(index === offset);
    footer = index + 40 + rows.length;
  } else {
    let remaining = 256 * 1024 * 1024;
    for (;;) {
      const h = await read(offset, 48);
      if (u32(h) === 0x454e4421) {
        footer = offset;
        break;
      }
      check(u32(h) === 0x4652414d);
      const tick = u32(h, 4),
        length = u32(h, 8) & 0xffffff,
        n = u32(h, 12);
      check(length > 0 && length <= 1048576 && n > 0 && n <= 1114112);
      const dots: Dot[] = [];
      if ((remaining -= length) >= 0 && frames.length < 14401) {
        const raw = await inflate(await read(offset + 48, n), length);
        await verify(raw, h.slice(16));
        if (raw[0] === 123) {
          const frame = JSON.parse(str(raw)).Frame;
          check(
            frame.Tick === tick &&
              Array.isArray(frame.Players) &&
              frame.Players.length <= 64,
          );
          for (const player of frame.Players) {
            const { x, z } = player.State.Position;
            check(
              Number.isFinite(x) &&
                Number.isFinite(z) &&
                Math.abs(x) < 1e6 &&
                Math.abs(z) < 1e6 &&
                Number.isInteger(player.Id),
            );
            loX = Math.min(loX, x);
            loZ = Math.min(loZ, z);
            hiX = Math.max(hiX, x);
            hiZ = Math.max(hiZ, z);
            dots.push({ id: player.Id, x, z });
          }
        }
      }
      add(tick, h[11] & 7, dots);
      offset += 48 + n;
    }
  }
  const tail = await read(footer, 52);
  check(
    frames.length &&
      u32(tail) === 0x454e4421 &&
      u32(tail, 4) === frames.length &&
      u32(tail, 8) === frames[0].tick &&
      u32(tail, 12) === frames.at(-1)!.tick,
  );
  const end = await metadata(footer + 16, tail.subarray(16));
  check(end.ArenaName === first.ArenaName);
  const marks: { title: string; tick: number }[] = [];
  if (Array.isArray(end.Highlights))
    for (const m of end.Highlights.slice(0, 128))
      if (typeof m?.Title === "string" && Number.isInteger(m.StartTick))
        marks.push({ tick: m.StartTick, title: m.Title.slice(0, 100) });
  return {
    complete: end.Complete === true,
    arena: first.ArenaName.slice(0, 100),
    protocol: first.Protocol,
    round: Number(first.Round),
    rate: 120,
    frames,
    marks,
    bounds: [loX, loZ, hiX, hiZ],
  } as Recording;
}
