"use client";
import { useState } from "react";
export function BoardFilters({
  categories,
  periods,
  category,
  period,
}: {
  categories: Record<string, string>;
  periods: Record<string, string>;
  category: string;
  period: string;
}) {
  const [key, set] = useState(category),
    [span, range] = useState(period),
    fixed = key === "prestige";
  return (
    <form className="filters" action="/leaderboards">
      <label>
        Rank by
        <select
          name="category"
          value={key}
          onChange={(e) => set(e.target.value)}
        >
          {Object.entries(categories).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <label>
        Period
        <select
          disabled={fixed}
          name="period"
          value={fixed ? "lifetime" : span}
          onChange={(e) => range(e.target.value)}
        >
          {Object.entries(periods).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      {fixed && <input type="hidden" name="period" value="lifetime" />}
      <button className="small">Apply filters</button>
    </form>
  );
}
