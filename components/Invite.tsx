"use client";
import { useEffect, useState } from "react";
export function Invite() {
  const [value, set] = useState("");
  useEffect(() => {
    const load = () => set(location.hash.slice(1));
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  const code = value
    .trim()
    .match(/(?:^|#|^projectprime:\/\/join\/)([0-9a-f]{24})$/i)?.[1];
  return (
    <div className="filters">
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
        <a className="small" href={"projectprime://join/" + code}>
          Open Project Prime ↗
        </a>
      ) : (
        value && <p role="status">Use a link or a 24-character lobby code.</p>
      )}
    </div>
  );
}
