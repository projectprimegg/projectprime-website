"use client";
import { useState } from "react";
export function Setup({ sequence }: { sequence?: number }) {
  const [upgrade, set] = useState(false);
  return (
    <section>
      <h2>Setup guide</h2>
      <div className="tabs">
        <button aria-pressed={!upgrade} onClick={() => set(false)}>
          First install
        </button>
        <button aria-pressed={upgrade} onClick={() => set(true)}>
          Update preview
        </button>
      </div>
      {upgrade ? (
        <>
          <h3>Installed Preview 1111 or later with the launcher?</h3>
          <p>
            Close the game and reopen the launcher. It automatically installs{" "}
            {sequence ? `Preview ${sequence}` : "the latest preview"} when
            updates are enabled. Otherwise, choose{" "}
            <strong>Check for updates</strong>. You can keep your launcher.
          </p>
          <h3>Using Preview 1105 or earlier, or a manual game ZIP?</h3>
          <ol>
            <li>
              Close the game and launcher. Keep the existing game installation.
            </li>
            <li>
              Extract the entire new ZIP into a fresh folder. Run{" "}
              <strong>ProjectPrimeLauncher.exe</strong>.
            </li>
            <li>
              Choose <strong>Check for updates</strong>. If the launcher
              can’t find the game, choose <strong>Locate game</strong> and
              select its folder, or <strong>Install</strong> for a fresh copy.
            </li>
          </ol>
          <p>
            For legacy v1.0.5, follow the first install guide.
          </p>
        </>
      ) : (
        <ol>
          <li>
            Extract the entire ZIP. Open{" "}
            <strong>ProjectPrimeLauncher.exe</strong>.
          </li>
          <li>
            Choose <strong>Install game</strong> to download Project Prime. If
            you already have it, choose <strong>Locate game</strong> and select
            the folder containing the installed game.
          </li>
          <li>
            On <strong>Game files</strong>, extract your own USA 1.1 Hunters
            file if it’s in an archive. Select <strong>Choose .nds file</strong>{" "}
            and pick the extracted file.
          </li>
          <li>
            On <strong>Play</strong>, use <strong>Set up account</strong> for
            online progress or continue without one for local play.
          </li>
          <li>
            Choose <strong>Import and play</strong>. Start with Practice or
            Browse Lobbies.
          </li>
        </ol>
      )}
    </section>
  );
}
