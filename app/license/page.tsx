import { outcome, readable, duration } from "@/lib/results";
import { Gear, loadout, tint } from "@/components/Equipment";
import { Masteries, Performance } from "@/components/Career";
import { Hub } from "@/components/Hub";
import { Page, Numbers, StatsBlock, Unavailable } from "@/components/Frame";
import { account } from "@/lib/session";
import { type Career, type Progression, type History, date } from "@/lib/prime";
import { signIn, signOut } from "./actions";
import Link from "next/link";
export const metadata = { title: "Hunter License", robots: { index: false } };
const errors = {
  offline: "Sign-in is unavailable. Try again in a moment.",
  invalid: "Check your private username and password.",
  busy: "Too many attempts. Wait before signing in again.",
  local:
    "Signed out on this device. The game service could not confirm session revocation.",
};
export default async function License({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; page?: string; next?: string }>;
}) {
  const { error, page, next } = await searchParams;
  const response = await account<Progression>("progression");
  const message =
    error && Object.hasOwn(errors, error)
      ? errors[error as keyof typeof errors]
      : response.status === 401
        ? "Your session has expired. Sign in again."
        : "";
  if (!response.status || [401, 403].includes(response.status))
    return (
      <Page
        label="Player account"
        title="Hunter License"
        description="Sign in with your Project Prime game account to view your career, inventory and match history."
      >
        <div className="events">
          <form action={signIn} className="login">
            <input
              type="hidden"
              name="next"
              value={typeof next === "string" ? next : ""}
            />
            {message && <p role="alert">{message}</p>}
            <label>
              Private username
              <input
                required
                autoComplete="username"
                name="username"
                maxLength={24}
                minLength={3}
                pattern="[A-Za-z0-9_]+"
                autoCapitalize="none"
              />
            </label>
            <label>
              Password
              <input
                required
                type="password"
                name="password"
                autoComplete="current-password"
                maxLength={128}
              />
            </label>
            <button className="small">Sign in →</button>
          </form>
          <article>
            <h3>Playing as a guest?</h3>
            <p>
              Open Account in the game or Windows launcher and choose Register
              this license to keep your progress.
            </p>
            <p>For password recovery, use your recovery code in Account.</p>
          </article>
        </div>
      </Page>
    );
  const leave = (
    <form action={signOut}>
      <button className="outline">Sign out</button>
    </form>
  );
  if (!response.data?.profile)
    return (
      <Page title="Hunter License" label="Player account">
        <Unavailable href="/license" />
        {leave}
      </Page>
    );
  const n = Math.min(11, Math.max(1, Math.trunc(Number(page) || 1)));
  const [{ data: career }, { data: history }] = await Promise.all([
    account<Career>("progression/legacy"),
    account<History>("progression/history?limit=10&offset=" + (n - 1) * 10),
  ]);
  const { profile: p, catalog } = response.data;
  const worn = loadout(p).flatMap((id) => catalog.filter((c) => c.id === id));
  const receipts = response.data.recentRewards || [];
  return (
    <main className="wrap page dashboard">
      <section
        className="identity"
        style={{
          borderColor: tint(worn[1]),
          backgroundImage:
            "linear-gradient(90deg,#081019fa 8%,#0b111c99 80%),linear-gradient(" +
            tint(worn[0]) +
            "40," +
            tint(worn[0]) +
            "18),url(/art/horizon.webp)",
        }}
      >
        <div className="row">
          <div className="kicker">Hunter License</div>
          {leave}
        </div>
        <h1>{p.name}</h1>
        <strong className="gold">{p.rankName}</strong>
        <Numbers
          items={{
            Level: p.level,
            Prestige: p.prestige,
            "Lifetime XP": p.lifetimeXp,
            Salvage: p.salvage,
          }}
        />
        {p.xpForNextLevel > 0 && (
          <label>
            Level {p.level + 1} · {p.xpForNextLevel - p.xpIntoLevel} XP to go
            <progress value={p.xpIntoLevel} max={p.xpForNextLevel} />
          </label>
        )}
      </section>
      <Hub current="/license" />
      <div className="row">
        <h3>Equipped</h3>
        <Link className="gold" href="/armory">
          Edit loadout →
        </Link>
      </div>
      <Gear items={worn} />
      <h2 id="history">Recent matches</h2>
      {!history ? (
        <Unavailable href="/license" />
      ) : (
        <>
          {history.entries.length ? (
            <>
              <Performance entries={history.entries} />
              <div className="table">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Arena</th>
                      <th>Mode</th>
                      <th>Result</th>
                      <th>K / D</th>
                      <th>XP</th>
                      <th>Salvage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.entries.map((m, i) => (
                      <tr key={i}>
                        <td>{date(m.completedAt)}</td>
                        <td>
                          {m.matchId ? (
                            <Link
                              className="gold"
                              prefetch={false}
                              href={
                                "/license/matches/" +
                                encodeURIComponent(m.matchId) +
                                "?page=" +
                                n
                              }
                            >
                              {m.map || "View match"} ↗
                            </Link>
                          ) : (
                            m.map
                          )}
                        </td>
                        <td>
                          {readable(m.mode)}{" "}
                          {m.duration > 0 && (
                            <small> · {duration(m.duration)}</small>
                          )}
                        </td>
                        <td>
                          {outcome(
                            m,
                            receipts.find((r) => r.matchId === m.matchId),
                          )}
                          {m.eligible === false && <small> · No rewards</small>}
                          {m.ranked && (
                            <small>
                              {" "}
                              · {m.ratingChange > 0 ? "+" : ""}
                              {m.ratingChange} rating
                            </small>
                          )}
                        </td>
                        <td>
                          {m.kills} / {m.deaths}
                        </td>
                        <td>{m.xp}</td>
                        <td>{m.salvage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p>No matches on this page yet.</p>
          )}
          <div className="links">
            {n > 1 && (
              <Link href={"/license?page=" + (n - 1) + "#history"}>
                ← Previous
              </Link>
            )}
            {n * 10 < history.total && (
              <Link href={"/license?page=" + (n + 1) + "#history"}>Next →</Link>
            )}
          </div>
        </>
      )}
      <h2 id="career">Career</h2>
      {career ? (
        <>
          <StatsBlock stats={career.stats} />
          <Masteries
            rewards={catalog.filter((c) => !p.ownedItemIds.includes(c.id))}
            hunters={career.hunters}
            weapons={career.weapons}
          />
          <h2>Bounties</h2>
          {career.bounties.length ? (
            <div className="cards">
              {career.bounties.map((b, i) => (
                <article key={i}>
                  <h3>{b.name}</h3>
                  <p>{b.description}</p>
                  <small>
                    {b.rewardXp} XP · {b.rewardSalvage} Salvage
                  </small>
                  <br />
                  {b.completed ? "Complete" : b.progress + " / " + b.target}
                </article>
              ))}
            </div>
          ) : (
            <p>No active bounties.</p>
          )}
          <h2>Achievements</h2>
          <p>
            {career.achievements
              .filter((a) => a.unlocked)
              .map((a) => a.name)
              .join(" · ") || "None unlocked yet."}
          </p>
        </>
      ) : (
        <Unavailable href="/license" />
      )}
    </main>
  );
}
