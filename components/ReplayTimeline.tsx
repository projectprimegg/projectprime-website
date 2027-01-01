"use client";
import { useMemo, useEffect, useState } from "react";
import type { Recording } from "@/lib/replay";
export function ReplayTimeline({ data }: { data: Recording }) {
  const {
    frames,
    bounds: [x, z, mx, mz],
  } = data;
  const [playing, play] = useState(false),
    [tick, seek] = useState(frames[0].tick),
    [speed, rate] = useState(1);
  const start = frames[0].tick,
    end = frames[frames.length - 1].tick;
  useEffect(() => {
    if (!playing) return;
    let stamp = performance.now();
    const id = setInterval(() => {
      const now = performance.now(),
        delta = now - stamp;
      stamp = now;
      seek((last) => Math.min(end, last + (delta * data.rate * speed) / 1000));
    }, 33);
    return () => clearInterval(id);
  }, [playing, end, data.rate, speed]);
  useEffect(() => {
    if (tick >= end) play(false);
  }, [tick, end]);
  let left = 0,
    right = frames.length;
  while (left + 1 < right) {
    const mid = (left + right) >> 1;
    if (frames[mid].tick <= tick) left = mid;
    else right = mid;
  }
  const current = frames[left],
    width = Math.max(mx - x, mz - z, 1);
  const time = (t: number) => ((t - start) / data.rate).toFixed(1) + "s";
  const deaths = useMemo(
    () => frames.filter((f) => f.flags & 2).slice(0, 48),
    [frames],
  );
  return (
    <section className="block">
      <div className="kicker">
        Round {data.round} · Protocol {data.protocol}
      </div>
      <h3>{data.arena}</h3>
      {!data.complete && (
        <p>Partial recording · Only the saved portion is available.</p>
      )}
      {Number.isFinite(x) ? (
        <svg
          className="radar"
          viewBox="0 0 400 400"
          aria-label="Top-down player positions"
        >
          {current.dots.map((p, i) => (
            <g
              key={i}
              transform={
                "translate(" +
                (200 + ((p.x - (mx + x) / 2) * 350) / width) +
                "," +
                (200 - ((p.z - (mz + z) / 2) * 350) / width) +
                ")"
              }
            >
              <circle r={8} fill={"hsl(" + p.id * 137 + " 77% 68%)"} />
              <text y="-12" fill="white" textAnchor="middle">
                {p.id}
              </text>
            </g>
          ))}
        </svg>
      ) : (
        <p>
          Recording timeline · For full 3D playback, open this file in Project
          Prime Theatre.
        </p>
      )}
      <div className="row">
        <span>
          {time(tick)} / {time(end)}
        </span>
        <span>
          Tick {current.tick} ·{" "}
          {current.flags & 2
            ? "Elimination"
            : current.flags & 1
              ? "Event"
              : "Observation"}
        </span>
      </div>
      <input
        className="scrub"
        type="range"
        aria-label="Replay time"
        min={start}
        max={end}
        value={Math.round(tick)}
        onChange={(e) => seek(+e.target.value)}
      />
      <div className="actions">
        <button
          className="small"
          onClick={() => {
            if (tick >= end) seek(start);
            play(!playing);
          }}
        >
          {playing ? "Pause" : tick >= end ? "Restart" : "Play"}
        </button>
        <select
          aria-label="Playback speed"
          value={speed}
          onChange={(e) => rate(+e.target.value)}
        >
          {[0.25, 0.5, 1, 2, 4].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
      <div className="pills">
        {data.marks.map((m, i) => (
          <button
            key={i}
            onClick={() => seek(Math.min(end, Math.max(start, m.tick)))}
          >
            {m.title}
          </button>
        ))}
        {deaths.map((f) => (
          <button key={f.tick} onClick={() => seek(f.tick)}>
            Elimination · {time(f.tick)}
          </button>
        ))}
      </div>
    </section>
  );
}
