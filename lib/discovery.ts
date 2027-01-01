import catalog from "./catalog.json";
export const protocol = catalog.protocol;
const capabilities: Record<string, string[]> = catalog.maps;
export const pools = ["Native", "Prime", "Echoes"];
export function poolOf(name: string) {
  return name.startsWith("Prime · ")
    ? "Prime"
    : name.startsWith("Echoes · ")
      ? "Echoes"
      : "Native";
}
export const roster = Object.keys(capabilities);
export function available(name: string, mode: string, team = false) {
  const id =
    mode === "Dust II" ? "dust2" : mode.toLowerCase().replaceAll(" ", "-");
  return !!capabilities[name]?.includes((team ? "team-" : "") + id);
}
export const cooperative = {
  Operation:
    "Run a cooperative mission on a Capture layout. Work together to complete the objective.",
  Expedition:
    "Take on a cooperative expedition with your squad on a Capture layout.",
};
export const extra = {
  Containment: "Survive the outbreak or spread it to the remaining Hunters.",
  Conquest: "Fight for control nodes and drain the other team’s tickets.",
  Gorea: "Face a boss encounter. The host chooses the variant and difficulty.",
  "Gun Game": "Advance through a series of weapons by scoring eliminations.",
  Hardpoint: "Hold the active zone and move when the next zone opens.",
  "King of the Hill": "Secure control of the hill before your opponents do.",
  Oddball: "Carry the neutral objective to build your score.",
  "Dust II": "Plant or defend the bomb at one of two sites.",
};
