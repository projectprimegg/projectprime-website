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
        <Hub current="/license" />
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
            <p>
              For password recovery, use your recovery code in Account. Legacy
              map publishing uses a separate sign-in.
            </p>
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
  const owned = catalog.filter((i) => p.ownedItemIds.includes(i.id));
  return (
    <Page label="Hunter License" title={p.name} description={p.rankName}>
      <Hub current="/license" />
      <div className="row">
        <Link href="/leaderboards" className="gold">
          View standings →
        </Link>
        {leave}
      </div>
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
          Level progress · {p.xpIntoLevel} / {p.xpForNextLevel} XP
          <progress value={p.xpIntoLevel} max={p.xpForNextLevel} />
        </label>
      )}
      <h2 id="history">Recent matches</h2>
      {!history ? (
        <Unavailable href="/license" />
      ) : (
        <>
          {history.entries.length ? (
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
                      <td>{m.mode}</td>
                      <td>{m.draw ? "Draw" : m.won ? "Won" : "Lost"}</td>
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
      <h2>Career</h2>
      {career ? (
        <>
          <StatsBlock
            stats={career.stats}
            mastery={[...career.hunters, ...career.weapons]}
          />
          <h2>Bounties</h2>
          {career.bounties.length ? (
            <div className="cards">
              {career.bounties.map((b, i) => (
                <article key={i}>
                  <h3>{b.name}</h3>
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
      <h2>Inventory</h2>
      <Link className="gold" href="/armory">
        Manage equipment →
      </Link>
      <div className="cards">
        {owned.map((item) => (
          <article key={item.id}>
            <span className="tag">
              {item.rarity} · {item.slot}
            </span>
            <h3>{item.name}</h3>
          </article>
        ))}
      </div>
      {!owned.length && <p>No owned items in the current catalog.</p>}
    </Page>
  );
}
