"use client";
import { useSearchParams } from "next/navigation";
import {
  available,
  roster,
  pools,
  poolOf,
  cooperative,
  extra,
} from "@/lib/discovery";
import { useState, useRef } from "react";
import { arenas, art, modes, rules, captures } from "@/lib/arenas";
const allRules: Record<string, string> = { ...rules, ...cooperative, ...extra };
const allModes = Object.keys(allRules);
export function Thumbnail({ src }: { src: string }) {
  return (
    <img
      alt=""
      loading="lazy"
      src={"/thumbs" + src}
      srcSet={
        "/thumbs" +
        src.replace(".webp", "-sm.webp") +
        " 360w, /thumbs" +
        src +
        " 640w"
      }
      sizes="(max-width:620px) 90vw, (max-width:1120px) 44vw, 29vw"
    />
  );
}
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
  const [viewing, view] = useState(false);
  const [index, set] = useState(0),
    ref = useRef<HTMLDialogElement>(null);
  const step = (n: number) =>
    set((i) => (i + n + images.length) % images.length);
  const active = images[index];
  function open(i: number) {
    set(i);
    view(true);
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
              <Thumbnail src={src} />
              <b>{name}</b>
              <span className="arrow" aria-hidden="true">
                ↗
              </span>
            </button>
          ))}
        </div>
      )}
      <dialog
        onClose={() => view(false)}
        ref={ref}
        aria-label={arena ? "Arena details" : "Gameplay images"}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
      >
        {active && viewing && (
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
              <p>
                {allModes.filter((m) => available(active.name, m)).join(" · ")}
              </p>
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
              <b>{arenas.length}</b> native arenas
            </span>
            <i />
            <span>
              <b>{modes.length}</b> classic modes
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
export function ArenaBrowser() {
  const params = useSearchParams(),
    pool = pools.find((x) => x === params.get("collection")) || "Native";
  const mode = allModes.find((m) => m === params.get("mode")) || "";
  const query = params.get("q")?.slice(0, 80) || "";
  const team =
    !!mode &&
    roster.some((n) => available(n, mode, true)) &&
    params.get("team") === "1";
  function update(fields: Record<string, string>, push = false) {
    const url = new URL(location.href);
    for (const [k, v] of Object.entries(fields))
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    window.history[push ? "pushState" : "replaceState"](null, "", url);
  }
  const all = roster.filter((n) => poolOf(n) === pool);
  const matches = all.filter(
    (n) =>
      n.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!mode || available(n, mode, team)),
  );
  return (
    <section>
      <div className="pills">
        {pools.map((p) => (
          <button
            key={p}
            aria-pressed={p === pool}
            onClick={() => update({ collection: p, q: "" }, true)}
          >
            {p} · {roster.filter((n) => poolOf(n) === p).length}
          </button>
        ))}
      </div>
      {pool !== "Native" && (
        <p className="notice">
          Installed {pool} arenas appear automatically in non-ranked play. Check
          your game’s installed content before hosting.
        </p>
      )}
      <div className="filters">
        <label>
          Search arenas
          <input
            type="search"
            value={query}
            maxLength={80}
            placeholder="Arena name"
            onChange={(e) => update({ q: e.target.value })}
          />
        </label>
        <label>
          Game mode
          <select
            value={mode}
            onChange={(e) => update({ mode: e.target.value, team: "" }, true)}
          >
            <option value="">All modes</option>
            {allModes.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        {mode && roster.some((n) => available(n, mode, true)) && (
          <label className="check">
            <input
              type="checkbox"
              checked={team}
              onChange={(e) =>
                update({ team: e.target.checked ? "1" : "" }, true)
              }
            />
            Team variant
          </label>
        )}
        <button
          className="outline"
          onClick={() =>
            update({ mode: "", q: "", team: "", collection: "" }, true)
          }
        >
          Reset
        </button>
      </div>
      <p role="status">
        {matches.length} of {all.length} arenas{mode && " · " + allRules[mode]}
        {!matches.length && " · Clear a filter or choose another collection."}
      </p>
      {pool === "Native" ? (
        <Gallery
          key={mode + query + team}
          images={matches.map((name) => ({ name, src: art(name) }))}
          arena
        />
      ) : (
        <div className="cards">
          {matches.map((n) => (
            <article key={n}>
              <span className="tag">{pool}</span>
              <h3>{n.split(" · ")[1]}</h3>
              <p>{allModes.filter((m) => available(n, m)).join(" · ")}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
