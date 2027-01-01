type Result = { won?: boolean; draw?: boolean; eligible?: boolean };
export function outcome(history?: Result, receipt?: Result) {
  if (receipt?.draw || (!receipt && history?.draw)) return "Draw";
  if (typeof receipt?.won === "boolean")
    return receipt.won ? "Victory" : "Defeat";
  if (!history) return "Result pending";
  if (history.eligible === false) return "Unrated";
  return history.won ? "Victory" : "Defeat";
}
export function readable(value?: string) {
  return value
    ?.trim()
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
export function reasonText(reason: string) {
  switch (reason) {
    case "match_too_short":
      return "This round lasted less than 30 seconds. No XP or Salvage was awarded.";
    case "left_match":
      return "You left before the round finished.";
    case "match_abandoned":
      return "This match ended early.";
    default:
      return (
        "This round didn’t count toward progression." +
        (reason ? " " + readable(reason) + "." : "")
      );
  }
}
export const duration = (seconds: number) =>
  Math.floor(seconds / 60) + "m " + String(seconds % 60).padStart(2, "0") + "s";
