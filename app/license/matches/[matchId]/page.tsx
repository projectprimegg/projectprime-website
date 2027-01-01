import { duration, outcome, readable, reasonText } from "@/lib/results";
import Link from "next/link";
import { Page, Numbers, Unavailable } from "@/components/Frame";
import { account } from "@/lib/session";
import { type History, date } from "@/lib/prime";
import type { Receipt } from "@/lib/career";
import { notFound } from "next/navigation";
import { SignIn } from "@/components/Hub";
export const metadata = { title: "Match report", robots: { index: false } };
export default async function Report({
  params,
  searchParams,
}: {
  params: Promise<{ matchId: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { matchId } = await params;
  if (!/^[\w:-]{1,128}$/.test(matchId)) notFound();
  const n = Math.min(
    11,
    Math.max(1, Math.floor(Number((await searchParams).page) || 1)),
  );
  const [result, history] = await Promise.all([
    account<Receipt>("progression/matches/" + encodeURIComponent(matchId)),
    account<History>("progression/history?limit=50&offset=" + (n > 5 ? 50 : 0)),
  ]);
  const r = result.data;
  let m = history.data?.entries.find((e) => e.matchId === matchId);
  if (!m && r && history.data && (history.data.total > 50 || n > 5)) {
    const other = await account<History>(
      "progression/history?limit=50&offset=" + (n > 5 ? 0 : 50),
    );
    m = other.data?.entries.find((e) => e.matchId === matchId);
  }
  return (
    <Page
      label="Private match report"
      title={m?.map || "Match report"}
      description={
        m || r
          ? [
              date((m || r)!.completedAt),
              readable(m?.mode || r?.mode),
              readable(m?.hunterId),
              outcome(m, r),
              m?.duration ? duration(m.duration) : null,
            ]
              .filter(Boolean)
              .join(" · ")
          : undefined
      }
    >
      <Link href={"/license?page=" + n + "#history"} className="gold">
        ← Back to matches
      </Link>
      {m && (
        <>
          <Numbers
            items={{
              Kills: m.kills,
              Deaths: m.deaths,
              Damage: m.damage,
              Headshots: m.headshots,
              Score: m.score,
              Placement: m.placement || "—",
              "Objective captures": m.objectiveCaptures ?? 0,
              "Control ticks": m.objectiveTicks ?? 0,
            }}
          />
          <p>{m.medals?.join(" · ")}</p>
          <p>{m.personalRecords?.join(" · ")}</p>
        </>
      )}
      {!result.status || result.status === 401 ? (
        <SignIn />
      ) : !r ? (
        <Unavailable
          href={
            "/license/matches/" + encodeURIComponent(matchId) + "?page=" + n
          }
        />
      ) : (
        <>
          {r.endReason && <p>Round ended · {readable(r.endReason)}</p>}
          <h2>Rewards</h2>
          <Numbers
            items={{
              XP: r.xp,
              Salvage: r.salvage,
              "Bonus XP": r.bonusXp,
              "Bonus Salvage": r.bonusSalvage,
            }}
          />
          {!r.eligible && <p>{reasonText(r.reason)}</p>}
          {r.ranked && (
            <p>
              Rating {r.ratingBefore} → {r.ratingAfter}
            </p>
          )}
          {r.weapons.length > 0 && (
            <>
              <h2>Weapon accuracy</h2>
              <div className="table">
                <table>
                  <thead>
                    <tr>
                      <th>Weapon</th>
                      <th>Kills</th>
                      <th>Hits / shots</th>
                      <th>Accuracy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.weapons.map((w, i) => (
                      <tr key={i}>
                        <td>{w.name}</td>
                        <td>{w.kills}</td>
                        <td>
                          {w.shotsHit} / {w.shotsFired}
                        </td>
                        <td>
                          {w.shotsFired
                            ? ((w.shotsHit * 100) / w.shotsFired).toFixed(1) +
                              "%"
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {r.opponents.length > 0 && (
            <>
              <h2>Head to head</h2>
              <div className="cards">
                {r.opponents.map((o) => (
                  <article key={o.actorId}>
                    Opponent {o.actorId}
                    <h3>
                      {o.kills} K · {o.deaths} D
                    </h3>
                  </article>
                ))}
              </div>
            </>
          )}
          {r.bountyChanges.length > 0 && (
            <>
              <h2>Bounty progress</h2>
              {r.bountyChanges.map((b, i) => (
                <p key={i}>
                  {b.name} · {b.before} → {b.after} / {b.target}
                </p>
              ))}
            </>
          )}
        </>
      )}
    </Page>
  );
}
