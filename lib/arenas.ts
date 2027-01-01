export const arenas =
  "Alinos Gateway|Alinos Perch|Arcterra Gateway|Celestial Gateway|Combat Hall|Compression Chamber|Council Chamber|Data Shrine|Elder Passage|Fault Line|Fuel Stack|Harvester|Head Shot|High Ground|Ice Hive|Incubation Vault|Oubliette|Outer Reach|Processor Core|Sanctorus|Sic Transit|Stasis Bunker|Subterranean|Transfer Lock|VDO Gateway|Weapons Complex".split(
    "|",
  );
export const art = (name: string) =>
  "/arenas/" + name.toLowerCase().replaceAll(" ", "-") + ".webp";
export const rules = {
  Battle: "Score eliminations to reach the target before time runs out.",
  Survival: "Make every life count. Be the last Hunter or team standing.",
  Capture: "Steal the enemy Octolith and bring it back while your own is home.",
  Bounty:
    "Get the neutral Octolith to the delivery base before a rival intercepts you.",
  Defender:
    "Hold the control point alone or with your team. Contested time stops the clock.",
  Nodes:
    "Secure nodes by holding them for ten uncontested seconds. Control more to score faster.",
  "Prime Hunter":
    "Take the title with the first elimination. Hunt the current Prime to claim it, then keep fighting to offset draining health.",
};
export type Mode = keyof typeof rules;
export const modes = Object.keys(rules) as Mode[];
// Docs/native-multiplayer-modes.md, native map support for USA 1.1.
export function supports(name: string, mode: Mode) {
  if (mode === "Capture")
    return "Data Shrine|Harvester|Elder Passage|Head Shot|Weapons Complex|Ice Hive|Sic Transit|Outer Reach|Fault Line|Council Chamber|Alinos Perch|Celestial Gateway|VDO Gateway|Arcterra Gateway|Stasis Bunker"
      .split("|")
      .includes(name);
  if (mode === "Bounty")
    return [
      "Elder Passage",
      "Fuel Stack",
      "Fault Line",
      "Council Chamber",
      "Alinos Gateway",
    ].includes(name);
  if (mode === "Defender")
    return ![
      "Compression Chamber",
      "Head Shot",
      "Incubation Vault",
      "Fuel Stack",
      "Fault Line",
      "Transfer Lock",
    ].includes(name);
  if (mode === "Nodes") return name !== "Fault Line";
  return true;
}
export const captures = [
  { name: "Close quarters", src: "/art/play-29.webp" },
  { name: "Alternate form", src: "/art/play-30.webp" },
  { name: "Lava crossing", src: "/art/play-33.webp" },
];
