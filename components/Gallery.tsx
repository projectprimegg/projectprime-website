"use client";
import { useState, useRef } from "react";
import {
  arenas,
  art,
  supports,
  modes,
  rules,
  type Mode,
  captures,
} from "@/lib/arenas";
type Photo = { src: string; name: string };
function Gallery({
  images,
  arena = false,
  hero = false,
}: {
  images: Photo[];
  arena?: boolean;
  hero?: boolean;
}) {
  const [index, set] = useState(0),
    ref = useRef<HTMLDialogElement>(null);
  const step = (n: number) =>
    set((i) => (i + n + images.length) % images.length);
  const active = images[index];
  function open(i: number) {
    set(i);
    ref.current?.showModal();
  }
  return (
    <>
      {hero ? (
        <button className="quiet" onClick={() => open(0)}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <rect x="1" y="3" width="22" height="18" rx="2" />
            <path d="M1 18L9 10 15 16 18 13 23 18" />
            <circle cx="16" cy="8" r="1.6" />
          </svg>
          View gameplay
        </button>
      ) : (
        <div className="grid">
          {images.map(({ name, src }, i) => (
            <button className="tile" key={src} onClick={() => open(i)}>
              <img alt="" loading="lazy" src={src} />
              <b>{name}</b>
              <span className="arrow" aria-hidden="true">
                ↗
              </span>
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={ref}
        aria-label={arena ? "Arena details" : "Gameplay images"}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
      >
        {active && (
          <>
            <div className="row">
              <span className="kicker">
                {arena ? "Native arena" : "Gameplay"} / {index + 1} of{" "}
                {images.length}
              </span>
              <button
                className="sq"
                aria-label="Close image"
                onClick={() => {
                  ref.current?.close();
                  set(0);
                }}
              >
                ×
              </button>
            </div>
            <img
              className="large"
              src={active.src}
              alt={active.name}
              loading="lazy"
            />
            <div className="row">
              <h2 aria-live="polite">{active.name}</h2>
              {images.length > 1 && (
                <div className="scene">
                  <button
                    className="sq"
                    aria-label="Previous image"
                    onClick={() => step(-1)}
                  >
                    ←
                  </button>
                  <button
                    className="sq"
                    aria-label="Next image"
                    onClick={() => step(1)}
                  >
                    →
                  </button>
                </div>
              )}
            </div>
            {arena && (
              <p>{modes.filter((m) => supports(active.name, m)).join(" · ")}</p>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
export function Hero() {
  const [scene, set] = useState(0),
    names = ["Horizon", "Ice Hive", "Magma Core"];
  return (
    <section className="hero">
      <img
        alt=""
        fetchPriority="high"
        src={
          "/art/" + names[scene].toLowerCase().replaceAll(" ", "-") + ".webp"
        }
      />
      <div className="wrap">
        <div className="kicker">Multiplayer arena combat</div>
        <h1>
          <span>Project</span>Prime
        </h1>
        <p>
          Return to Metroid Prime Hunters. Duel online, train against bots, or
          play the offline Adventure campaign on Windows.
        </p>
        <div className="actions">
          <a className="btn" href="/download">
            Get started <span className="arrow">→</span>
          </a>
          <Gallery images={captures} hero />
        </div>
        <div className="note">
          Requires your own Hunters USA 1.1 (.nds) game file.
        </div>
        <div className="herofoot">
          <div className="tags">
            <span>
              <b>{arenas.length}</b> arenas
            </span>
            <i />
            <span>
              <b>{modes.length}</b> multiplayer modes
            </span>
            <i />
            <span>Local &amp; online</span>
          </div>
          <div className="scene">
            <span className="tag" aria-live="polite">
              0{scene + 1} &nbsp; / &nbsp; {names[scene]}
            </span>
            <button
              className="sq"
              aria-label="Previous backdrop"
              onClick={() => set((scene + 2) % 3)}
            >
              ←
            </button>
            <button
              className="sq"
              aria-label="Next backdrop"
              onClick={() => set((scene + 1) % 3)}
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Screens() {
  return <Gallery images={captures} />;
}
export function ArenaBrowser({ initial = "" }: { initial?: string }) {
  const [query, search] = useState(""),
    [mode, filter] = useState<Mode | "">(
      modes.find((m) => m === initial) || "",
    );
  const matches = arenas.filter(
    (n) =>
      n.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!mode || supports(n, mode)),
  );
  return (
    <>
      <div className="filters">
        <label>
          Search arenas
          <input
            type="search"
            placeholder="Arena name"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Game mode
          <select
            value={mode}
            onChange={(e) => filter(e.target.value as Mode | "")}
          >
            <option value="">All modes</option>
            {modes.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <button
          className="outline"
          onClick={() => {
            search("");
            filter("");
          }}
        >
          Reset
        </button>
      </div>
      <p role="status">
        {matches.length} of {arenas.length} arenas{mode && " · " + rules[mode]}
        {!matches.length && " · Clear a filter or try another arena name."}
      </p>
      <Gallery
        key={mode + ":" + query}
        images={matches.map((name) => ({ name, src: art(name) }))}
        arena
      />
    </>
  );
}
