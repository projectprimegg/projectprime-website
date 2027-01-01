"use client";
import { useState } from "react";
export function CopyButton({ label, value }: { label: string; value: string }) {
  const [state, change] = useState("");
  return (
    <div>
      <button
        className="outline"
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            change("Copied");
          } catch {
            change("Select and copy the text below.");
          }
        }}
      >
        {label}
      </button>{" "}
      <span role="status">{state}</span>
      {state.startsWith("Select") && (
        <input
          aria-label={label}
          readOnly
          value={value}
          onFocus={(e) => e.target.select()}
        />
      )}
    </div>
  );
}
