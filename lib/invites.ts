export function inviteCode(value: string, service: string) {
  const input = value.trim();
  for (const prefix of [
    "",
    service + "/join#",
    "https://projectprime.gg/join#",
    "projectprime://join/",
  ]) {
    const raw = input.slice(prefix.length);
    if (
      input.toLowerCase().startsWith(prefix.toLowerCase()) &&
      /^[a-f\d]{24}$/i.test(raw)
    )
      return raw;
  }
}
