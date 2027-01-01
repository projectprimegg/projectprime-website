import type { Cosmetic, ArmoryData } from "@/lib/career";
import type { CSSProperties } from "react";
export function loadout(profile: ArmoryData["profile"]) {
  return [
    profile.equippedBanner,
    profile.equippedBorder,
    profile.equippedEmblem,
    profile.equippedWeapon,
    profile.equippedArmor,
    profile.equippedElimination,
  ].filter(Boolean);
}
export const tint = (item?: Cosmetic) =>
  item && /^#[0-9a-f]{6}$/i.test(item.accent) ? item.accent : "#f2cc62";
export function Preview({ item }: { item: Cosmetic }) {
  const slot = item.slot.toLowerCase();
  return (
    <div
      aria-hidden="true"
      className={"cosmetic " + slot}
      style={{ "--tone": tint(item) } as CSSProperties}
    >
      <svg
        viewBox="0 0 160 72"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        {slot === "banner" ? (
          <>
            <circle cx="98" cy="31" r="16" fill="currentColor" />
            <path
              fill="#0e151c"
              d="M1 62L44 31L69 45L90 38L115 53L143 33L159 52V72H1Z"
            />
          </>
        ) : slot === "border" ? (
          <>
            <path d="M51 27V10H69M91 10H109V27M109 45V62H91M69 62H51V45" />
            <path opacity=".7" d="M43 28L62 6H98L117 28V44L98 66H62L43 44Z" />
            <path d="M64 26H96L80 47Z" />
          </>
        ) : slot === "weapon" ? (
          <>
            <path strokeWidth="4" d="M7 55L103 31M36 57L93 39" />
            <path
              fill="currentColor"
              d="M108 9L111 26L149 19L116 34L123 50L104 40L85 61L96 38L65 41L91 29Z"
            />
          </>
        ) : slot === "armor" ? (
          <>
            <circle
              cx="80"
              cy="36"
              r="20"
              fill="currentColor"
              fillOpacity=".35"
            />
            <ellipse
              cx="80"
              cy="36"
              rx="47"
              ry="13"
              transform="rotate(-22 80 36)"
            />
            <path d="M60 36H100M80 16Q60 35 80 56Q100 35 80 16" />
          </>
        ) : slot === "elimination" ? (
          <>
            {Array.from({ length: 16 }, (_, i) => (
              <path
                key={i}
                d={i % 2 ? "M80 21V10" : "M80 27V2"}
                transform={"rotate(" + i * 22.5 + " 80 36)"}
              />
            ))}
          </>
        ) : (
          <>
            <path
              fill="currentColor"
              fillOpacity=".28"
              d="M80 6L109 18L100 47L80 64L60 47L51 18Z"
            />
            <path d="M63 23H97L80 48Z" fill="currentColor" />
          </>
        )}
      </svg>
    </div>
  );
}
export function Gear({
  items,
  onChoose,
}: {
  items: Cosmetic[];
  onChoose?: (slot: string) => void;
}) {
  return (
    <div className="gear">
      {items.map((item) => {
        const face = (
          <>
            <Preview item={item} />
            <span>
              <small>{item.slot}</small>
              <b>{item.name}</b>
            </span>
          </>
        );
        return onChoose ? (
          <button
            type="button"
            key={item.id}
            onClick={() => onChoose(item.slot)}
          >
            {face}
          </button>
        ) : (
          <div key={item.id}>{face}</div>
        );
      })}
    </div>
  );
}
