"use client";
import { useEffect, useState } from "react";
export function ServiceStatus() {
  const [label, set] = useState("Current season");
  useEffect(() => {
    let active = true;
    async function check() {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/status", {
          cache: "no-store",
          signal: AbortSignal.timeout(6000),
        });
        const ok = r.ok && (await r.json()).online;
        if (active) set(ok ? "Service online" : "Status unavailable");
      } catch {
        if (active) set("Status unavailable");
      }
    }
    function visible() {
      if (document.hidden) set("Current season");
      else void check();
    }
    void check();
    const timer = setInterval(check, 60000);
    document.addEventListener("visibilitychange", visible);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  }, []);
  return <div className="kicker">{label}</div>;
}
