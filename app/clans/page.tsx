import Link from "next/link";
import { Hub, SignIn } from "@/components/Hub";
import { Command } from "@/components/Command";
import { Page, Unavailable } from "@/components/Frame";
import { account } from "@/lib/session";
import type { Home, PlayerClan } from "@/lib/career";
export const metadata = { title: "Clans", robots: { index: false } };
export default async function Clans({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; page?: string }>;
}) {
  const { query = "", page } = await searchParams,
    term = String(query).trim().slice(0, 32),
    n = Math.min(500, Math.max(1, Math.trunc(Number(page) || 1)));
  const [home, directory] = await Promise.all([
    account<Home>("clans/me"),
    account<{ clans: PlayerClan[]; total: number }>(
      "clans?" +
        new URLSearchParams({
          query: term,
          limit: "20",
          offset: String((n - 1) * 20),
        }),
    ),
  ]);
  const c = home.data?.clan,
    command = (
      target: string,
      action: string,
      label: string,
      detail: string,
      person?: string,
    ) => (
      <Command
        label={label}
        detail={detail}
        payload={{
          op: "clan",
          target,
          action,
          ...(person ? { targetUserId: person } : {}),
        }}
      />
    );
  const href = (page: number) =>
    "/clans?" + new URLSearchParams({ query: term, page: String(page) });
  return (
    <Page label="Compete" title="Clans">
      <Hub current="/clans" />
      <Link href="/community#clans" className="gold">
        Public standings →
      </Link>
      {!home.status || home.status === 401 ? (
        <SignIn />
      ) : !home.data ? (
        <Unavailable href="/clans" />
      ) : (
        <>
          {c ? (
            <section className="block">
              <div className="kicker">Your clan · {c.yourRole}</div>
              <h2>
                [{c.tag}] {c.name}
              </h2>
              <div className="cards">
                {c.members.map((m) => (
                  <article key={m.userId}>
                    <span className="tag">{m.role}</span>
                    <h3>{m.name}</h3>
                    {m.contribution} XP
                  </article>
                ))}
              </div>
              {c.requests.map((r) => (
                <div className="row" key={r.userId}>
                  <strong>{r.name}</strong>
                  <div className="actions">
                    {command(
                      c.id,
                      "approve",
                      "Approve",
                      "Accept " + r.name + "?",
                      r.userId,
                    )}
                    {command(
                      c.id,
                      "reject",
                      "Decline",
                      "Decline " + r.name + "?",
                      r.userId,
                    )}
                  </div>
                </div>
              ))}
              {c.yourRole !== "leader" &&
                command(c.id, "leave", "Leave clan", "Leave " + c.name + "?")}
            </section>
          ) : (
            <>
              <details>
                <summary>Create a clan</summary>
                <Command
                  label="Create clan"
                  detail="Create this clan and become its leader?"
                  payload={{ op: "createClan" }}
                >
                  <label>
                    Name
                    <input required minLength={3} maxLength={32} name="name" />
                  </label>
                  <label>
                    Clan tag
                    <input
                      required
                      name="tag"
                      pattern="[A-Za-z0-9]{2,5}"
                      placeholder="2–5 letters or numbers"
                    />
                  </label>
                </Command>
              </details>
              {home.data.invitations.map((i) => (
                <div key={i.clanId} className="actions">
                  {i.name}
                  {command(
                    i.clanId,
                    "accept-invite",
                    "Accept",
                    "Join " + i.name + "?",
                  )}
                  {command(
                    i.clanId,
                    "decline-invite",
                    "Decline",
                    "Decline " + i.name + "?",
                  )}
                </div>
              ))}
            </>
          )}
          <form className="filters">
            <label>
              Find a clan
              <input
                type="search"
                name="query"
                defaultValue={term}
                maxLength={32}
              />
            </label>
            <button className="small">Search</button>
          </form>
          {!directory.data ? (
            <Unavailable href="/clans" />
          ) : (
            <>
              <div className="cards">
                {directory.data.clans.map((clan) => (
                  <article key={clan.id}>
                    <span className="tag">
                      {clan.members.length}{" "}
                      {clan.members.length === 1 ? "member" : "members"} ·{" "}
                      {clan.joinPolicy}
                    </span>
                    <h3>
                      <Link href={"/clans/" + clan.id}>
                        [{clan.tag}] {clan.name} ↗
                      </Link>
                    </h3>
                    {!c &&
                      (clan.requestPending
                        ? command(
                            clan.id,
                            "cancel-request",
                            "Cancel request",
                            "Cancel your request to " + clan.name + "?",
                          )
                        : clan.joinPolicy === "open"
                          ? command(
                              clan.id,
                              "join",
                              "Join clan",
                              "Join " + clan.name + "?",
                            )
                          : clan.joinPolicy === "request"
                            ? command(
                                clan.id,
                                "request",
                                "Request membership",
                                "Send a request to " + clan.name + "?",
                              )
                            : null)}
                  </article>
                ))}
              </div>
              {!directory.data.clans.length && <p>No matching clans.</p>}
              <div className="links">
                {n > 1 && <Link href={href(n - 1)}>← Previous</Link>}
                {directory.data.total > 20 * n && (
                  <Link href={href(n + 1)}>Next →</Link>
                )}
              </div>
            </>
          )}
        </>
      )}
    </Page>
  );
}
