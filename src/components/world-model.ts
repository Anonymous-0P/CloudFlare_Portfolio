import * as T from "three";
import { mark } from "@/lib/mark";

import { destinations } from "@/lib/destinations";

const TAU = Math.PI * 2,
  half = Math.PI / 2;
type XYZ = [number, number, number];
type Part = [T.Matrix4, T.Color];
const ink = "#162532",
  rubber = "#141f25",
  silver = "#b3c6be",
  cream = "#ffefd2",
  copper = "#ee6322",
  bark = "#67352c";
export function buildWorld(compact: boolean) {
  const scene = new T.Scene();
  const hub = new T.Group(),
    town = new T.Group(),
    rover = new T.Group();
  const body = new T.Group();
  scene.add(hub, town, rover);
  rover.add(body);
  const obstacles: XYZ[] = [];
  let state = 201;
  const rand = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const block = new T.BoxGeometry(),
    rock = new T.DodecahedronGeometry(1, 0),
    round = new T.CylinderGeometry(1, 1, 1, 16);
  const leaf = new T.IcosahedronGeometry(1, 0),
    blade = new T.ConeGeometry(1, 1, 4);
  const pieces = new Map<T.Group, Map<T.BufferGeometry, Part[]>>();
  const basicColors = new Set([
    "#fffddd",
    "#ffea8d",
    "#ff3921",
    "#85ffde",
    "#fff2ba",
  ]);
  const luminous = new Map<T.BufferGeometry, T.BufferGeometry>();
  const temp = new T.Object3D();
  function part(
    parent: T.Group,
    geo: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    if (basicColors.has(color)) {
      if (!luminous.has(geo)) luminous.set(geo, geo.clone());
      geo = luminous.get(geo)!;
    }
    temp.position.set(x, y, z);
    temp.rotation.set(rx, ry, rz);
    temp.scale.set(w, h, d);
    temp.updateMatrix();
    if (!pieces.has(parent)) pieces.set(parent, new Map());
    const set = pieces.get(parent)!;
    if (!set.has(geo)) set.set(geo, []);
    set.get(geo)!.push([temp.matrix.clone(), new T.Color(color)]);
  }
  const box = (
    p: T.Group,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
  ) => part(p, block, c, x, y, z, w, h, d, 0, yaw);
  function pole(p: T.Group, a: XYZ, b: XYZ, r: number, color: string) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      dir = end.clone().sub(start);
    const rot = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        dir.clone().normalize(),
      ),
    );
    part(
      p,
      round,
      color,
      ...start.lerp(end, 0.5).toArray(),
      r,
      dir.length(),
      r,
      rot.x,
      rot.y,
      rot.z,
    );
  }
  function surface(
    width: number,
    height: number,
    paint: (ctx: CanvasRenderingContext2D) => void,
  ) {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    paint(c.getContext("2d")!);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }
  const fade = surface(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "white");
    g.addColorStop(0.35, "rgba(255,255,255,.59)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const plane = new T.PlaneGeometry(1, 1);
  function shade(
    parent: T.Group,
    x: number,
    z: number,
    w: number,
    d: number,
    amount = 0.76,
    color = "#0d131a",
  ) {
    const m = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({
        map: fade,
        color,
        depthWrite: false,
        transparent: true,
        opacity: amount,
      }),
    );
    m.rotation.x = -half;
    m.scale.set(w, d, 1);
    m.position.set(x, 0.024, z);
    parent.add(m);
  }
  function glow(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    size: number,
    color = "#ffac43",
    opacity = 0.55,
  ) {
    const m = new T.Sprite(
      new T.SpriteMaterial({
        map: fade,
        color,
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
        opacity,
      }),
    );
    m.scale.setScalar(size);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function sign(
    p: T.Group,
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    fg: string,
    bg: string,
  ) {
    const map = surface(768, 192, (c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 768, 192);
      c.fillStyle = fg;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold 86px Arial";
      c.fillText(text, 384, 101, 696);
    });
    const m = new T.Mesh(plane, new T.MeshBasicMaterial({ map }));
    m.position.set(x, y, z);
    m.scale.set(w, h, 1);
    p.add(m);
  }
  function tree(p: T.Group, x: number, z: number, s: number, red: boolean) {
    const colors = red
      ? ["#cf3421", "#ef5c28", "#f78038", "#e74624", "#ffad42"]
      : ["#206453", "#458351", "#578f43", "#74a942", "#96bf54"];
    const wood = (a: XYZ, b: XYZ, r: number) =>
      pole(
        p,
        [x + a[0] * s, a[1] * s, z + a[2] * s],
        [x + b[0] * s, b[1] * s, z + b[2] * s],
        r * s,
        bark,
      );
    wood([0, 0, 0], [-0.2, 1.8, 0], 0.22);
    wood([-0.2, 1.76, 0], [0.15, 3.6, 0], 0.155);
    for (let j = 0; j < 6; j++) {
      const dx = Math.cos(j * 1.05),
        dz = Math.sin(j * 1.05);
      wood(
        [-0.17, 1.4 + rand() * 0.4, 0],
        [dx, 2.64 + rand() * 0.4, dz],
        0.085,
      );
      wood([0, 0.45, 0], [dx * 0.52, 0.03, dz * 0.52], 0.095);
    }
    const n = p === hub ? 42 : 12;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        r = Math.sqrt(rand()) * 1.54,
        dx = Math.cos(a) * r,
        dz = Math.sin(a) * r;
      const y = 4.05 - r * 0.83 + rand() * 0.58;
      const scale = (0.47 + rand() * 0.58) * s;
      part(
        p,
        rock,
        colors[Math.min(4, Math.floor((y - 2.3) * 1.55 + rand() * 1.5))],
        x + s * dx,
        s * y,
        z + s * dz,
        scale,
        scale * 0.83,
        scale,
        rand(),
        a,
        rand() * 0.6,
      );
    }
    obstacles.push([x, z, 0.53 * s]);
    if (p === hub) shade(p, x, z, 3.8, 3.3);
  }
  function bench(x: number, z: number) {
    for (let i = -1; i < 2; i++)
      box(hub, "#b76537", x, 0.56, z + i * 0.18, 1.88, 0.12, 0.15);
    for (const i of [-1, 1]) {
      box(hub, ink, x + i * 0.74, 0.3, z, 0.12, 0.6, 0.53);
      box(hub, ink, x + i * 0.74, 0.74, z - 0.24, 0.09, 0.89, 0.09);
      box(hub, "#bd7036", x, 0.98 + i * 0.11, z - 0.17, 1.88, 0.17, 0.1);
    }
    shade(hub, x, z, 2.8, 1.3);
    obstacles.push([x, z, 0.76]);
  }
  function battery(p: T.Group, x: number, z: number, h: number) {
    box(p, ink, x, h / 2, z, 0.96, h, 0.89);
    box(p, silver, x, h, z, 0.94, 0.065, 0.87);
    for (let i = 0; i < Math.floor(h / 0.22) - 1; i++) {
      const y = 0.24 + i * 0.22;
      box(p, "#40535a", x, y, z + 0.455, 0.84, 0.175, 0.05);
      box(p, "#142833", x + 0.12, y, z + 0.487, 0.41, 0.08, 0.012);
      box(
        p,
        i % 4 ? "#85ffde" : "#ffea8d",
        x - 0.27,
        y,
        z + 0.489,
        0.07,
        0.045,
        0.013,
      );
    }
    obstacles.push([x, z, 0.62]);
  }
  function light(p: T.Group, x: number, z: number, s = 1) {
    const h = s * 3.9;
    part(p, round, ink, x, h / 2, z, 0.075, h, 0.075);
    part(p, round, "#425353", x, 0.24, z, 0.18, 0.48, 0.18);
    pole(p, [x, h - 0.49, z], [x - 0.47, h, z], 0.055, ink);
    box(p, ink, x - 0.45, h, z, 1.05, 0.12, 0.13);
    box(p, "#32404a", x - 0.92, h - 0.05, z, 0.68, 0.16, 0.43);
    box(p, "#fffddd", x - 0.92, h - 0.15, z, 0.6, 0.08, 0.36);
    glow(p, x - 0.92, h - 0.23, z, 1.9, "#ffb648", 0.76);
    shade(p, x - 0.92, z, 5, 4.8, 0.54, "#ffb43f");
    obstacles.push([x, z, 0.18]);
  }
  // The launch clearing remains at the centre of the playable map.
  const disk = new T.Mesh(
    new T.CylinderGeometry(4.65, 4.7, 0.32, 112),
    new T.MeshStandardMaterial({ color: "#758153", flatShading: true }),
  );
  disk.position.y = -0.16;
  disk.receiveShadow = true;
  hub.add(disk);
  const rim = new T.Mesh(
    new T.TorusGeometry(4.69, 0.039, 8, 180),
    new T.MeshBasicMaterial({ color: "#ffedb0" }),
  );
  rim.rotation.x = half;
  rim.position.y = 0.03;
  hub.add(rim);
  const halo = surface(512, 512, (c) => {
    const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    for (const [v, a] of [
      [0, 0],
      [0.64, 0],
      [0.81, 0.27],
      [0.845, 1],
      [0.89, 0.21],
      [1, 0],
    ])
      g.addColorStop(v, `rgba(255,146,45,${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
  });
  const neon = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({
      map: halo,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  neon.scale.setScalar(11.1);
  neon.rotation.x = -half;
  neon.position.y = 0.034;
  hub.add(neon);
  const turf = [
    "#708140",
    "#a0ab41",
    "#669340",
    "#57743b",
    "#9cbe50",
    "#4f8747",
  ];
  for (let i = 0; i < (compact ? 540 : 1120); i++) {
    const angle = i * 2.4,
      r = Math.sqrt(rand()) * 4.5,
      x = Math.cos(angle) * r,
      z = Math.sin(angle) * r;
    if (
      (Math.abs(x) < 2.25 && z > -0.86 && z < 2.59) ||
      (Math.abs(x) < 1.52 && z > 2.4)
    )
      continue;
    const h = 0.09 + rand() * 0.4;
    part(
      hub,
      blade,
      turf[Math.floor(rand() * 6)],
      x,
      h * 0.35,
      z,
      h * 0.27,
      h,
      h * 0.25,
      rand() - 0.5,
      angle,
      rand() - 0.5,
    );
    if (i % 16 === 0)
      part(
        hub,
        leaf,
        i % 3 ? "#ffb931" : cream,
        x,
        h + 0.02,
        z,
        0.085,
        0.074,
        0.091,
        0,
        angle,
      );
  }
  for (let i = 0; i < 12; i++) {
    const x = rand() * 7 - 3.5,
      z = (i % 2 ? 1 : -1) * Math.min(Math.sqrt(17 - x * x), 3.92);
    part(
      hub,
      rock,
      i % 3 ? "#728079" : "#97a493",
      x,
      0.08,
      z,
      0.19 + rand() * 0.31,
      0.14 + rand() * 0.26,
      0.28,
      0,
      i,
      rand() * 0.22,
    );
  }
  for (let i = 0; i < 18; i++) {
    const x = rand() * 4 - 2,
      z = rand() * 3.1 - 0.7;
    part(
      hub,
      round,
      i % 3 ? "#a69a68" : "#b3a572",
      x,
      0.004,
      z,
      0.34 + rand() * 0.21,
      0.012,
      0.32 + rand() * 0.22,
      0,
      i,
    );
  }
  tree(hub, -2.62, -0.84, 1.03, true);
  bench(-0.74, -2.89);
  light(hub, 3.05, -1.22);
  battery(hub, 1.08, -2.56, 1.95);
  battery(hub, 2.11, -2.61, 1.35);
  for (let k = 0; k < 6; k++) {
    const angle = 2.36 + k * 0.24;
    const x = 4.17 * Math.cos(angle),
      z = 4.17 * Math.sin(angle);
    box(hub, "#824626", x, 0.52, z, 0.17, 1.1, 0.18, -angle);
    box(hub, cream, x, 1.06, z, 0.185, 0.08, 0.19, -angle);
    if (k !== 5)
      for (const y of [0.38, 0.81])
        box(
          hub,
          "#af6335",
          4.16 * Math.cos(angle + 0.135),
          y,
          4.16 * Math.sin(angle + 0.135),
          0.135,
          0.16,
          1.2,
          -angle - 0.135,
        );
  }
  const bulb = new T.PointLight(0xffb034, 26, 7, 2);
  bulb.position.set(2.1, 3.4, -1.16);
  hub.add(bulb);
  for (const [x, z] of [
    [2.85, 1.49],
    [3.18, 0.86],
    [-2.35, 2.56],
  ]) {
    box(hub, rubber, x, 0.052, z, 0.45, 0.085, 0.46, 0.18);
    part(hub, blade, copper, x, 0.39, z, 0.255, 0.74, 0.255, 0, 0.96);
    part(hub, blade, cream, x, 0.41, z, 0.19, 0.38, 0.19, 0, 0.96);
    part(hub, blade, copper, x, 0.57, z, 0.122, 0.36, 0.122, 0, 0.96);
  }
  // Four wheel drive electric inspection vehicle with sprung cabin and roof rack.
  const wheels: T.Group[] = [];
  shade(rover, 0, 0.01, 3.2, 4, 0.94);
  box(body, ink, 0, 0.54, 0, 1.69, 0.4, 2.65);
  box(body, copper, 0, 0.86, 0, 1.79, 0.47, 2.54);
  box(body, "#ff8635", 0, 1.096, 0.87, 1.7, 0.09, 0.78);
  box(body, "#283c48", 0, 1.41, -0.27, 1.55, 0.73, 1.53);
  box(body, "#426176", 0, 1.43, 0.493, 1.45, 0.54, 0.06);
  for (const side of [-1, 1]) {
    box(body, copper, side * 0.81, 1.38, -0.24, 0.105, 0.72, 0.132);
    for (const z of [-1.02, 0.49])
      box(body, copper, side * 0.81, 1.38, z, 0.105, 0.72, 0.107);
    box(body, "#71402b", side * 0.897, 0.975, -0.29, 0.035, 0.049, 0.18);
    box(body, ink, side * 0.97, 1.23, 0.52, 0.2, 0.18, 0.125);
    box(body, cream, side * 0.9, 0.732, 0, 0.024, 0.088, 2.48);
    box(body, "#fffddd", side * 0.62, 0.934, 1.288, 0.37, 0.21, 0.077);
    box(body, "#ff3921", side * 0.65, 0.88, -1.293, 0.32, 0.15, 0.08);
    glow(body, side * 0.62, 0.93, 1.36, 0.84, "#ffbd53");
    for (const z of [-0.895, 0.895]) {
      box(body, ink, side * 0.91, 0.904, z, 0.39, 0.17, 0.86);
      const w = new T.Group();
      w.position.set(side * 0.955, 0.44, z);
      rover.add(w);
      wheels.push(w);
      part(w, round, rubber, 0, 0, 0, 0.419, 0.413, 0.419, 0, 0, half);
      part(
        w,
        round,
        "#8d9285",
        side * 0.22,
        0,
        0,
        0.266,
        0.044,
        0.266,
        0,
        0,
        half,
      );
      part(w, round, ink, side * 0.245, 0, 0, 0.186, 0.042, 0.186, 0, 0, half);
      part(
        w,
        round,
        "#ed6723",
        side * 0.27,
        0,
        0,
        0.104,
        0.045,
        0.104,
        0,
        0,
        half,
      );
      for (let j = 0; j < 16; j++) {
        const a = (j / 16) * TAU;
        part(
          w,
          block,
          "#242b30",
          0,
          Math.cos(a) * 0.417,
          Math.sin(a) * 0.417,
          0.433,
          0.056,
          0.115,
          a,
        );
      }
    }
    box(body, ink, 0, 0.577, side * 1.349, 1.9, 0.175, 0.179);
    box(body, "#b5afa0", 0, 0.564, side * 1.442, 0.6, 0.116, 0.04);
  }
  box(body, cream, 0, 1.8, -0.265, 1.833, 0.15, 1.76);
  box(body, ink, 0, 0.9, 1.281, 0.712, 0.26, 0.049);
  for (let i = -2; i <= 2; i++)
    box(body, silver, i * 0.124, 0.9, 1.319, 0.04, 0.18, 0.025);
  for (const x of [-0.67, 0.67])
    box(body, ink, x, 1.95, -0.32, 0.085, 0.13, 1.42);
  for (const z of [-0.85, 0.224])
    box(body, ink, 0, 2.019, z, 1.47, 0.071, 0.093);
  box(body, ink, 0, 1.99, 0.43, 1.4, 0.235, 0.16);
  for (let i = -2; i <= 2; i++) {
    box(body, "#fff2ba", i * 0.26, 1.99, 0.525, 0.17, 0.125, 0.06);
  }
  pole(body, [0.74, 1.72, -0.94], [0.74, 2.68, -1.12], 0.025, ink);
  part(body, rock, "#ff3921", 0.74, 2.68, -1.12, 0.068, 0.068, 0.068);
  const logo = surface(256, 160, (c) => {
    c.fillStyle = "#202932";
    c.scale(4.9, 4.9);
    c.fill(new Path2D(mark), "evenodd");
  });
  const badge = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({ map: logo, transparent: true }),
  );
  badge.rotation.x = -half;
  badge.position.set(0, 1.15, 0.9);
  badge.scale.set(0.71, 0.438, 1);
  body.add(badge);
  rover.rotation.y = 0.71;
  rover.position.set(0, 0, 1.03);

  // Roads and workstations are separate from the launch scene.
  function road(a: number, b: number, x: number, z: number, width: number) {
    const cx = (x + a) / 2,
      cz = (z + b) / 2,
      len = Math.hypot(x - a, z - b),
      yaw = Math.atan2(x - a, z - b);
    box(town, "#676c64", cx, -0.088, cz, width + 0.36, 0.074, len + 0.22, yaw);
    box(town, "#364650", cx, -0.036, cz, width, 0.056, len, yaw);
    for (let i = 0; i < len - 1; i += 1.7)
      box(
        town,
        "#ebc786",
        a + i * Math.sin(yaw),
        -0.003,
        b + i * Math.cos(yaw),
        0.068,
        0.005,
        0.72,
        yaw,
      );
  }
  box(town, "#59734b", 0, -0.17, 0, 108, 0.185, 108);
  for (const [i, { x, z, name }] of destinations.entries()) {
    const next = destinations[(i + 1) % destinations.length];
    road(0, 0, x, z, 4);
    road(x, z, next.x, next.z, 3.6);
    part(town, round, "#828476", x, -0.109, z, 4.78, 0.12, 4.78);
    part(town, round, "#364650", x, -0.032, z, 4.49, 0.062, 4.49);
    const accent = [
      copper,
      "#5b8adf",
      "#e0a852",
      "#e37342",
      "#5db796",
      "#ecb15a",
    ][i];
    const dz = z - 3.3;
    box(town, accent, x, 0.14, dz, 5.24, 0.44, 3.18);
    box(town, "#263641", x, 0.4, dz, 5.14, 0.14, 3.05);
    for (const offset of [-1.85, -0.6, 0.6, 1.85])
      obstacles.push([x + offset, dz, 1.23]);
    for (const offset of [-2.3, 2.3]) {
      box(town, ink, x + offset, 2.68, dz, 0.11, 4.8, 0.11);
      box(town, "#fff2ba", x + offset, 4.64, dz + 0.14, 0.085, 0.72, 0.13);
    }
    box(town, ink, x, 4.6, dz, 4.62, 1.16, 0.27);
    sign(town, name, x, 4.61, dz + 0.15, 4.51, 1.08, cream, ink);
    if (i === 0) {
      for (const j of [-1, 0, 1]) {
        box(
          town,
          j ? copper : silver,
          x + j * 1.43,
          1.24,
          dz,
          1.38,
          1.55,
          2.46,
        );
        for (let k = -3; k <= 3; k++)
          box(
            town,
            j ? "#ba461b" : "#7a827b",
            x + j * 1.43 + k * 0.17,
            1.25,
            dz + 1.24,
            0.074,
            1.45,
            0.07,
          );
        box(town, ink, x + j * 1.43, 2.04, dz, 1.41, 0.086, 2.46);
      }
    } else if (i === 1) {
      part(town, round, accent, x, 1.96, dz, 1.53, 0.65, 1.53, half);
      part(town, round, cream, x, 1.96, dz + 0.34, 1.39, 0.08, 1.39, half);
      for (let t = 0; t < 12; t++) {
        const a = (t * TAU) / 12;
        box(
          town,
          ink,
          x + Math.sin(a) * 1.2,
          1.96 + Math.cos(a) * 1.2,
          dz + 0.39,
          0.13,
          0.13,
          0.1,
        );
      }
      pole(town, [x, 1.96, dz + 0.42], [x - 0.65, 2.27, dz + 0.42], 0.09, ink);
      pole(
        town,
        [x, 1.96, dz + 0.42],
        [x + 0.35, 2.9, dz + 0.42],
        0.07,
        copper,
      );
    } else if (i === 2) {
      for (let t = 0; t < 8; t++)
        box(
          town,
          t % 2 ? cream : accent,
          x,
          0.58 + t * 0.155,
          dz,
          3.2,
          0.144,
          2.3,
          Math.sin(t) * 0.19,
        );
      part(town, round, accent, x, 2.44, dz, 0.86, 0.34, 0.86, half);
      part(town, round, "#fff2ba", x, 2.44, dz + 0.18, 0.68, 0.05, 0.68, half);
      pole(
        town,
        [x - 0.37, 2.53, dz + 0.23],
        [x - 0.06, 2.21, dz + 0.23],
        0.069,
        ink,
      );
      pole(
        town,
        [x - 0.06, 2.21, dz + 0.23],
        [x + 0.34, 2.75, dz + 0.23],
        0.069,
        ink,
      );
    } else if (i === 3) {
      for (const offset of [-1.5, 0, 1.5]) {
        part(town, round, silver, x + offset, 1.84, dz, 0.43, 2.74, 0.43);
        part(town, round, copper, x + offset, 1.24, dz, 0.61, 1.54, 0.61);
        for (const y of [0.54, 1.99, 3.18])
          part(town, round, ink, x + offset, y, dz, 0.64, 0.16, 0.64);
      }
    } else if (i === 4) {
      for (const j of [-1, 0, 1])
        battery(town, x + j * 1.18, dz, j === 0 ? 3.45 : 2.85);
    } else {
      box(town, cream, x, 1.77, dz, 3.75, 2.35, 0.62);
      for (const j of [-1, 1])
        pole(
          town,
          [x + j * 1.85, 2.94, dz + 0.34],
          [x, 1.34, dz + 0.34],
          0.084,
          copper,
        );
    }
    tree(town, x - 4, dz, 0.76, i % 2 === 1);
    light(town, x + 3.49, z - 0.72, 0.81);
  }
  for (let i = 0; i < 76; i++) {
    const x = (rand() - 0.5) * 52,
      z = (rand() - 0.5) * 52;
    if (Math.abs(x) < 19 && Math.abs(z) < 21) continue;
    tree(town, x, z, 0.72 + rand() * 0.75, rand() < 0.32);
  }
  for (let i = 0; i < 450; i++) {
    const x = (rand() - 0.5) * 45,
      z = (rand() - 0.5) * 44;
    part(
      town,
      rock,
      i % 2 ? "#66824c" : "#819554",
      x,
      -0.114,
      z,
      0.21,
      0.09,
      0.28,
      0,
      i,
    );
  }
  for (const [group, parts] of pieces)
    for (const [geo, objects] of parts) {
      const lit = Array.from(luminous.values()).includes(geo);
      const mesh = new T.InstancedMesh(
        geo,
        lit
          ? new T.MeshBasicMaterial()
          : new T.MeshStandardMaterial({ flatShading: true, roughness: 0.8 }),
        objects.length,
      );
      objects.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      });
      mesh.castShadow = !lit;
      mesh.receiveShadow = !lit;
      group.add(mesh);
    }
  pieces.clear();
  const grid = new T.GridHelper(100, 100, 0x41666b, 0x41666b);
  grid.position.y = -0.24;
  grid.material.transparent = true;
  grid.material.opacity = 0.37;
  scene.add(grid);
  scene.background = new T.Color("#111e2a");
  scene.fog = new T.FogExp2(0x132435, 0.023);
  const sky = new T.HemisphereLight(0xffecd5, 0x9696cd, 1.48);
  const sun = new T.DirectionalLight(0xffedce, 2.1);
  sun.position.set(4, 10, 6);
  sun.castShadow = true;
  const limit = compact ? 768 : 1536;
  sun.shadow.mapSize.set(limit, limit);
  sun.shadow.bias = -0.00065;
  sun.shadow.normalBias = 0.037;
  Object.assign(sun.shadow.camera, {
    left: -7,
    right: 7,
    top: 7,
    bottom: -7,
    near: 0.1,
    far: 40,
  });
  sun.shadow.camera.updateProjectionMatrix();
  const moon = new T.DirectionalLight(0xa2caff, 2);
  moon.position.set(-3, 5, -6);
  scene.add(sky, sun, sun.target, moon);
  const camera = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 120);
  let last = -1;
  function view(
    aspect: number,
    blend: number,
    tx: number,
    tz: number,
    look = 0,
  ) {
    if (blend !== last) {
      town.visible = blend > 0;
      town.position.y = -6 * (1 - blend) ** 2;
      grid.visible = blend < 1;
      grid.material.opacity = 0.37 * (1 - blend);
      rim.visible = neon.visible = blend < 0.8;
      sky.intensity = 1.48 + blend * 0.48;
      last = blend;
    }
    const h =
      Math.max(11.75, 11.7 / aspect) * (1 - blend) +
      Math.max(14.6, 10.75 / aspect) * blend;
    const pitch = 0.56 + blend * 0.25;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.left = (-aspect * h) / 2;
    camera.right = (aspect * h) / 2;
    camera.position.set(
      tx + look,
      1.04 + Math.sin(pitch) * 18,
      tz + Math.cos(pitch) * 18,
    );
    camera.lookAt(tx, 1.04, tz);
    camera.updateProjectionMatrix();
    sun.position.set(tx + 4, 10, tz + 6);
    sun.target.position.set(tx, 0, tz);
  }
  function dispose() {
    const textures = new Set<T.Texture>();
    scene.traverse((o) => {
      if (
        o instanceof T.Mesh ||
        o instanceof T.Sprite ||
        o instanceof T.GridHelper
      ) {
        if (!(o instanceof T.Sprite)) o.geometry.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
        const mats: T.Material[] = [o.material].flat();
        for (const m of mats) {
          if ("map" in m && m.map instanceof T.Texture) textures.add(m.map);
          m.dispose();
        }
      }
    });
    for (const texture of textures) texture.dispose();
    sun.shadow.dispose();
    scene.clear();
  }
  return { scene, camera, view, dispose, rover, body, wheels, obstacles };
}
