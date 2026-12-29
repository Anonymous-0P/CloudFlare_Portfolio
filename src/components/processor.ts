import * as T from "three";
import { mark } from "../lib/mark";

const PI = Math.PI;
const quarter = PI / 2;
const spacing = [0.43, 0.22, 0.064, -0.064, -0.202, -0.36];
const sizes = [2.44, 2.87, 3.12, 3.01, 3.16, 3.1];

function paint(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!;
  c.scale(size / 1024, size / 1024);
  draw(c);
  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

// A local studio environment with broad softboxes and dark flags in the metal reflections.
function studio() {
  const map = paint(512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024);
    for (const [stop, value] of [
      [0, "#c3c4bc"],
      [0.27, "#f8f9f6"],
      [0.45, "#a8adae"],
      [0.52, "#121515"],
      [0.67, "#34332f"],
      [0.84, "#e5dbcb"],
      [1, "#6d675f"],
    ] as const)
      g.addColorStop(stop, value);
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    for (const [x, y, w, h, fill] of [
      [155, 170, 150, 472, "white"],
      [640, 140, 110, 590, "#111313"],
      [997, 128, 27, 680, "white"],
      [0, 128, 70, 680, "white"],
      [405, 300, 75, 450, "#191b1b"],
      [800, 375, 145, 260, "white"],
      [510, 480, 58, 320, "#fcfaf6"],
    ] as const) {
      c.fillStyle = fill;
      c.fillRect(x, y, w, h);
    }
  });
  map.mapping = T.EquirectangularReflectionMapping;
  return map;
}

function lid(c: CanvasRenderingContext2D) {
  const gradient = c.createLinearGradient(100, 90, 875, 985);
  ["#777a79", "#eaeae4", "#969796", "#fcfcf9", "#7b7b7b"].forEach((color, i) =>
    gradient.addColorStop(i / 4, color),
  );
  c.fillStyle = gradient;
  c.fillRect(0, 0, 1024, 1024);
  let seed = 17;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 14500; i++) {
    c.fillStyle =
      rnd() > 0.45 ? "rgba(255,255,255,.11)" : "rgba(15,15,14,.074)";
    c.fillRect(rnd() * 1240 - 240, rnd() * 1024, 50 + rnd() * 245, 0.65);
  }
  // A recessed laser mark, registration triangle and batch markings.
  c.fillStyle = "#343532";
  c.save();
  c.translate(331, 345);
  c.scale(7, 7);
  c.shadowColor = "white";
  c.shadowOffsetY = 3;
  c.shadowBlur = 2;
  c.fill(new Path2D(mark), "evenodd");
  c.restore();
  c.textAlign = "center";
  c.font = "bold 30px monospace";
  c.letterSpacing = "5px";
  c.fillText("PK–01 / CORE", 512, 645);
  c.fillStyle = "#555550";
  c.textAlign = "left";
  c.letterSpacing = "1px";
  c.font = "22px monospace";
  c.fillText("PRAKASH KAREKAR", 109, 857);
  c.font = "18px monospace";
  c.fillText("SYSTEMS  //  06", 109, 887);
  c.fill(new Path2D("M105 105H160L105 160Z"));
  for (let x = 0; x < 18; x++)
    for (let y = 0; y < 18; y++) {
      if (!x || y === 17 || rnd() > 0.49)
        c.fillRect(810 + x * 6, 802 + y * 6, 6, 6);
    }
  for (let i = 0; i < 32; i++) c.fillRect(814 + i * 3, 117, 1 + rnd() * 2, 30);
}

function circuits(c: CanvasRenderingContext2D) {
  c.fillStyle = "#242826";
  c.fillRect(0, 0, 1024, 1024);
  c.translate(512, 512);
  for (let side = 0; side < 4; side++) {
    c.rotate(quarter);
    for (let i = -42; i <= 42; i++) {
      const x = i * 11,
        d = 486 - (Math.abs(i) % 7) * 6;
      c.strokeStyle = i % 4 === 0 ? "#b68252" : "#78654e";
      c.lineWidth = 1.65;
      c.beginPath();
      c.moveTo(x, 511);
      c.lineTo(x, d);
      c.lineTo(x * 0.86, d - Math.abs(x) * 0.14);
      c.lineTo(x * 0.86, Math.max(Math.abs(x) * 0.86, 315));
      c.stroke();
      if (i % 3 === 1) {
        c.fillStyle = "#d8aa71";
        c.beginPath();
        c.arc(x, d, 3.4, 0, 2 * PI);
        c.fill();
      }
    }
    for (let j = 0; j < 5; j++) {
      c.strokeStyle = "#ad7b4b";
      c.strokeRect(-258 + j * 8, -258 + j * 8, 516 - j * 16, 516 - j * 16);
    }
    c.fillStyle = "#a09c8f";
    c.font = "13px monospace";
    c.fillText("PK  ·  06", 340, 439);
    for (let a = 0; a < 8; a++)
      for (let b = 0; b < 22; b++) {
        c.fillStyle = a % 4 === 0 ? "#968373" : "#4b514d";
        c.fillRect(a * 24 + 10, b * 8 + 15, 20, 5);
      }
  }
  const ao = c.createRadialGradient(0, 0, 210, 0, 0, 531);
  ao.addColorStop(0, "#06060633");
  ao.addColorStop(0.82, "#04040299");
  ao.addColorStop(1, "#04040200");
  c.fillStyle = ao;
  c.fillRect(-512, -512, 1024, 1024);
}

