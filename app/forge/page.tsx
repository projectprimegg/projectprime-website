import { metadataFor } from "@/lib/pages";
export const metadata = metadataFor("/forge");
import { Page } from "@/components/Frame";
import { Hub, SignIn } from "@/components/Hub";
import { account } from "@/lib/session";
import Forge from "@/components/Forge";
export default async function ForgePage() {
  const { data, status } = await account<{ name: string }>("accounts/me");
  return (
    <Page
      label="Community"
      title="Arena Forge"
      description="Publish editable arenas and prefabs to the same library players browse in the desktop game."
    >
      <Hub current="/forge" />
      {!status || status === 401 ? (
        <SignIn />
      ) : !data ? (
        <p>Unable to reach your account. Try again later.</p>
      ) : (
        <Forge name={data.name} />
      )}
      <details>
        <summary>Which file should I use?</summary>Save a draft in the in-game
        Arena Forge library and select its .arena.json or prefab source here. A
        release shares the editable source under your callsign. Compiled
        .ppearena packages are for playing and hosting. They cannot be published
        as drafts.
      </details>
      <details>
        <summary>How do I play a community release?</summary>In Settings → Game
        files → Arena Forge, open Community. Download the release into Library,
        inspect the arena, then test it in Practice. Earlier downloads remain
        available to their owners after withdrawal.
      </details>
    </Page>
  );
}
