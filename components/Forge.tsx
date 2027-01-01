"use client";
import { SignIn } from "./Hub";
import { publication } from "@/lib/commands";
import { useState, useRef, useEffect } from "react";
type Listing = {
  id: string;
  name: string;
  version: number;
  author: string;
  count: number;
  thumbnail: string;
  mine: boolean;
  prefab: boolean;
};
type Draft = { title: string; source: string; pieces: number; spawns: number };
function Plan({ data }: { data: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!data || data.length !== 3072) return;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const colors = [
      "#11161b",
      "#7f898d",
      "#927c56",
      "#6a8493",
      "#6b87b2",
      "#356c7f",
      "#99574f",
      "#90a4b4",
      "#78af99",
      "#74718a",
      "#50757b",
      "#8c7552",
      "#576772",
      "#f2cc62",
      "#ef7239",
      "#67b0ff",
    ];
    try {
      const cells = atob(data);
      for (let i = 0; i < 2304; i++) {
        ctx.fillStyle = colors[cells.charCodeAt(i)] || "#ddd";
        ctx.fillRect(i % 48, Math.floor(i / 48), 1, 1);
      }
    } catch {
      ctx.clearRect(0, 0, 48, 48);
    }
  }, [data]);
  return (
    <canvas
      className="plan"
      ref={canvas}
      height={48}
      width={48}
      aria-label="Top-down arena plan"
    />
  );
}
export default function Forge({ name }: { name: string }) {
  const [expired, expire] = useState(false);
  const [prefab, type] = useState(false),
    [offset, page] = useState(0),
    [items, list] = useState<Listing[]>([]),
    [busy, working] = useState(false),
    [message, say] = useState(""),
    [draft, review] = useState<Draft | null>(null),
    [selected, select] = useState<Listing | null>(null);
  const file = useRef<HTMLInputElement>(null),
    confirm = useRef<HTMLDialogElement>(null),
    generation = useRef(0);
  function clear() {
    review(null);
    if (file.current) file.current.value = "";
  }
  async function request(action: string, asset?: Listing) {
    const ticket = ++generation.current;
    working(true);
    say("");
    try {
      const publishing = action === "publish";
      if (publishing && !draft) throw Error("Choose a draft first.");
      const r = await fetch(
        "/api/forge" +
          (publishing ? "?publish=" + (prefab ? "prefab" : "arena") : ""),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: publishing
            ? draft!.source
            : JSON.stringify({ action, prefab, offset, asset: asset?.id }),
        },
      );
      if (r.status === 413)
        throw Error(
          "Transfer too large. Reduce the draft in Forge and try again.",
        );
      if (r.status === 401) {
        expire(true);
        return;
      }
      const reply =
        action === "download" && r.ok
          ? { source: await r.text() }
          : await r.json();
      if (ticket !== generation.current) return;
      if (!r.ok) throw Error(reply.error || "Forge request failed.");
      if (action === "download" && asset) {
        if (typeof reply.source !== "string") throw Error("Source missing.");
        const url = URL.createObjectURL(
            new Blob([reply.source], { type: "application/json" }),
          ),
          a = document.createElement("a");
        a.href = url;
        a.download =
          asset.name +
          "-v" +
          asset.version +
          (prefab ? ".prefab.json" : ".arena.json");
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        return;
      }
      if (!Array.isArray(reply.entries))
        throw Error("The library is unavailable.");
      list(reply.entries);
      say(
        reply.notice ||
          (!reply.entries.length ? "No releases on this page." : ""),
      );
      if (action === "publish") {
        page(0);
        clear();
      }
    } catch (error) {
      say(
        error instanceof Error && !(error instanceof SyntaxError)
          ? error.message
          : "No confirmation. Refresh the library before trying again.",
      );
    } finally {
      if (ticket === generation.current) working(false);
      confirm.current?.close();
    }
  }
  useEffect(() => {
    list([]);
    void request("browse");
    return () => {
      generation.current++;
    };
  }, [offset, prefab]);
  async function inspect(f?: File) {
    review(null);
    say("");
    if (!f) return;
    working(true);
    try {
      if (f.size > 4194304 || !f.name.toLowerCase().endsWith(".json"))
        throw Error("Select an editable Forge JSON file up to 4 MiB.");
      const source = await f.text();
      review({ ...publication(source, prefab).draft, source });
    } catch (e) {
      say(
        e instanceof SyntaxError ? "Invalid draft JSON." : (e as Error).message,
      );
    } finally {
      working(false);
    }
  }
  if (expired) return <SignIn />;
  return (
    <section>
      <div className="pills">
        {["Arenas", "Prefabs"].map((t, i) => (
          <button
            disabled={busy}
            key={t}
            aria-pressed={prefab === !!i}
            onClick={() => {
              clear();
              type(!!i);
              page(0);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="block">
        <h3>Publish {prefab ? "a prefab" : "an arena"}</h3>
        <p>
          Share a new version as {name}. Select an editable Forge source up to 4
          MiB.
        </p>
        <label>
          Draft source
          <input
            type="file"
            ref={file}
            disabled={busy}
            accept=".json"
            onChange={(e) => inspect(e.target.files?.[0])}
          />
        </label>
        {draft && (
          <div className="actions">
            <strong>
              {draft.title} · {draft.pieces} pieces · {draft.spawns} starts
            </strong>
            <button
              disabled={busy}
              className="small"
              onClick={() => {
                select(null);
                confirm.current?.showModal();
              }}
            >
              Review release
            </button>
          </div>
        )}
      </div>
      <div className="row">
        <h2>Community library</h2>
        <button
          disabled={busy}
          className="outline"
          onClick={() => request("browse")}
        >
          Refresh
        </button>
      </div>
      <p role="status">{busy ? "Contacting Forge…" : message}</p>
      <div className="cards">
        {items.map((i) => (
          <article key={i.id}>
            <Plan data={i.thumbnail} />
            <span className="tag">
              Version {i.version} · {i.count} pieces
            </span>
            <h3>{i.name}</h3>
            <p>By {i.author}</p>
            <div className="actions">
              <button
                className="small"
                disabled={busy}
                onClick={() => request("download", i)}
              >
                Save source ↓
              </button>
              {i.mine && (
                <button
                  className="gold"
                  disabled={busy}
                  onClick={() => {
                    select(i);
                    confirm.current?.showModal();
                  }}
                >
                  Withdraw
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      <div className="links">
        {offset > 0 && (
          <button disabled={busy} onClick={() => page(offset - 12)}>
            ← Previous
          </button>
        )}
        {items.length === 12 && (
          <button disabled={busy} onClick={() => page(offset + 12)}>
            Next →
          </button>
        )}
      </div>
      <dialog
        className="confirm"
        ref={confirm}
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
      >
        <h3>
          {selected
            ? "Withdraw " + selected.name + " v" + selected.version
            : "Publish " + draft?.title}
        </h3>
        <p>
          {selected
            ? "This removes the release from the shared library. Downloaded copies remain."
            : "Your editable " +
              (prefab ? "prefab" : "arena") +
              " and callsign " +
              name +
              " will be visible to other players. Only publish work you can share."}
        </p>
        <div className="actions">
          <button
            disabled={busy}
            className="small"
            onClick={() =>
              selected ? request("withdraw", selected) : request("publish")
            }
          >
            Confirm
          </button>
          <button
            disabled={busy}
            className="outline"
            onClick={() => confirm.current?.close()}
          >
            Cancel
          </button>
        </div>
      </dialog>
    </section>
  );
}
