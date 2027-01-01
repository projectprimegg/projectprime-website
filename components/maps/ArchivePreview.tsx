"use client";
import { useState } from "react";
export function ArchivePreview({
  hash,
  title,
}: {
  hash: string;
  title: string;
}) {
  const [failed, set] = useState(false);
  return failed ? (
    <span className="no-preview">No preview available</span>
  ) : (
    <img
      loading="lazy"
      alt={"Preview of " + title}
      src={"/api/maps/previews/" + hash}
      onError={() => set(true)}
    />
  );
}