// Route a chamfered blank, then machine reliefs along the sides of the heat spreader.
function blank(width: number, height: number, relief = false) {
  const s = width / 2,
    b = relief ? 0.104 : 0.047;
  const outline = new T.Shape();
  outline.moveTo(-s + b, -s);
  for (let side = 0; side < 4; side++) {
    const line = (x: number, y: number) =>
      outline.lineTo(
        x * Math.cos(side * quarter) - y * Math.sin(side * quarter),
        x * Math.sin(side * quarter) + y * Math.cos(side * quarter),
      );
    if (relief) {
      for (const t of [-0.78, 0.78]) {
        line(t - 0.107, -s);
        line(t - 0.083, -s + 0.032);
        line(t - 0.083, -s + 0.09);
        line(t + 0.083, -s + 0.09);
        line(t + 0.083, -s + 0.032);
        line(t + 0.107, -s);
      }
    }
    line(s - b, -s);
    line(s, -s + b);
  }
  const bevel = relief ? 0.033 : Math.min(0.014, height * 0.22);
  const geo = new T.ExtrudeGeometry(outline, {
    depth: height - 2 * bevel,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geo.translate(0, 0, -height / 2 + bevel);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, 0.5 + uv.getX(i) / width, 0.5 + uv.getY(i) / width);
  geo.rotateX(-quarter);
  return geo;
}

export function assembly(compact: boolean) {
  const scene = new T.Scene();
  const rig = new T.Group();
  scene.add(rig);
  scene.environment = studio();
  scene.environmentIntensity = 0.73;
  const metal = (
    color: string,
    metalness = 0.83,
    roughness = 0.28,
    map?: T.Texture,
  ) =>
    new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      map: map ?? null,
    });
  const copper = metal("#e39b69", 0.88, 0.24);
  const gold = metal("#edb474", 0.83, 0.28);
  const black = metal("#131514", 0.46, 0.38);
  const graphite = metal("#252625");
  const ceramic = metal("#181b1b", 0.18, 0.42);
  const steel = metal("#bcbcb6", 0.96, 0.21);
  const wafer = metal(
    "#ffffff",
    0.34,
    0.55,
    paint(compact ? 512 : 1024, circuits),
  );
  const top = metal("#ffffff", 0.42, 0.36, paint(compact ? 768 : 1536, lid));
  const layers = spacing.map((y, i) => {
    const layer = new T.Group();
    layer.position.y = y;
    rig.add(layer);
    const w = sizes[i];
    const plate = (
      size: number,
      h: number,
      offset: number,
      edge: T.MeshStandardMaterial,
      face = edge,
      relief = false,
    ) => {
      const mesh = new T.Mesh(blank(size, h, relief), [face, edge]);
      mesh.position.y = offset;
      layer.add(mesh);
    };
    const highlight = metal(
      i === 0 ? "#a4a4a0" : i === 3 ? "#d7824e" : "#262725",
    );
    if (i === 0) {
      plate(w, 0.175, 0.012, highlight, top, true);
      plate(w + 0.14, 0.048, -0.105, steel);
      plate(w - 0.12, 0.035, -0.14, ceramic);
    } else {
      plate(
        w,
        i === 5 ? 0.108 : 0.084,
        0,
        i === 1 ? graphite : i === 3 ? graphite : black,
        wafer,
      );
      plate(w + 0.008, 0.036, -0.036, highlight);
      plate(w - 0.22, 0.024, 0.055, ceramic, wafer);
      if (i === 2 || i === 4) plate(w - 0.012, 0.012, 0.019, copper);
      if (i === 1) plate(w - 0.28, 0.036, 0.074, steel, wafer);
    }
    return { layer, highlight };
  });

  // One draw call per repeated material set, including all underside pins.
  type Part = [number, number, number, number, number, number];
  const batch = (
    i: number,
    mat: T.Material,
    parts: Part[],
    geometry: T.BufferGeometry = new T.BoxGeometry(),
  ) => {
    const mesh = new T.InstancedMesh(geometry, mat, parts.length);
    const pose = new T.Matrix4();
    parts.forEach(([x, y, z, w, h, d], j) =>
      mesh.setMatrixAt(j, pose.makeScale(w, h, d).setPosition(x, y, z)),
    );
    layers[i].layer.add(mesh);
  };
  const around = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ): Part[] => [
    [x, y, z, w, h, d],
    [-z, y, x, d, h, w],
    [-x, y, -z, w, h, d],
    [z, y, -x, d, h, w],
  ];
  for (const i of [1, 2, 4, 5]) {
    const contacts: Part[] = [],
      pads: Part[] = [],
      chips: Part[] = [],
      caps: Part[] = [];
    const z = sizes[i] / 2;
    for (let n = -21; n <= 21; n++) {
      const x = n * 0.064;
      if (
        i === 4 ||
        (i === 1
          ? Math.abs(n) % 8 < 4
          : i === 2
            ? Math.abs(n) % 7 >= 5
            : n % 9 !== 0)
      ) {
        contacts.push(...around(x, -0.004, z + 0.016, 0.023, 0.077, 0.017));
        contacts.push(...around(x, 0.044, z - 0.036, 0.023, 0.016, 0.112));
      }
      if (i === 2 && Math.abs(n) % 7 < 5) {
        chips.push(...around(x, 0.087, z - 0.101, 0.045, 0.072, 0.121));
        caps.push(
          ...around(x, 0.088, z - 0.054, 0.046, 0.073, 0.029),
          ...around(x, 0.088, z - 0.148, 0.046, 0.073, 0.029),
        );
      }
      if (i === 5)
        pads.push(...around(x, -0.06, z - 0.05, 0.039, 0.026, 0.081));
    }
    batch(i, i === 2 || i === 5 ? gold : copper, contacts);
    if (chips.length) {
      batch(i, ceramic, chips);
      batch(i, steel, caps);
    }
    if (pads.length) batch(i, gold, pads);
  }
  const sockets: Part[] = [],
    pins: Part[] = [];
  const edge: Part[] = [],
    leads: Part[] = [];
  for (let n = -15; n <= 15; n++) {
    const f = n * 0.082;
    if (Math.abs(n) % 6 === 0) continue;
    edge.push(...around(f, 0.09, 1.362, 0.056, 0.047, 0.11));
    leads.push(
      ...around(f, 0.091, 1.398, 0.057, 0.049, 0.023),
      ...around(f, 0.091, 1.322, 0.057, 0.049, 0.023),
    );
  }
  batch(1, black, edge);
  batch(1, steel, leads);
  for (let x = -16; x <= 16; x++)
    for (let z = -16; z <= 16; z++) {
      if (Math.max(Math.abs(x), Math.abs(z)) < (compact ? 15 : 12)) continue;
      pins.push([x * 0.09, -0.169, z * 0.09, 0.031, 0.198, 0.031]);
      sockets.push([x * 0.09, -0.075, z * 0.09, 0.056, 0.05, 0.056]);
    }
  batch(5, copper, pins, new T.CylinderGeometry(0.5, 0.38, 1, 8));
  batch(5, gold, sockets, new T.CylinderGeometry(0.5, 0.5, 1, 8));
  const key = new T.DirectionalLight(0xfffcf9, 2.32);
  key.position.set(-3, 6, 4);
  const rim = new T.DirectionalLight(0xffffff, 1.32);
  rim.position.set(2.8, 3, -4);
  scene.add(key, rim, new T.HemisphereLight(0xfffaf3, 0xc5b39f, 0.3));
  const camera = new T.OrthographicCamera(-2.55, 2.55, 2.125, -2.125, 0.1, 40);
  function pose(open: number, weights: number[], yaw = 0, pitch = 0, lift = 0) {
    const elevation = 0.665 + pitch - 0.405 * open;
    camera.position.set(0, Math.sin(elevation) * 12, Math.cos(elevation) * 12);
    camera.lookAt(0, 0, 0);
    camera.zoom = 1 - 0.141 * open;
    camera.updateProjectionMatrix();
    rig.rotation.y = 0.56 + yaw + 0.17 * open;
    rig.position.y = 0.076 + lift;
    layers.forEach(({ layer, highlight }, i) => {
      const emphasis = weights[i] || 0;
      layer.position.y = spacing[i] + (2.5 - i) * 0.47 * open;
      layer.position.x = emphasis * 0.58;
      layer.position.z = emphasis * 0.15;
      highlight.emissive.setHex(0xe56520).multiplyScalar(1.6 * emphasis);
    });
  }
  function dispose() {
    const materials = new Set<T.MeshStandardMaterial>();
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
        for (const mat of [o.material].flat()) materials.add(mat);
      }
    });
    materials.forEach((m) => {
      m.map?.dispose();
      m.dispose();
    });
    scene.environment?.dispose();
    scene.clear();
  }
  return { camera, scene, pose, dispose };
}
