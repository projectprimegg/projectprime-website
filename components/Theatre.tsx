"use client";
import { useEffect, useRef, useState } from "react";
import { parseRecording, type Recording } from "@/lib/replay";
import { ReplayTimeline } from "./ReplayTimeline";
import { SignIn } from "./Hub";
type Entry = {
  code: string;
  kind: string;
  title: string;
  revision: number;
  bytes: number;
  sha: string;
};
const sample = {
  title: "Capture the Flag · Flag toss",
  url: "/art/flag-toss.mp4",
};
class Expired extends Error {}
async function request(body: object) {
  const r = await fetch("/api/replays", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (r.status === 401) throw new Expired();
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => null))?.error || "Theatre is offline.",
    );
  return r;
}
export function Player({ signedIn }: { signedIn: boolean }) {
  const [expired, expire] = useState(false),
    [fileError, report] = useState("");
  const [media, setMedia] = useState<{
    title: string;
    url?: string;
    data?: Recording;
  }>(sample);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const [library, list] = useState<{
    op: string;
    items: Entry[];
    more: boolean;
    search: string;
    offset: number;
  }>();
  const [query, search] = useState("");
  const viewer = useRef<HTMLDivElement>(null);
  useEffect(
    () => () => {
      if (media.url?.startsWith("blob:")) URL.revokeObjectURL(media.url);
    },
    [media],
  );
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await fn();
    } catch (e) {
      if (e instanceof Expired) {
        expire(true);
        list(undefined);
        return;
      }
      setMessage(
        e instanceof Error ? e.message : "Could not load this replay.",
      );
    } finally {
      setBusy(false);
    }
  }
  function browse(op: string, offset = 0, term = query) {
    return run(async () => {
      const r = await request({ op, offset, search: term });
      const { items, more } = await r.json();
      list({ op, offset, search: term, items, more });
    });
  }
  async function open(blob: Blob, title: string, recording: boolean) {
    report("");
    setMedia(
      recording
        ? { title, data: await parseRecording(blob) }
        : { title, url: URL.createObjectURL(blob) },
    );
    viewer.current?.scrollIntoView({ block: "start" });
  }
  function preview(item: Entry) {
    return run(async () => {
      const r = await request({
        op: "fetch",
        code: item.code,
        revision: item.revision,
      });
      const bytes = await r.arrayBuffer();
      const sha = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
        (n) => n.toString(16).padStart(2, "0"),
      ).join("");
      if (item.bytes !== bytes.byteLength || sha !== item.sha)
        throw Error("This replay changed. Refresh the library and try again.");
      await open(
        new Blob([bytes], {
          type: item.kind === "clip" ? "video/mp4" : "application/octet-stream",
        }),
        item.title,
        item.kind === "recording",
      );
    });
  }
  return (
    <section>
      <div className="watch" ref={viewer}>
        <h3>{media.title}</h3>
        {media.data ? (
          <ReplayTimeline key={media.title} data={media.data} />
        ) : (
          <video
            className="screen"
            key={media.url}
            src={media.url}
            playsInline
            controls
            preload="metadata"
            onError={() =>
              report(
                "Video unavailable. Try an MP4 or WebM supported by this browser.",
              )
            }
          />
        )}
      </div>
      <div className="block">
        <h3>Watch on this device</h3>
        <p>
          MP4 and WebM play as video. Current .ppr files show a timeline, with
          player positions for portable community highlights. Use the game for
          3D playback and Director projects. Local files stay on this device.
        </p>
        <label>
          Local video or replay
          <input
            disabled={busy}
            type="file"
            accept=".ppr,.mp4,.webm"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              report("");
              run(async () => {
                try {
                  if (!/\.(ppr|mp4|webm)$/i.test(f.name)) throw Error();
                  await open(f, f.name, /\.ppr$/i.test(f.name));
                } catch {
                  report(
                    "Could not open this file. Choose a supported MP4, WebM or a current .ppr recording with a saved timeline.",
                  );
                }
              });
            }}
          />
        </label>
        {fileError && <p role="alert">{fileError}</p>}
        {media !== sample && (
          <button
            className="small"
            disabled={busy}
            onClick={() => {
              setMedia(sample);
              report("");
              setMessage("");
            }}
          >
            Back to flag toss
          </button>
        )}
      </div>
      <h2>Replay cloud</h2>
      <p role="status">{busy ? "Loading…" : message}</p>
      {expired && (
        <p>Your session expired. Sign in again to open the cloud library.</p>
      )}
      {!signedIn || expired ? (
        <SignIn />
      ) : (
        <>
          <div className="pills">
            {["library", "community"].map((op) => (
              <button
                key={op}
                disabled={busy}
                aria-pressed={library?.op === op}
                onClick={() => browse(op)}
              >
                {op === "library" ? "My library" : "Community"}
              </button>
            ))}
          </div>
          {library && (
            <>
              <form
                className="actions"
                onSubmit={(e) => {
                  e.preventDefault();
                  browse(library.op);
                }}
              >
                <input
                  aria-label="Replay title"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                  placeholder="Search titles"
                  maxLength={72}
                />
                <button disabled={busy} className="small">
                  Search
                </button>
              </form>
              {!library.items.length && <p>No replays found.</p>}
              <div className="cards">
                {library.items.map((item) => (
                  <article key={item.code} className="block">
                    <div className="kicker">
                      {item.kind} · {(item.bytes / 1048576).toFixed(1)} MB
                    </div>
                    <h3>{item.title}</h3>
                    {item.kind === "project" || item.bytes > 67108864 ? (
                      <p>Open projects and files over 64 MiB in the game.</p>
                    ) : (
                      <button
                        disabled={busy}
                        className="small"
                        onClick={() => preview(item)}
                      >
                        Preview
                      </button>
                    )}
                  </article>
                ))}
              </div>
              <div className="actions">
                {library.offset > 0 && (
                  <button
                    disabled={busy}
                    className="small"
                    onClick={() =>
                      browse(library.op, library.offset - 12, library.search)
                    }
                  >
                    Previous
                  </button>
                )}
                {library.more && (
                  <button
                    disabled={busy}
                    className="small"
                    onClick={() =>
                      browse(library.op, library.offset + 12, library.search)
                    }
                  >
                    Next
                  </button>
                )}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
