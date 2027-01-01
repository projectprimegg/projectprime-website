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
export const metadata = { title: "Leaderboards" };
type Query = { category?: string; period?: string; page?: string };
export default async function Leaderboards({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const q = await searchParams;
  const category =
    typeof q.category === "string" && Object.hasOwn(categories, q.category)
      ? (q.category as keyof typeof categories)
      : "competitive";
  const period =
    category === "prestige"
      ? "lifetime"
      : typeof q.period === "string" && Object.hasOwn(periods, q.period)
        ? (q.period as keyof typeof periods)
        : "season";
  const page = Math.min(10000, Math.max(1, Math.trunc(Number(q.page) || 1)));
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
      <form className="filters" key={category + period}>
        <label>
          Rank by
          <select name="category" defaultValue={category}>
            {Object.entries(categories).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label>
          Period
          <select name="period" defaultValue={period}>
            {Object.entries(periods).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <button className="small">Apply filters</button>
      </form>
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
            {fmt(board.total)} qualifying Hunters{" "}
            {board.minimumMatches > 0 &&
              " · " + board.minimumMatches + " matches required"}{" "}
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
            <p className="notice">
              No qualifying results here yet. Try a different category or
              period.
            </p>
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
