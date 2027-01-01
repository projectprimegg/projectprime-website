"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
const groups = [
  {
    name: "Play",
    links: [
      ["Game & Hunters", "/game"],
      ["Game modes", "/game#modes"],
      ["Arena browser", "/maps"],
      ["Join a lobby", "/join"],
      ["Setup guide", "/download"],
      ["Release notes", "/news"],
    ],
  },
  {
    name: "Compete",
    links: [
      ["Standings", "/leaderboards"],
      ["Ranked Duel", "/ranked"],
      ["Tournaments", "/tournaments"],
      ["Clans", "/clans"],
      ["Community", "/community"],
    ],
  },
  {
    name: "Create",
    links: [
      ["Arena Forge", "/forge"],
      ["Custom arenas", "/maps#forge"],
      ["Theatre", "/media"],
    ],
  },
  {
    name: "My License",
    links: [
      ["Hunter License", "/license"],
      ["Armory", "/armory"],
      ["Match history", "/license#history"],
      ["Career & mastery", "/license#career"],
    ],
  },
];
export function SiteHeader() {
  const path = usePathname(),
    [open, toggle] = useState(""),
    root = useRef<HTMLElement>(null),
    trigger = useRef<HTMLButtonElement | null>(null);
  useEffect(() => toggle(""), [path]);
  useEffect(() => {
    if (!open) return;
    function dismiss(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) toggle("");
    }
    function close() {
      toggle("");
    }
    document.addEventListener("pointerdown", dismiss);
    const mq = matchMedia("(max-width:1120px)");
    mq.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      mq.removeEventListener("change", close);
    };
  }, [open]);
  function show(button: HTMLButtonElement, name: string) {
    trigger.current = button;
    toggle(open === name ? "" : name);
  }
  const link = (name: string, url: string) => (
    <Link
      key={url}
      href={url}
      prefetch={false}
      onClick={() => toggle("")}
      aria-current={path === url ? "page" : undefined}
    >
      {name}
    </Link>
  );
  return (
    <header
      ref={root}
      className="bar"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          toggle("");
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          toggle("");
      }}
    >
      <div className="wrap">
        <Link
          className="brand"
          href="/"
          aria-label="Project Prime home"
          onClick={() => toggle("")}
        >
          <img src="/mark.svg" width="39" height="37" alt="" />
          Project Prime
        </Link>
        <button
          className="sq menu"
          aria-label={open === "menu" ? "Close navigation" : "Open navigation"}
          aria-controls="navigation"
          aria-expanded={open === "menu"}
          onClick={(e) => show(e.currentTarget, "menu")}
        >
          {open === "menu" ? "×" : "☰"}
        </button>
        <nav
          id="navigation"
          aria-label="Main"
          className={open === "menu" ? "open" : ""}
        >
          {groups.map(({ name, links }, i) => (
            <div className="navGroup" key={name}>
              <button
                className={
                  links.some(([, url]) => url === path) ? "active" : ""
                }
                onClick={(e) => show(e.currentTarget, name)}
                aria-expanded={open === name}
                aria-controls={"nav" + i}
              >
                {name} <span aria-hidden="true">⌄</span>
              </button>
              <div
                className="flyout"
                id={"nav" + i}
                hidden={open !== name && open !== "menu"}
              >
                <strong>{name}</strong>
                {links.map(([n, url]) => link(n, url))}
              </div>
            </div>
          ))}
        </nav>
        <Link
          className="accountLink"
          href="/license"
          onClick={() => toggle("")}
          aria-label="My License"
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21v-2a8 6 0 0 1 16 0v2Z" />
          </svg>
        </Link>
        <Link className="small" href="/download" onClick={() => toggle("")}>
          Download <span className="arrow">↗</span>
        </Link>
      </div>
    </header>
  );
}
