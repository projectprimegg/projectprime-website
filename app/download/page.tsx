import { metadataFor } from "@/lib/pages";
export const metadata = metadataFor("/download");
import { CopyButton } from "@/components/CopyButton";
import { currentRelease, size } from "@/lib/projectPrimeRelease";
import { Page, Unavailable } from "@/components/Frame";
import { Setup } from "@/components/Setup";
import Link from "next/link";
export const revalidate = 300;
export default async function Download() {
  const r = await currentRelease();
  return (
    <Page
      label="Windows x64 · Preview"
      title="Get Project Prime"
      description="You’ll need your own Metroid Prime Hunters USA revision 1.1 (.nds) file. The game imports it on your device."
    >
      {r ? (
        <section className="download">
          <div>
            <h3>Windows launcher</h3>
            <p>
              Preview {r.sequence} · Launcher {r.revision} · Windows ZIP
            </p>
          </div>
          <a className="btn" href={r.url}>
            Download launcher ↓
          </a>
        </section>
      ) : (
        <Unavailable href="/download" />
      )}
      {r && (
        <>
          <p className="sub">
            {r.revision === 13 ? "Launcher ZIP 77 MB · " : ""}Game download{" "}
            {size(r.download)} · Installed files {size(r.installed)} · Allow
            extra space for staging and updates.
          </p>
          <CopyButton
            label="Copy Windows download link"
            value="https://projectprime.gg/api/download/latest/windows"
          />
          <details>
            <summary>Verify the launcher ZIP</summary>SHA-256 from the signed
            release feed<code>{r.sha256}</code>
          </details>
        </>
      )}
      <Setup />
      <h2>Need help?</h2>
      <details>
        <summary>Import failed</summary>Check for the USA revision 1.1 (AMHE1)
        release. While disconnected, go to Settings → Game Files to retry. The
        original file stays untouched.
      </details>
      <details>
        <summary>Already have game files?</summary>Keep your existing imports,
        replays and profiles. Open Diagnostics → Setup wizard and choose Locate
        game for an existing installation.
      </details>
      <details>
        <summary>Can I play offline?</summary>Yes. Local play and LAN work
        without an account. For online guest play, register your license before
        switching devices or reinstalling.
      </details>
      <div className="links">
        <Link href="/news">Release notes →</Link>
        <Link href="/community">Community support →</Link>
      </div>
    </Page>
  );
}
