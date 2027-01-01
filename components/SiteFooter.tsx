import Link from "next/link";
export function SiteFooter() {
  return (
    <footer className="wrap">
      <div className="row">
        <Link href="/" className="brand">
          <img src="/mark.svg" width="32" height="30" alt="" />
          Project Prime
        </Link>
        <div className="links">
          <Link href="/download">Installation help</Link>
          <Link href="/forge">Arena Forge</Link>
          <Link href="/armory">Armory</Link>
          <Link href="/tournaments">Tournaments</Link>
          <Link href="/join">Join a lobby</Link>
          <a
            href="https://discord.gg/sudbyZMZh3"
            target="_blank"
            rel="noreferrer"
          >
            Discord ↗
          </a>
        </div>
      </div>
      <p>
        Community project for Metroid Prime Hunters players. You supply your own
        game files. Project Prime is independent of Nintendo.
      </p>
    </footer>
  );
}
