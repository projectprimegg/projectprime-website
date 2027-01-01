import { metadataFor } from "@/lib/pages";
export const metadata = metadataFor("/tournaments");
import { Hub, SignIn } from "@/components/Hub";
import { Page, Unavailable } from "@/components/Frame";
import { Command } from "@/components/Command";
import { account } from "@/lib/session";
import { read } from "@/lib/prime";
import type { Home, Championship } from "@/lib/career";
export default async function Tournaments() {
  const [user, home, list] = await Promise.all([
    account<{ userId: string }>("accounts/me"),
    account<Home>("clans/me"),
    read<{ tournaments: Championship[] }>("/v1/public/tournaments"),
  ]);
  const clan = home.data?.clan,
    leader = clan?.yourRole === "leader";
  return (
    <Page
      label="Compete"
      title="Tournaments"
      description="Follow championship brackets and register a clan squad. Match results come from the game server."
    >
      <Hub current="/tournaments" />
      {!user.status || user.status === 401 ? (
        <SignIn />
      ) : !home.data ? (
        <Unavailable href="/tournaments" />
      ) : leader ? (
        <details>
          <summary>Organize a championship</summary>
          <Command
            label="Create championship"
            detail="This opens registration for other clans."
            payload={{ op: "createTournament" }}
          >
            <label>
              Championship name
              <input name="name" required minLength={3} maxLength={32} />
            </label>
            <label>
              Clan slots
              <select name="capacity" defaultValue="4">
                {[2, 4, 8, 16].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </Command>
        </details>
      ) : (
        <p>Clan leaders register squads and organize championships.</p>
      )}
      {!list ? (
        <Unavailable href="/tournaments" />
      ) : !list.tournaments.length ? (
        <p className="notice">No championships have been listed yet.</p>
      ) : (
        list.tournaments.map((t) => {
          const labels = new Map(t.entrants.map((e) => [e.clanId, e.name])),
            joined = clan && labels.has(clan.id),
            owner = t.ownerUserId === user.data?.userId,
            open = t.status === "registration",
            count = t.entrants[0]?.roster.length;
          const command = (action: string, label: string, detail: string) => (
            <Command
              payload={{ op: "tournament", target: t.id, action }}
              label={label}
              detail={detail}
            />
          );
          return (
            <section key={t.id} className="block">
              <div className="kicker">
                {t.status} · {t.entrants.length} / {t.capacity} clans
              </div>
              <h2>{t.name}</h2>
              {t.winnerClanId && (
                <p className="gold">Champion · {labels.get(t.winnerClanId)}</p>
              )}
              <div className="pills">
                {t.entrants.map((e) => (
                  <span className="chip" key={e.clanId}>
                    [{e.tag}] {e.name} · {e.roster.length}
                  </span>
                ))}
              </div>
              {!!t.rounds.length && (
                <div className="bracket">
                  {Array.from(new Set(t.rounds.map((round) => round.round)))
                    .sort((a, b) => a - b)
                    .map((n) => (
                      <div key={n}>
                        <div className="tag">Round {n}</div>
                        {t.rounds
                          .filter((r) => r.round === n)
                          .map((r) => (
                            <article key={r.id}>
                              {[r.clanA, r.clanB].map((id, slot) => (
                                <div
                                  key={slot}
                                  className={
                                    id && r.winnerClanId === id ? "gold" : ""
                                  }
                                >
                                  {labels.get(id) || "TBD"}{" "}
                                  {id && r.winnerClanId === id ? "✓" : ""}
                                </div>
                              ))}
                              <small>{r.status}</small>
                            </article>
                          ))}
                      </div>
                    ))}
                </div>
              )}
              {open &&
                leader &&
                clan &&
                !joined &&
                t.entrants.length < t.capacity && (
                  <details>
                    <summary>
                      Register {clan.name} · select {count || "1–4"} players
                    </summary>
                    <Command
                      label="Register squad"
                      squadSize={count}
                      detail={"Join " + t.name + " with this roster?"}
                      payload={{
                        op: "tournament",
                        action: "join",
                        target: t.id,
                      }}
                    >
                      {clan.members.map((m) => (
                        <label className="check" key={m.userId}>
                          <input
                            type="checkbox"
                            name="roster"
                            value={m.userId}
                            data-label={m.name}
                          />
                          {m.name}
                        </label>
                      ))}
                    </Command>
                  </details>
                )}
              <div className="actions">
                {open &&
                  leader &&
                  joined &&
                  command(
                    "leave",
                    "Withdraw squad",
                    "Remove your clan from " + t.name + "?",
                  )}
                {open &&
                  owner &&
                  t.entrants.length === t.capacity &&
                  command(
                    "start",
                    "Start championship",
                    "Lock all registered squads and generate the bracket?",
                  )}
                {owner &&
                  (open || t.status === "running") &&
                  command(
                    "cancel",
                    "Cancel championship",
                    "Cancel " + t.name + " for every entrant?",
                  )}
              </div>
            </section>
          );
        })
      )}
    </Page>
  );
}
