"use client";
import { useEffect, useState } from "react";
export function EventTime({ start, end }: { start: number; end: number }) {
  const [local, set] = useState("");
  const a = new Date(start * 1000),
    b = new Date(end * 1000);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    });
    set(fmt.formatRange(new Date(start * 1000), new Date(end * 1000)));
  }, [start, end]);
  const utc = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).formatRange(a, b);
  return (
    <p>
      <time dateTime={a.toISOString()}>{local}</time>
      {local && <br />}
      <span className="sub">{utc} UTC</span>
    </p>
  );
}
