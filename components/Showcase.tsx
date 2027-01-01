"use client";
import { useState } from "react";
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
  const [hunter, choose] = useState(0),
    [weapon, change] = useState(false),
    [name, form, affinity, tip] = lineup[hunter];
  return (
    <section className="showcase" id="showcase">
      <div className="kicker">Interactive models</div>
      <h2>Hunter roster</h2>
      <div className="pills">
        {lineup.map(([n], i) => (
          <button key={n} aria-pressed={i === hunter} onClick={() => choose(i)}>
            {n}
          </button>
        ))}
      </div>
      <div className="studio">
        <Model key={name + weapon} name={name} weapon={weapon} />
        <div className="bio">
          <div className="tabs">
            {["Hunter", "Arm cannon"].map((title, i) => (
              <button
                key={title}
                onClick={() => change(!!i)}
                aria-pressed={weapon === !!i}
              >
                {title}
              </button>
            ))}
          </div>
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
