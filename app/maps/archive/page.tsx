import { ArchiveNotice } from "@/components/ArchiveNotice";
import { archiveOnline } from "@/lib/archive";
import { ArchivePreview } from "@/components/maps/ArchivePreview";
import Link from "next/link";
import {
  browseCommunityMaps,
  bytesLabel,
  mapTitle,
  preferredPackage,
  type MapBrowse,
} from "@/lib/communityMaps";

export const metadata = {
  title: "Legacy map library",
  robots: { index: false },
  description: "Legacy .ppmap service status and current Arena Forge options.",
};
export const dynamic = "force-dynamic";

type Search = {
  query?: string;
  sort?: string;
  mode?: string;
  page?: string;
};

function buildHref(search: Search, page: number) {
  const params = new URLSearchParams();
  if (search.query) params.set("query", search.query);
  if (search.mode) params.set("mode", search.mode);
  if (search.sort) params.set("sort", search.sort);
  params.set("page", String(page));
  return "/maps/archive?" + params.toString();
}

export default async function MapsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  if (!archiveOnline) return <ArchiveNotice />;
  const search = await searchParams;
  const page = Math.max(1, Math.min(2000, Number(search.page) || 1));
  let catalog: MapBrowse = { items: [], total: 0 };
  let error = false;
  try {
    catalog = await browseCommunityMaps({
      query: search.query?.trim(),
      sort: search.sort,
      mode: search.mode,
      page,
    });
  } catch {
    error = true;
  }

  return (
    <main className="page-shell maps-library">
      <p className="notice">
        Legacy map service · .ppmap downloads and creator accounts are separate
        from the current game.{" "}
        <Link className="gold" href="/maps#forge">
          Current arena formats →
        </Link>
      </p>
      <section className="page-hero maps-hero">
        <span className="eyebrow">COMMUNITY CONTENT // MAP LIBRARY</span>
        <h1>Legacy map library</h1>
        <p>Browse community creations for older versions of Project Prime.</p>
        <div className="hero-actions">
          <Link href="/maps/upload" className="button">
            Publish a Map
          </Link>
          <Link href="/maps/my" className="button button-ghost">
            My Maps
          </Link>
          <Link href="/maps/account" className="button button-ghost">
            Creator sign-in
          </Link>
        </div>
      </section>

      <form className="maps-search panel" action="/maps/archive" method="get">
        <label htmlFor="map-query">Search maps and creators</label>
        <div className="maps-filters">
          <input
            id="map-query"
            name="query"
            type="search"
            maxLength={120}
            defaultValue={search.query || ""}
            placeholder="Search maps or creators"
          />
          <select
            name="sort"
            aria-label="Sort maps"
            defaultValue={search.sort || "updated"}
          >
            <option value="updated">Recently updated</option>
            <option value="new">Newest</option>
            <option value="name">Name</option>
            <option value="favorites">Most favorited</option>
          </select>
          <button className="button button-small" type="submit">
            Find maps
          </button>
        </div>
      </form>

      <div className="maps-results-heading">
        <h2>Community maps</h2>
        {!error && <span>{catalog.total} published maps</span>}
      </div>

      {error ? (
        <section className="panel maps-message" role="status">
          <h3>Map catalog temporarily unavailable</h3>
          <p>
            We couldn&apos;t reach the Community service. Your installed maps
            and existing multiplayer lobbies are unaffected.
          </p>
          <Link className="text-link" href="/maps/archive">
            Try again →
          </Link>
        </section>
      ) : catalog.items.length === 0 ? (
        <section className="panel maps-message">
          <h3>No maps found</h3>
          <p>
            Try another search, or become the first creator to publish a map.
          </p>
          <Link className="text-link" href="/maps/upload">
            Publish a map →
          </Link>
        </section>
      ) : (
        <div className="maps-grid">
          {catalog.items.map((project) => {
            const pack = preferredPackage(project);
            return (
              <article className="map-listing panel" key={project.mapId}>
                <div className="map-cover">
                  <ArchivePreview hash={pack.hash} title={mapTitle(project)} />
                  <span className="map-cover-tag">COMMUNITY</span>
                </div>
                <div className="map-listing-body">
                  <span className="mini-tag">
                    {pack.supportedModes?.length
                      ? pack.supportedModes.join(" • ")
                      : "CUSTOM ARENA"}
                  </span>
                  <h3>
                    <Link href={"/maps/" + project.mapId}>
                      {mapTitle(project)}
                    </Link>
                  </h3>
                  <p>
                    by {project.author || pack.author || "Community creator"}
                  </p>
                  <div className="map-listing-details">
                    <span>
                      {pack.minPlayers}–{pack.maxPlayers} players
                    </span>
                    <span>{bytesLabel(pack.bytes)}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!error && catalog.total > 24 && (
        <nav className="maps-pagination" aria-label="Map catalog pages">
          {page > 1 ? (
            <Link
              className="button button-ghost"
              href={buildHref(search, page - 1)}
            >
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span>
            Page {page} of {Math.ceil(catalog.total / 24)}
          </span>
          {page * 24 < catalog.total ? (
            <Link
              className="button button-ghost"
              href={buildHref(search, page + 1)}
            >
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </main>
  );
}
