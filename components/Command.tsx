"use client";
import { SignIn } from "./Hub";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
export function Command({
  payload,
  label,
  detail,
  children,
  disabled = false,
  squadSize,
}: {
  payload: Record<string, string | number>;
  label: string;
  detail: string;
  children?: React.ReactNode;
  disabled?: boolean;
  squadSize?: number;
}) {
  const [expired, expire] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    router = useRouter(),
    [working, set] = useState(false),
    [refreshing, transition] = useTransition(),
    [notice, say] = useState(""),
    [summary, review] = useState<string[]>([]);
  const request = useRef<{ data: string; id: string } | null>(null);
  function prepare(form: HTMLFormElement) {
    const fd = new FormData(form),
      values = Object.fromEntries(fd);
    const roster = fd.getAll("roster");
    if (
      payload.action === "join" &&
      payload.op === "tournament" &&
      (roster.length < 1 || roster.length > 4)
    ) {
      say("Select one to four clan members.");
      return;
    }
    if (squadSize && roster.length !== squadSize) {
      say(
        "Select exactly " + squadSize + " players to match the other squads.",
      );
      return;
    }
    const data = JSON.stringify({
      ...values,
      ...payload,
      ...(roster.length ? { roster } : {}),
    });
    if (request.current?.data !== data)
      request.current = { data, id: crypto.randomUUID() };
    review([
      ...Object.entries(values)
        .filter(([k]) => k !== "roster")
        .map(([, v]) => String(v)),
      ...Array.from(
        form.querySelectorAll<HTMLInputElement>("input:checked"),
      ).map((i) => i.dataset.label || ""),
    ]);
    say("");
    dialog.current?.showModal();
  }
  async function submit() {
    const task = request.current;
    if (!task || working) return;
    set(true);
    try {
      const r = await fetch("/api/player", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...JSON.parse(task.data), requestId: task.id }),
      });
      if (r.status === 401) {
        expire(true);
        return;
      }
      const result = await r.json();
      if (!r.ok || !result.ok) {
        say(result.error || "Request declined.");
        return;
      }
      request.current = null;
      say("Confirmed by the game service.");
      transition(() => router.refresh());
    } catch {
      say("No response. Check your account before trying again.");
    } finally {
      dialog.current?.close();
      set(false);
    }
  }
  if (expired) return <SignIn />;
  return (
    <div className="command">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          prepare(e.currentTarget);
        }}
      >
        {children}
        <button disabled={working || refreshing || disabled} className="small">
          {refreshing ? "Updating…" : label}
        </button>
      </form>
      {notice && <p role="status">{notice}</p>}
      <dialog
        ref={dialog}
        className="confirm"
        onCancel={(e) => {
          if (working) e.preventDefault();
        }}
      >
        <div className="kicker">Review action</div>
        <h3>{label}</h3>
        <p>{detail}</p>
        {summary.length > 0 && <p>{summary.join(" · ")}</p>}
        <div className="actions">
          <button disabled={working} className="small" onClick={submit}>
            {working ? "Sending…" : "Confirm"}
          </button>
          <button
            className="outline"
            disabled={working}
            onClick={() => dialog.current?.close()}
          >
            Cancel
          </button>
        </div>
      </dialog>
    </div>
  );
}
