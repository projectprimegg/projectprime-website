"use client";
import { useEffect, useState } from "react";
import { CopyButton } from "./CopyButton";
import { inviteCode } from "@/lib/invites";
export function Invite({ service }: { service: string }) {
  const [value, set] = useState("");
  useEffect(() => {
    const load = () => set(location.hash.slice(1));
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  const code = inviteCode(value, service);
  return (
    <section className="block">
      <label>
        Invite code or link
        <input
          autoComplete="off"
          value={value}
          onChange={(e) => set(e.target.value)}
          maxLength={512}
        />
      </label>
      {code ? (
        <>
          <div className="actions">
            <a className="small" href={"projectprime://join/" + code}>
              Open Project Prime ↗
            </a>
            <CopyButton value={code} label="Copy code" />
          </div>
          <p>If the game doesn’t open, paste the code in Browse Lobbies.</p>
        </>
      ) : (
        value && (
          <p role="status">
            Use an official Project Prime invite or a 24-character hexadecimal
            code.
          </p>
        )
      )}
    </section>
  );
}
