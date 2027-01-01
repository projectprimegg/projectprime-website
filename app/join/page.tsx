import { origin } from "@/lib/prime";
import { Page } from "@/components/Frame";
import { Invite } from "@/components/Invite";
export const metadata = {
  title: "Lobby invite",
  referrer: "no-referrer",
  robots: { index: false },
};
export default function Join() {
  return (
    <Page
      label="Multiplayer"
      title="Review an invite"
      description="Paste a lobby code or invitation link. You’ll review the lobby in Project Prime before joining or watching."
    >
      <Invite service={origin} />
      <p>
        Run the Windows launcher once to enable lobby links. You can also paste
        your invite in Play → Browse Lobbies → Enter an invite code.
      </p>
    </Page>
  );
}
