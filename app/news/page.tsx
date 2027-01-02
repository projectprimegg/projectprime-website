import { metadataFor } from "@/lib/pages";
export const metadata = metadataFor("/news");
import Link from "next/link";
import { currentRelease } from "@/lib/projectPrimeRelease";
import { Page, Unavailable, Events } from "@/components/Frame";
export default async function News() {
  const r = await currentRelease();
  return (
    <Page label="News" title="Latest updates">
      {r ? (
        <article className="feature">
          <div className="tag">
            {r.date.slice(0, 10)} · Windows launcher r{r.revision}
          </div>
          <h2>Preview {r.sequence}</h2>
          {r.notes && <p>{r.notes}</p>}
          <Link className="small" href="/download">
            Download & setup →
          </Link>
        </article>
      ) : (
        <Unavailable href="/news" />
      )}
      <Events />
    </Page>
  );
}
