"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, useEffect } from "react";
const links = [
  ["Game", "/game"],
  ["Arenas", "/maps"],
  ["Compete", "/leaderboards"],
  ["Community", "/community"],
  ["Theatre", "/media"],
  ["News", "/news"],
  ["Hunter License", "/license"],
];
export function SiteHeader() {
  const path = usePathname(),
    [open, toggle] = useState(false),
    button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    toggle(false);
  }, [path]);
  return (
    <header
      className="bar"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          toggle(false);
          button.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
    >
      <div className="wrap">
        <Link
          className="brand"
          href="/"
          aria-label="Project Prime home"
          onClick={() => toggle(false)}
        >
          <img src="/mark.svg" width="39" height="37" alt="" />
          Project Prime
        </Link>
        <button
          ref={button}
          className="sq menu"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-controls="navigation"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? "×" : "☰"}
        </button>
        <nav id="navigation" aria-label="Main" className={open ? "open" : ""}>
          {links.map(([name, url]) => (
            <Link
              key={url}
              prefetch={false}
              aria-current={
                path === url ||
                path.startsWith(url + "/") ||
                (url === "/leaderboards" &&
                  /^\/(hunters|ranked|tournaments)(\/|$)/.test(path)) ||
                (url === "/license" && path === "/armory") ||
                (url === "/community" && /^\/(forge|clans)(\/|$)/.test(path))
                  ? "page"
                  : undefined
              }
              href={url}
              onClick={() => toggle(false)}
            >
              {name}
            </Link>
          ))}
        </nav>
        <Link className="small" href="/download" onClick={() => toggle(false)}>
          Download <span className="arrow">↗</span>
        </Link>
      </div>
    </header>
  );
}
