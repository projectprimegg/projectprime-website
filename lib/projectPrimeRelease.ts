import { createHash, createPublicKey, verify } from "node:crypto";

// Matches Deploy/online/preview-v2-launcher.json and Launcher/ReleaseContract.cs.
// The on-wire product identifier must stay unchanged across display name changes.
const base = "https://51.161.113.128/ppe-tower-v2/";
const key = createPublicKey(`-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEBMNe4PGI6OUsQaXG+qBczK4mRIzP
1HHlRROKzFtFkcDea1DKUCrgzgZmENFqYs2enienQUf9phL7/Wfg70Crfg==
-----END PUBLIC KEY-----`);
const keyId = createHash("sha256")
  .update(key.export({ type: "spki", format: "der" }))
  .digest("hex");
export function readRelease(envelope: { payload: string; signature: string }) {
  const bytes = Buffer.from(envelope.payload, "base64");
  if (
    !verify(
      "sha256",
      bytes,
      { key, dsaEncoding: "ieee-p1363" },
      Buffer.from(envelope.signature, "base64"),
    )
  )
    throw Error("Unverified release");
  const m = JSON.parse(bytes.toString("utf8"));
  const validInt = (n: number, min = 1) => Number.isSafeInteger(n) && n >= min;
  if (
    m.schema !== 1 ||
    m.signingKeyId !== keyId ||
    m.product !== "project-prime-evolution" ||
    m.channel !== "preview" ||
    m.platform !== "win-x64" ||
    !validInt(m.launcherRevision, 13) ||
    !validInt(m.sequence, 1111) ||
    !validInt(m.packageBytes) ||
    !validInt(m.expandedBytes) ||
    !Number.isFinite(Date.parse(m.publishedUtc)) ||
    m.launcherUrl !==
      base + "ProjectPrime-Launcher-r" + m.launcherRevision + ".zip" ||
    !/^[a-f0-9]{64}$/.test(m.launcherSha256)
  )
    throw Error("Unsupported release");
  return {
    sequence: Number(m.sequence),
    revision: Number(m.launcherRevision),
    url: String(m.launcherUrl),
    sha256: String(m.launcherSha256),
    date: new Date(m.publishedUtc).toISOString(),
    download: Number(m.packageBytes),
    installed: Number(m.expandedBytes),
    notes: typeof m.notes === "string" ? String(m.notes) : "",
  };
}
export async function currentRelease() {
  try {
    const res = await fetch(base + "preview-win-x64.json", {
      // A launcher-only release can change the ZIP without changing the game build.
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8500),
    });
    if (!res.ok) return null;
    return readRelease(await res.json());
  } catch {
    return null;
  }
}
export const size = (bytes: number) => (bytes / 1e9).toFixed(2) + " GB";
