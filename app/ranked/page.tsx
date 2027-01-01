import { Page, Numbers, Unavailable } from "@/components/Frame";
import { Hub, SignIn } from "@/components/Hub";
import { account } from "@/lib/session";
import type { Ranked, DuelRow } from "@/lib/career";
export const metadata = { title: "Ranked Duel", robots: { index: false } };
export default async function RankedDuel() {
  const [state, ladder] = await Promise.all([
    account<Ranked>("ranked"),
    account<{ totalRanked: number; entries: DuelRow[]; player: DuelRow }>(
      "leaderboard/ranked",
    ),
  ]);
  const r = state.data,
    l = ladder.data;
  return (
    <Page
      label="Competitive"
      title="Ranked Duel"
      description="Complete five placement matches to earn your rating. Open Ranked in the game to queue, ready up and veto arenas."
    >
      <Hub current="/ranked" />
      {!ladder.status || ladder.status === 401 ? (
        <SignIn />
      ) : (
        <>
          {r ? (
            <>
              <div className="row">
                <h2>{r.seasonId || "Duel"}</h2>
                <span className="tag">
                  {!r.enabled ? "Unavailable" : r.paused ? "Paused" : r.state}
                </span>
              </div>
              <Numbers
                items={{
                  Rating: r.placementsRemaining ? "Unplaced" : r.rating,
                  "Placements left": r.placementsRemaining,
                  Position: l?.player?.rank || "—",
                  Ranked: l?.totalRanked ?? "—",
                }}
              />
              <p>{[r.region, r.map].filter(Boolean).join(" · ")}</p>
            </>
          ) : (
            <Unavailable href="/ranked" />
          )}
          <h2>Duel ladder</h2>
          {!l ? (
            <Unavailable href="/ranked" />
          ) : !l.entries.length ? (
            <p>No placed players yet.</p>
          ) : (
            <div className="table">
              <table>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Hunter</th>
                    <th>Rating</th>
                    <th>Title</th>
                    <th>Matches</th>
                  </tr>
                </thead>
                <tbody>
                  {l.entries.map((e) => (
                    <tr key={e.rank}>
                      <td>#{e.rank}</td>
                      <td>
                        {e.name}
                        {e.isYou ? " (you)" : ""}
                      </td>
                      <td>{e.rating}</td>
                      <td>{e.rankName}</td>
                      <td>{e.rankedMatches}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </Page>
  );
}
