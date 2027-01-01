// Only project display names and supported game modes. Never ship private server settings.
import fs from "node:fs";
import { arenas } from "../lib/arenas.ts";
const { protocol, maps } = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const entries = maps.filter(
  (m) =>
    arenas.includes(m.name) ||
    (m.secondHunt && /^(Prime|Echoes) · /.test(m.name)),
);
if (
  !Number.isInteger(protocol) ||
  new Set(entries.map((m) => m.name)).size !== entries.length ||
  !arenas.every((name) =>
    entries.some((m) => m.name === name && m.supportedModes.length),
  )
)
  throw Error("Incomplete release catalog");
const result = {
  protocol,
  maps: Object.fromEntries(
    entries
      .sort((a, b) => a.name.localeCompare(b.name, "en"))
      .map((m) => [m.name, m.supportedModes]),
  ),
};
fs.writeFileSync(
  new URL("../lib/catalog.json", import.meta.url),
  JSON.stringify(result, null, 2) + "\n",
);
