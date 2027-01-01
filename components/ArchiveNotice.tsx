import Link from "next/link";
import { Page } from "./Frame";
export function ArchiveNotice() {
  return (
    <Page
      title="Legacy map library"
      label="Archive maintenance"
      description="The older .ppmap service is offline. Downloads, creator accounts and legacy publishing are paused."
    >
      <div className="block">
        <h2>Build and share in Arena Forge</h2>
        <p>
          Open an editable arena or prefab from the current game. Forge uses
          your Hunter License. Legacy .ppmap files can’t be imported as Forge
          drafts.
        </p>
        <div className="actions">
          <Link className="btn" href="/forge">
            Open Forge →
          </Link>
          <Link className="gold" href="/maps#forge">
            Supported formats →
          </Link>
        </div>
      </div>
    </Page>
  );
}
