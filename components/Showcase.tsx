"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
const Model = dynamic(() => import("./Model"), {
  ssr: false,
  loading: () => <p role="status">Loading 3D viewer…</p>,
});
const lineup = [
  [
    "Samus",
    "Morph Ball",
    "Missile Launcher",
    "Use the Morph Ball to move through tight routes and leave bombs along the way.",
  ],
  [
    "Kanden",
    "Stinglarva",
    "Volt Driver",
    "Break line of sight in Stinglarva form and pressure opponents with explosive tail segments.",
  ],
  [
    "Trace",
    "Triskelion",
    "Imperialist",
    "Pick a long sightline for the Imperialist. Shift into Triskelion to close in.",
  ],
  [
    "Sylux",
    "Lockjaw",
    "Shock Coil",
    "Link mines in Lockjaw form to control a doorway, then close the distance.",
  ],
  [
    "Noxus",
    "Vhoscythe",
    "Judicator",
    "Take advantage of narrow angles with bouncing Judicator shots.",
  ],
  [
    "Spire",
    "Dialanche",
    "Magmaul",
    "Use walls to approach from unexpected heights in Dialanche form.",
  ],
  [
    "Weavel",
    "Halfturret",
    "Battlehammer",
    "Split into a mobile body and a stationary turret to cover two directions.",
  ],
];
export function Showcase() {
  const params = useSearchParams(),
    hunter = Math.max(
      0,
      lineup.findIndex(
        ([n]) => n.toLowerCase() === params.get("hunter")?.toLowerCase(),
      ),
    ),
    weapon = params.get("view") === "cannon",
    [name, form, affinity, tip] = lineup[hunter];
  const studio = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === studio.current);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  async function expand() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    if (full) {
      setFull(false);
      return;
    }
    try {
      await studio.current!.requestFullscreen();
    } catch {
      setFull(true);
    }
  }
  function select(i: number, cannon: boolean) {
    const url = new URL(location.href);
    url.searchParams.set("hunter", lineup[i][0].toLowerCase());
    if (cannon) url.searchParams.set("view", "cannon");
    else url.searchParams.delete("view");
    url.hash = "showcase";
    history.pushState(null, "", url);
  }
  return (
    <section className="showcase" id="showcase">
      <div className="kicker">Interactive models</div>
      <h2>Hunter roster</h2>
      <div className="pills">
        {lineup.map(([n], i) => (
          <button
            key={n}
            aria-pressed={i === hunter}
            onClick={() => select(i, weapon)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className={full ? "studio expanded" : "studio"} ref={studio}>
        <div className="modelColumn">
          <div className="tabs">
            {["Hunter", "Arm cannon"].map((title, i) => (
              <button
                key={title}
                onClick={() => select(hunter, !!i)}
                aria-pressed={weapon === !!i}
              >
                {title}
              </button>
            ))}
          </div>
          <button className="expand" onClick={expand}>
            {full ? "Exit fullscreen" : "Fullscreen"}
          </button>
          {full && (
            <label className="swapHunter">
              Hunter
              <select
                value={hunter}
                onChange={(e) => select(Number(e.target.value), weapon)}
              >
                {lineup.map(([n], i) => (
                  <option key={n} value={i}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Model key={name + weapon} name={name} weapon={weapon} />
        </div>
        <div className="bio">
          <h3>{name}</h3>
          <p>{tip}</p>
          <dl>
            <dt>Alternate form</dt>
            <dd>{form}</dd>
            <dt>Signature weapon</dt>
            <dd>{affinity}</dd>
          </dl>
          <p className="sub">
            Drag to rotate. Use the controls to zoom or reset the view.
          </p>
        </div>
      </div>
    </section>
  );
}
