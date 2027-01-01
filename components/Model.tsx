"use client";
import * as THREE from "three";
import { useEffect, useRef, useState } from "react";
function mesh(bytes: ArrayBuffer) {
  const view = new DataView(bytes),
    n = view.getUint32(4, true),
    indices = view.getUint32(8, true);
  if (
    view.getUint32(0, false) !== 0x50504d31 ||
    bytes.byteLength !== 12 + 10 * n + indices * 2
  )
    throw Error("Mesh data unavailable");
  const g = new THREE.BufferGeometry(),
    p = new Int16Array(bytes, 12, 3 * n),
    color = new Uint8Array(bytes, 12 + 6 * n, n * 4),
    rgb = new Float32Array(n * 3);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++)
      rgb[i * 3 + k] = Math.pow(color[i * 4 + k] / 255, 2.2);
  g.setAttribute(
    "position",
    new THREE.BufferAttribute(
      Float32Array.from(p, (x) => x / 32767),
      3,
    ),
  );
  g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
  g.setIndex(
    new THREE.BufferAttribute(new Uint16Array(bytes, 12 + 10 * n, indices), 1),
  );
  g.computeVertexNormals();
  return g;
}
export default function Model({
  name,
  weapon,
}: {
  name: string;
  weapon: boolean;
}) {
  const root = useRef<HTMLDivElement>(null),
    controls = useRef<(key: string) => void>(() => {}),
    [status, set] = useState("Loading model…");
  useEffect(() => {
    const el = root.current!,
      controller = new AbortController(),
      scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(35, 1, 0.05, 20);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      set("3D view requires WebGL 2.");
      return;
    }
    const canvas = renderer.domElement;
    el.append(canvas);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: weapon ? 0.24 : 0.14,
      roughness: weapon ? 0.51 : 0.65,
      side: THREE.DoubleSide,
    });
    const object = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    scene.add(
      object,
      new THREE.HemisphereLight(0xfff8ee, 0xbacde0, weapon ? 2.35 : 1.68),
    );
    for (const [x, y, z, c, power] of [
      [3, 5, 4, 0xffebc3, 2.2],
      [-3, 2, -3, 0x9bdcff, 4.4],
      [-3, 0, 3, 0xe2eaff, 1.55],
    ]) {
      const light = new THREE.DirectionalLight(c, power);
      light.position.set(x, y, z);
      scene.add(light);
    }
    let angle = weapon ? -1.2 : -0.3,
      tilt = weapon ? 0.26 : 0.03,
      zoom = 1,
      drag: number[] | undefined;
    function render() {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.position.z = 3.65 / Math.min(1, w / h) / zoom;
      camera.updateProjectionMatrix();
      object.rotation.set(tilt, angle, 0, "XYZ");
      renderer.render(scene, camera);
    }
    const size = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight, false);
      render();
    });
    size.observe(el);
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY];
    };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      angle += (e.clientX - drag[0]) * 0.011;
      tilt = Math.max(
        -1.5,
        Math.min(1.5, tilt + (e.clientY - drag[1]) * 0.009),
      );
      drag = [e.clientX, e.clientY];
      render();
    };
    canvas.onlostpointercapture = () => {
      drag = undefined;
    };
    controls.current = (key) => {
      if (key === "Reset") {
        angle = weapon ? -1.2 : -0.3;
        tilt = weapon ? 0.26 : 0.03;
        zoom = 1;
      } else if (key === "Left" || key === "Right")
        angle += key === "Left" ? -0.42 : 0.42;
      else
        zoom = Math.min(
          2.3,
          Math.max(0.7, zoom + (key === "Zoom in" ? 0.2 : -0.2)),
        );
      render();
    };
    fetch(
      "/models/" + name.toLowerCase() + (weapon ? "-cannon" : "") + ".bin",
      { signal: controller.signal },
    )
      .then((r) => r.arrayBuffer())
      .then((bytes) => {
        if (controller.signal.aborted) return;
        object.geometry.dispose();
        object.geometry = mesh(bytes);
        render();
        set("");
      })
      .catch(() => {
        if (!controller.signal.aborted)
          set("Model unavailable. Reload to retry.");
      });
    return () => {
      controller.abort();
      size.disconnect();
      object.geometry.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [name, weapon]);
  return (
    <div className="model">
      <div
        className="surface"
        role="img"
        aria-label={name + (weapon ? " arm cannon" : " model")}
        ref={root}
      />
      {status && <span role="status">{status}</span>}
      <div className="tools">
        {["Left", "Right", "Zoom out", "Zoom in", "Reset"].map((s, i) => (
          <button key={s} aria-label={s} onClick={() => controls.current(s)}>
            {["↶", "↷", "−", "+", "Reset"][i]}
          </button>
        ))}
      </div>
    </div>
  );
}
