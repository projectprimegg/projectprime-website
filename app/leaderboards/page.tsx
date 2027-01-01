import { metadataFor } from "@/lib/pages";
export const metadata = metadataFor("/leaderboards");
import { BoardFilters } from "@/components/BoardFilters";
import { Events } from "@/components/Frame";
import { Hub } from "@/components/Hub";
import { Suspense } from "react";
import Link from "next/link";
import { Page, Unavailable } from "@/components/Frame";
import {
  categories,
  periods,
  fmt,
  read,
  validId,
  type Board,
} from "@/lib/prime";
type Query = { category?: string; period?: string; page?: string };
export default async function Leaderboards({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const q = await searchParams;
  let category: keyof typeof categories =
    typeof q.category === "string" && Object.hasOwn(categories, q.category)
      ? (q.category as keyof typeof categories)
      : "competitive";
  let period: keyof typeof periods =
    category === "prestige"
      ? "lifetime"
      : typeof q.period === "string" && Object.hasOwn(periods, q.period)
        ? (q.period as keyof typeof periods)
        : "season";
  const page = Math.min(10000, Math.max(1, Math.trunc(Number(q.page) || 1)));
  // Prefer ranked results on first visit. Never override explicit filters or service errors.
  if (!q.category && !q.period && page === 1) {
    const top = await read<Board>(
      "/v1/public/leaderboards?category=competitive&period=season&offset=0&limit=1",
      60,
    );
    if (top?.total === 0) {
      const activity = await read<Board>(
        "/v1/public/leaderboards?category=wins&period=lifetime&offset=0&limit=1",
        60,
      );
      if (activity?.total) {
        category = "wins";
        period = "lifetime";
      }
    }
  }
  return (
    <Page
      label="Compete"
      title="Leaderboards"
      description="Standings from verified matches. Select a Hunter to see their public record."
    >
      <Hub current="/leaderboards" />
      <div className="links">
        <Link href="/community#clans">Clans & tournaments →</Link>
        <Link href="/license">My Hunter License →</Link>
      </div>
      <BoardFilters
        key={category + period}
        category={category}
        period={period}
        categories={categories}
        periods={periods}
      />
      <Suspense
        key={category + period + page}
        fallback={<p role="status">Loading standings…</p>}
      >
        <Results category={category} period={period} page={page} />
      </Suspense>
    </Page>
  );
}
async function Results({
  category,
  period,
  page,
}: {
  category: keyof typeof categories;
  period: keyof typeof periods;
  page: number;
}) {
  const url = (n: number) =>
    "/leaderboards?" +
    new URLSearchParams({ category, period, page: String(n) });
  const board = await read<Board>(
    "/v1/public/leaderboards?" +
      new URLSearchParams({
        category,
        period,
        offset: String(25 * (page - 1)),
        limit: "25",
      }),
  );
  return (
    <>
      {" "}
      {!Array.isArray(board?.entries) || !board ? (
        <Unavailable href={url(page)} />
      ) : (
        <>
          <p className="sub">
            {categories[category]} · {periods[period]} · {fmt(board.total)}{" "}
            qualifying {board.total === 1 ? "Hunter" : "Hunters"}{" "}
            {board.minimumMatches > 0 &&
              " · " +
                board.minimumMatches +
                (board.minimumMatches === 1
                  ? " match required"
                  : " matches required")}{" "}
            {board.minimumShots > 0 &&
              " · " + board.minimumShots + " attacks required"}
          </p>
          {board.entries.length ? (
            <div className="table">
              <table>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Hunter</th>
                    <th>{categories[category]}</th>
                    <th>Matches</th>
                    <th>Stars</th>
                  </tr>
                </thead>
                <tbody>
                  {board.entries.map((e) => (
                    <tr key={e.rank}>
                      <td>#{e.rank}</td>
                      <td>
                        {validId(e.userId) ? (
                          <Link
                            className="gold"
                            href={"/hunters/" + e.userId}
                            prefetch={false}
                          >
                            {e.clanTag && "[" + e.clanTag + "] "}
                            {e.name}
                          </Link>
                        ) : (
                          e.name || "Private Hunter"
                        )}
                      </td>
                      <td>
                        {fmt(e.value)}
                        {["accuracy", "win-rate"].includes(category) && "%"}
                      </td>
                      <td>{fmt(e.matches)}</td>
                      <td>{e.stars}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <section>
              <div className="notice">
                <h3>
                  {board.total
                    ? "No more entries"
                    : "No qualifying results yet"}
                </h3>
                <p>
                  {board.total
                    ? "Return to the first page."
                    : "Complete verified matches and enable leaderboard participation in your Hunter License. Try another period to see earlier results."}
                </p>
                <div className="links">
                  {page > 1 && <Link href={url(1)}>First page →</Link>}
                  <Link href="/community">Find players →</Link>
                  <Link href="/join">Join a lobby →</Link>
                </div>
              </div>
              <Events />
            </section>
          )}
          <div className="links">
            {page > 1 && <Link href={url(page - 1)}>← Previous</Link>}
            {page * 25 < board.total && (
              <Link href={url(page + 1)}>Next →</Link>
            )}
          </div>
        </>
      )}
    </>
  );
}
