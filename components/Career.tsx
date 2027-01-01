import type { Cosmetic } from "@/lib/career";
import type { History, Mastery } from "@/lib/prime";
import { date } from "@/lib/prime";
export function Masteries({
  hunters,
  weapons,
  rewards = [],
}: {
  rewards?: Cosmetic[];
  hunters: Mastery[];
  weapons: Mastery[];
}) {
  return (
    <section>
      <h2>Mastery</h2>
      {(
        [
          ["Hunter", hunters],
          ["Weapon", weapons],
        ] as const
      ).map(([title, items]) => {
        const sorted = [...items].sort(
          (a, b) =>
            b.level - a.level ||
            b.xpIntoLevel - a.xpIntoLevel ||
            b.kills - a.kills,
        );
        function rows(entries: Mastery[]) {
          return (
            <div className="skills">
              {entries.map((w) => {
                const prefix =
                  "mastery-" + title.toLowerCase() + ":" + w.id + ":";
                const next = rewards
                  .filter(
                    (r) =>
                      r.id.startsWith(prefix) &&
                      Number(r.id.slice(prefix.length)) > w.level,
                  )
                  .sort(
                    (a, b) =>
                      Number(a.id.slice(prefix.length)) -
                      Number(b.id.slice(prefix.length)),
                  )[0];
                return (
                  <div key={w.name}>
                    <div className="row">
                      <b>{w.name}</b>
                      <span className="gold">Lv. {w.level}</span>
                    </div>
                    {w.xpForNextLevel > 0 && (
                      <progress
                        aria-label={w.name + " level progress"}
                        value={w.xpIntoLevel}
                        max={w.xpForNextLevel}
                      />
                    )}
                    <small>
                      {w.kills} kills · {w.wins ?? 0} wins{" "}
                      {w.xpForNextLevel > 0
                        ? " · " +
                          (w.xpForNextLevel - w.xpIntoLevel) +
                          " XP to level " +
                          (w.level + 1)
                        : ""}
                    </small>
                    {next && (
                      <p className="sub">
                        Next unlock · {next.name} at level{" "}
                        {next.id.slice(prefix.length)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          );
        }
        return (
          <div key={title} className="block">
            <h3>{title} mastery</h3>
            {sorted.length ? (
              rows(sorted.slice(0, 3))
            ) : (
              <p>Play a match to start tracking mastery.</p>
            )}
            {sorted.length > 3 && (
              <details>
                <summary>
                  View all {sorted.length} {title.toLowerCase()}s
                </summary>
                {rows(sorted.slice(3))}
              </details>
            )}
          </div>
        );
      })}
    </section>
  );
}
export function Performance({ entries }: { entries: History["entries"] }) {
  if (!entries.length) return null;
  const max = Math.max(1, ...entries.flatMap((e) => [e.kills, e.deaths]));
  return (
    <section className="performance block">
      <div className="row">
        <h3>Match performance</h3>
        <span className="key">
          <i /> Kills <i /> Deaths
        </span>
      </div>
      <p className="sub">Oldest to newest on this page</p>
      <div className="bars">
        {[...entries].reverse().map((e, i) => (
          <div
            key={e.matchId || i}
            role="img"
            aria-label={
              e.map +
              " " +
              date(e.completedAt) +
              " · " +
              e.kills +
              " kills, " +
              e.deaths +
              " deaths"
            }
            title={e.map + " · " + date(e.completedAt)}
          >
            <div>
              <i style={{ height: (e.kills / max) * 100 + "%" }} />
              <i style={{ height: (e.deaths / max) * 100 + "%" }} />
            </div>
            <small>
              {e.kills}/{e.deaths}
            </small>
          </div>
        ))}
      </div>
    </section>
  );
}
