import { account } from "@/lib/session";
import { Page, Unavailable } from "@/components/Frame";
import { Hub, SignIn } from "@/components/Hub";
import { Armory } from "@/components/Armory";
import type { ArmoryData, Purchase } from "@/lib/career";
import { date, fmt } from "@/lib/prime";
export const metadata = { title: "Armory", robots: { index: false } };
export default async function Store() {
  const [profile, history] = await Promise.all([
    account<ArmoryData>("progression"),
    account<Purchase[]>("store/history"),
  ]);
  const p = profile.data?.profile;
  return (
    <Page
      label="Equipment"
      title="Armory"
      description="Spend Salvage and choose what to wear in your next match."
    >
      <Hub current="/armory" />
      {!profile.status || profile.status === 401 ? (
        <SignIn />
      ) : !profile.data || !p ? (
        <Unavailable href="/armory" />
      ) : (
        <>
          <Armory
            catalog={profile.data.catalog}
            equipped={[
              p.equippedBanner,
              p.equippedBorder,
              p.equippedArmor,
              p.equippedWeapon,
              p.equippedEmblem,
              p.equippedElimination,
            ].filter(Boolean)}
            owned={p.ownedItemIds}
            balance={p.salvage}
          />
          <h2>Store activity</h2>
          {!history.data ? (
            <Unavailable href="/armory" />
          ) : !history.data.length ? (
            <p>No store activity.</p>
          ) : (
            <div className="table">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Action</th>
                    <th>Item</th>
                    <th>Salvage</th>
                  </tr>
                </thead>
                <tbody>
                  {history.data.map((h) => (
                    <tr key={h.sequence}>
                      <td>{date(h.occurredAt)}</td>
                      <td>{h.kind}</td>
                      <td>
                        {profile.data?.catalog.find((c) => c.id === h.itemId)
                          ?.name || h.itemId}
                      </td>
                      <td>{fmt(h.salvageDelta)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </Page>
  );
}
