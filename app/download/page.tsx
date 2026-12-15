import Link from "next/link";
import { PlatformDownloads } from "@/components/PlatformDownloads";
import {
  RELEASES_PAGE,
  formatBytes,
  getClientAsset,
  getLatestProjectPrimeRelease,
} from "@/lib/projectPrimeRelease";

export const metadata = { title: "Download" };

const platforms = [
  { key: "windows", label: "Windows", detail: "Project Prime Launcher", button: "Download the Launcher" },
] as const;

export default async function DownloadPage() {
  let release;
  try {
    release = await getLatestProjectPrimeRelease();
  } catch {
    release = null;
  }

  const releaseDate = release
    ? new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(new Date(release.published_at))
    : null;

  const options = platforms.map((platform) => {
    const asset = release ? getClientAsset(release, platform.key) : undefined;
    return {
      ...platform,
      filename: asset?.name,
      size: asset ? formatBytes(asset.size) : undefined,
      url: asset?.browser_download_url,
    };
  });

  return (
    <main className="page-shell">
      <section className="page-hero">
        <span className="eyebrow">GET PROJECT PRIME</span>
        <h1>Download the launcher.</h1>
        <p>
          Project Prime runs on 64-bit Windows. The launcher creates your account,
          installs the game and keeps it up to date.
        </p>
      </section>

      {release ? (
        <section className="panel" style={{ marginBottom: "1rem" }}>
          <span className="mini-tag">LATEST RELEASE</span>
          <h2>{release.name}</h2>
          {releaseDate ? <p>Published {releaseDate}</p> : null}
        </section>
      ) : null}

      <PlatformDownloads
        options={options}
        fallbackUrl={RELEASES_PAGE}
      />

      <section className="panel" style={{ marginTop: "1rem" }}>
        <span className="mini-tag">WINDOWS SETUP</span>
        <h2>Install Project Prime in four steps.</h2>
        <ol>
          <li>Download <strong>Project Prime Launcher.exe</strong> above and open it.</li>
          <li>Create your account: a username and a password of 8 or more characters. Already have one? Choose <strong>I have an account</strong>.</li>
          <li>Choose a folder and select <strong>Install</strong>. The main game needs about 21 GB.</li>
          <li>Select <strong>Play</strong>, then pick your own Metroid Prime Hunters <code>.nds</code> file when the game asks. You only do this once.</li>
        </ol>
        <p className="helper">
          The launcher isn&apos;t code-signed, so Windows may show &quot;Windows protected your PC&quot;. If you
          downloaded it from this page, choose More info, then Run anyway. Hunts (about 7 GB) and
          Other (about 0.2 GB) are optional downloads at the bottom of the launcher. You need 64-bit
          Windows and a graphics card with OpenGL 3.3 or newer.
        </p>
      </section>

      <section className="panel" style={{ marginTop: "1rem" }}>
        <span className="mini-tag">OFFICIAL RELEASE CHANNEL</span>
        <h2>Always current.</h2>
        <p>
          This page always offers the launcher from the latest Project Prime release on
          GitHub. Once installed, the game tells you when an update is out and downloads
          only what changed.
        </p>
        <a
          className="text-link"
          href={release?.html_url ?? RELEASES_PAGE}
          target="_blank"
          rel="noreferrer"
        >
          View release notes on GitHub →
        </a>
      </section>

      <p className="helper">
        Project Prime does not include game data. Players provide their own Metroid Prime Hunters cartridge dump.
      </p>
      <Link className="text-link" href="/community">Join the community for development updates →</Link>
    </main>
  );
}
