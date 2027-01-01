"use client";
import { Gear, Preview } from "./Equipment";
import { useRef, useState } from "react";
import { Command } from "./Command";
import type { Cosmetic } from "@/lib/career";
export function Armory({
  catalog,
  equipped,
  owned,
  balance,
}: {
  catalog: Cosmetic[];
  equipped: string[];
  owned: string[];
  balance: number;
}) {
  const [tab, set] = useState("Catalog"),
    [query, search] = useState(""),
    [slot, select] = useState("");
  const filters = useRef<HTMLDivElement>(null);
  const items = catalog.filter(
    (c) =>
      (!slot || slot === c.slot) &&
      [c.name, c.collection, c.rarity, c.description]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()) &&
      (tab === "Catalog" ||
        (tab === "Affordable"
          ? !owned.includes(c.id) &&
            !c.requiredPrestige &&
            !c.unlockRequirement &&
            c.price <= balance
          : (tab === "Equipped" ? equipped : owned).includes(c.id))),
  );
  return (
    <section>
      <div className="row">
        <h3>Equipped loadout</h3>
        <strong className="gold">
          {balance.toLocaleString("en-US")} Salvage
        </strong>
      </div>
      <Gear
        items={equipped.flatMap((id) => catalog.filter((c) => c.id === id))}
        onChoose={(s) => {
          select(s);
          set("Catalog");
          search("");
          filters.current?.scrollIntoView({ block: "start" });
        }}
      />
      <div className="pills" ref={filters}>
        {["Catalog", "Owned", "Affordable", "Equipped"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="filters">
        <label>
          Find a cosmetic
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Item, collection or rarity"
          />
        </label>
        <label>
          Equipment slot
          <select value={slot} onChange={(e) => select(e.target.value)}>
            <option value="">All slots</option>
            {Array.from(new Set(catalog.map((c) => c.slot))).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <small>Color and slot previews · Final effects appear in game.</small>
      <p role="status">
        {items.length
          ? items.length + (items.length === 1 ? " item" : " items")
          : "No matching equipment."}
      </p>
      <div className="cards">
        {items.map((c) => {
          const worn = equipped.includes(c.id),
            have = owned.includes(c.id),
            accent = /^#[0-9a-f]{6}$/i.test(c.accent) ? c.accent : "#f2cc62";
          const lock =
            c.unlockRequirement ||
            (c.requiredPrestige > 0
              ? "Prestige " + c.requiredPrestige + " required"
              : c.price > balance
                ? "Need " + (c.price - balance) + " more Salvage"
                : "");
          return (
            <article
              key={c.id}
              className="item"
              style={{ borderTopColor: accent }}
            >
              <Preview item={c} />
              <div className="swatch" style={{ color: accent }}>
                {c.slot.toUpperCase()}
              </div>
              <span className="tag">
                {c.rarity} {c.collection}
              </span>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
              {worn ? (
                <strong className="gold">Equipped</strong>
              ) : have ? (
                <Command
                  label="Equip"
                  detail={
                    "Replace your current " + c.slot + " with " + c.name + "?"
                  }
                  payload={{ op: "equip", itemId: c.id }}
                />
              ) : (
                <>
                  <p>
                    {c.discountPercent > 0 && <s>{c.basePrice}</s>} {c.price}{" "}
                    Salvage
                  </p>
                  {lock ? (
                    <span>{lock}</span>
                  ) : (
                    <Command
                      label="Purchase"
                      detail={
                        "Spend " +
                        c.price +
                        " Salvage on " +
                        c.name +
                        "? Remaining balance " +
                        (balance - c.price) +
                        "."
                      }
                      payload={{
                        op: "purchase",
                        itemId: c.id,
                        expectedPrice: c.price,
                      }}
                    />
                  )}
                </>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
