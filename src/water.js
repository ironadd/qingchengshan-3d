import * as T from 'three';
import {
  noise,
  clamp,
  smooth,
  seedRandom,
  beds,
  streamAt,
  ponds,
  crossings,
  bridgePoint,
  streamSpan,
} from './height.js';
import { cable, place, nearby } from './plan.js';
import { workshop } from './geometry.js';
import { TAU } from './geometry.js';
const { sin, cos, hypot, PI } = Math;
// A periodic coordinate in the direction of flow avoids a visible seam
// when the waterfall crosses from one texture row into the next.
function pattern(kind, seed) {
  const width = 256,
    height = 512,
    pixels = new Uint8Array(width * height * 4),
    rand = seedRandom(seed);
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      const u = i / width,
        v = j / height;
      const field = (sx, sy) =>
        noise(sx * u + seed, sy * v) * (1 - v) + noise(sx * u + seed, sy * (v - 1)) * v;
      let a, t;
      if (kind === 'fall') {
        const rivulet =
          0.43 * field(15, 2) +
          0.31 * field(55, 4) +
          0.21 * field(113, 8) +
          0.17 * field(6, 4) +
          0.17 * (rand() - 0.5);
        a = clamp(0.48 + rivulet * 1.9) * smooth(0, 0.24, u) * (1 - smooth(0.76, 1, u));
        t = clamp(0.87 + rivulet * 0.34, 0.42, 1);
      } else if (kind === 'spray') {
        const dust =
          0.42 * field(6, 8) + 0.24 * field(19, 26) + 0.19 * field(57, 60) + 0.14 * (rand() - 0.5);
        a = (1 - smooth(0.14, 0.98, hypot(2 * u - 1, 2 * v - 1))) * clamp(0.58 + dust * 1.43);
        t = clamp(0.91 + 0.24 * dust);
      } else {
        const wave =
          0.32 * field(3, 29) +
          0.27 * field(9, 76) +
          0.4 * field(11, 128) +
          0.28 * field(33, 196) +
          0.04 * (rand() - 0.5);
        t = clamp(0.73 + wave * 0.137);
        a = 1;
      }
      pixels.set([t * 238, t * 248, t * 255, a * 255], 4 * (i + j * width));
    }
  if (kind === 'pool')
    for (let j = 0; j < height; j++)
      for (let i = 1; i < 41; i++)
        for (let c = 0; c < 3; c++) {
          const k = 4 * (j * width + i - 1) + c,
            b = 4 * (j * width + width - i) + c;
          pixels[k] = pixels[k] * smooth(0, 40, i) + pixels[b] * (1 - smooth(0, 40, i));
        }
  const map = new T.DataTexture(pixels, width, height);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipMapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  map.userData.keepAlpha = kind !== 'pool';
  return map;
}

export function channels(scene, g, m, height) {
  const rand = seedRandom(9301);
  const ripples = pattern('pool', 998),
    rapids = pattern('pool', 116),
    ribbons = pattern('fall', 813);
  function boulder(coat, x, y, z, w, h, d) {
    const seed = rand() * 86;
    g.sheet(
      coat,
      8,
      5,
      (u, v) => {
        const a = TAU * u,
          theta = (v - 0.5) * PI;
        const k = cos(theta) ** 0.74 * (1 + 0.251 * noise(seed + sin(a) * 2.1, cos(a) + v * 3.2));
        return [x + sin(a) * w * k, y + h * (sin(theta) + 0.157 * k * cos(a)), z + d * k * cos(a)];
      },
      1.62,
      1.34,
    );
  }
  const water = new T.MeshStandardMaterial({
    name: '月城湖 · 波光',
    color: 0x385f41,
    map: ripples,
    bumpMap: ripples,
    bumpScale: 0.036,
    roughness: 0.217,
    side: T.DoubleSide,
  });
  const river = water.clone();
  river.name = '山溪 · 细流';
  river.color.set(0x457569);
  river.map = river.bumpMap = rapids;
  const veil = new T.MeshStandardMaterial({
    name: '山泉 · 飞瀑',
    color: 0xf2ffff,
    map: ribbons,
    roughness: 0.46,
    transparent: true,
    opacity: 0.835,
    side: T.DoubleSide,
    depthWrite: false,
  });
  for (const p of ponds) {
    g.sheet(
      water,
      36,
      64,
      (u, v) => {
        const z = p.z + (v - 0.5) * p.dz * 2.146;
        return [
          p.x +
            (z - p.z) * p.slope +
            (0.5 - u) * p.dx * 2.21 * Math.sqrt(Math.max(0.01, 1 - (v * 2 - 1) ** 2)),
          p.y,
          z,
        ];
      },
      4.6,
      9.2,
    );
    for (let i = 0; i < 172; i++) {
      const a = (i * TAU) / 172,
        z = p.z + sin(a) * (p.dz + rand() * 4),
        x = p.x + (z - p.z) * p.slope + cos(a) * (p.dx + rand() * 4);
      if ((nearby(x, z)?.d ?? 45) < 4) continue;
      const w = rand() * 2.7 + 1.4;
      g.oval(
        i % 2 ? m.rock : m.edge,
        x,
        p.y - 0.45,
        z,
        w * 0.93,
        w * 0.8,
        w * 1.49,
        rand() - 0.5,
        7,
        4,
      );
    }
  }
  for (const b of beds) {
    const n = b.south - b.north;
    const frame = (u, v) => {
      const z = b.north + v * n,
        c = streamAt(z, b);
      const depth = Math.max(0, (Math.abs(u - 0.5) - 0.23) * 11);
      return [
        c.x + (0.5 - u) * c.w * 2.31,
        c.y + 0.17 * noise(c.x * 0.77 + u * 9, z * 0.92) - depth ** 2,
        z,
      ];
    };
    g.sheet(river, 11, n, frame, 1, n / 11);
    for (let i = 0; i < n; i++) {
      const z = b.north + i,
        c = streamAt(z, b);
      const side = i % 2 ? -1 : 1,
        X = c.x + side * c.w * (0.69 + rand() * 0.43);
      if ((nearby(X, z)?.d ?? 49) < 6) continue;
      const h = 1.6 + rand() * 3;
      boulder(i % 5 ? m.edge : m.moss, X, c.y - 1.3, z, h * 0.76, h * 0.86, h * 1.38);
    }
    for (const a of b.falls) {
      const { x, y, w } = streamAt(a, b);
      for (let j = 0; j < 4; j++) {
        const x0 = streamAt(a - 1.3, b).x;
        g.sheet(
          veil,
          27,
          41,
          (u, v) => {
            const z = a - 1.3 + v * 4.1 + j * 0.26 + noise(u * 10, 3 * v) * 0.35;
            return [
              x0 + (u - 0.5) * w * (1.48 + v * 0.83) + noise(u * 9, v * 2 + j) * 0.41,
              y + 8.74 - v * v * 18.14,
              z,
            ];
          },
          1,
          1.63,
        );
      }
      for (let j = 0; j < 27; j++) {
        const r = rand() * 1.73 + 0.7;
        const X = x + (j % 2 ? -1 : 1) * (w + rand() * 3);
        boulder(
          j % 6 ? m.edge : m.moss,
          X,
          y + rand() * 14 - 7,
          a + 1,
          r * 1.43,
          r * 2.85,
          r * 2.04,
        );
        boulder(m.edge, X, y - 9, a + 1, 4.2, 9.1, 5.9);
      }
    }
  }
  for (const p of crossings) {
    const radius = p.id === 'weijiang' ? 21 : 12;
    g.sheet(
      river,
      19,
      154,
      (u, v) => {
        const s = (v - 0.5) * 228,
          { width } = streamSpan(p, s);
        return bridgePoint(p, s, (0.5 - u) * width * 2.53, 0.06 * sin(34 * u + v * 72));
      },
      1.3,
      14,
    );
    for (const d of [-1, 1]) {
      for (let i = -69; i <= 69; i++) {
        const t = streamSpan(p, i);
        const [x, y, z] = bridgePoint(p, i, t.width * d * 0.982);
        if ((nearby(x, z)?.d ?? 49) < 4) continue;
        const r = 1.14 + rand() * 1.67;
        g.oval(i % 3 ? m.edge : m.moss, x, y, z, r, r * 0.8, r * 1.17, rand() - 0.5, 6, 4);
      }
      if (p.id === 'weijiang') {
        const rope = (v, h) =>
          place(p, d * (p.w - 0.076), h + 5.61 * (2 * v - 1) ** 2).map(
            (c, k) => c + (k === 0 ? p.nz : k === 2 ? -p.nx : 0) * radius * (2 * v - 1),
          );
        g.tube(
          m.iron,
          Array.from({ length: 35 }, (_, i) => rope(i / 34, 1.335)),
          0.071,
          7,
        );
        for (let i = 0; i <= 34; i++) {
          const a = rope(i / 34, 1.335);
          if ((nearby(a[0], a[2])?.d ?? 0) > 1.23)
            g.tube(m.prop, [[a[0], p.y, a[2]], a], i % 34 === 0 ? 0.161 : 0.024, 5);
        }
      } else {
        g.sheet(
          m.base,
          33,
          3,
          (u, v) => {
            const X = (2 * u - 1) * radius,
              H = 5.6 * (2 * u - 1) ** 2;
            return [
              p.x + d * p.nx * (p.w - 0.15) + p.nz * X,
              p.y - 0.66 - H * v,
              p.z + d * p.nz * (p.w - 0.15) - p.nx * X,
            ];
          },
          6,
          1.5,
        );
      }
    }
  }
  g.flush('翠映湖 · 山涧飞泉');

  const angles = Math.atan2(-321, -472);
  const frame = m.iron.clone();
  frame.name = '索道 · 车体';
  frame.color.set(0xad3b20);
  const pane = m.glass.clone();
  pane.name = '索道 · 车窗';
  pane.color.set(0x396173);
  const carriage = (tool, open) => {
    tool.box(frame, 0, -0.12, 0, 2.88, 0.21, 3.58);
    tool.box(frame, 0, 2.44, 0, 2.95, 0.16, 3.65);
    tool.tube(
      m.iron,
      [
        [0, 2.47, 0.62],
        [0, 3.03, 0.62],
        [0, 3.61, -0.26],
        [0, 4.62, -0.34],
      ],
      0.098,
      7,
    );
    for (const d of [-1, 1]) {
      tool.box(frame, d * 1.39, 0.34, 0, 0.084, 0.75, 3.5);
      if (!open) tool.box(pane, d * 1.39, 1.44, 0, 0.076, 1.57, 3.5);
      for (const h of [0.71, 1.09, 2.26]) tool.box(m.iron, d * 1.39, h, 0, 0.084, 0.05, 3.5);
      for (let i = 0; i < 4; i++)
        tool.pillar(m.iron, d * 1.39, 1.19, -1.73 + i * 1.15, 0.044, 0.044, 2.46, 6);
      if (!open) {
        tool.box(frame, 0, 0.34, 1.72 * d, 2.76, 0.74, 0.094);
        tool.box(pane, 0, 1.53, 1.72 * d, 2.76, 1.73, 0.085);
      }
    }
  };
  for (const dx of [0, 6.5]) {
    const pts = cable.path.filter((p, i) => i % 15 === 0).map((p) => place(p, dx, 4.62));
    g.tube(m.iron, pts, 0.064, 7);
  }
  for (let i = 80; i < 900; i += 157) {
    const p = cable.path[i],
      [x, y, z] = place(p, 6.5, 0);
    g.at(x, y, z, angles, () => carriage(g, false));
  }
  for (let i = 70; i < 904; i += 213) {
    const p = cable.path[i],
      [x, y, z] = place(p, 3.25, 0);
    const h = Math.max(7, y - height(x, z) + 7);
    g.at(x, y, z, angles, () => {
      g.pillar(m.prop, 0, 4 - h * 0.5, 0, 0.41, 0.33, h, 8);
      g.box(m.prop, 0, 4.35, 0, 8.35, 0.29, 0.52);
    });
  }
  function craft(tool, canopy = false) {
    tool.box(m.timber, 0, -0.16, 0, 2.94, 0.42, 7.46);
    for (const d of [-1, 1]) {
      tool.box(m.frame, d * 1.43, 0.18, 0, 0.113, 0.529, 7.38);
      if (canopy) {
        for (const k of [-1, 1]) {
          tool.pillar(m.timber, d * 1.3, 1.27, k * 2.72, 0.056, 0.049, 2.18, 6);
          tool.box(m.timber, 0, 0.56, k * 1.72, 2.85, 0.095, 0.43);
        }
        tool.sheet(m.tile, 11, 5, (u, v) => [
          d * 1.56 * u,
          2.35 + 0.81 * cos(u * PI * 0.5),
          6.56 * (v - 0.5),
        ]);
      }
      tool.tube(
        m.timber,
        [
          [d * 1.41, 0.43, -3.68],
          [d * 1.42, 0.33, 1.7],
          [d * 1.36, 0.54, 3.66],
        ],
        0.093,
        7,
        3,
      );
    }
    for (let j = -4; j <= 4; j++) tool.box(m.pineLight, 0, 0.043, j * 0.751, 2.73, 0.026, 0.735);
  }
  for (const [x, y, z, a] of [
    [4004, -130.6, 1871, 0.33],
    [4023, -130.6, 1931, 0.1],
    [4056, -130.6, 1922, 0.51],
    [-3781, 127, -936, 0.2],
  ])
    g.at(x, y, z, a, () => craft(g, true));
  g.flush('步云廊 · 双线索道与湖上木舟');
  let lift, skiff;
  if (typeof window !== 'undefined') {
    for (const i of [0, 1]) {
      const group = new T.Group(),
        tool = workshop(group);
      if (i) {
        craft(tool);
        skiff = group;
      } else {
        carriage(tool, true);
        lift = group;
      }
      tool.flush(i ? '乘船' : '乘索道');
      group.visible = false;
      scene.add(group);
    }
  }
  return {
    update(t) {
      ribbons.offset.y = -t * 0.92;
      rapids.offset.y = -t * 0.19;
      ripples.offset.x = t * 0.019;
    },
    ride(p, heading) {
      if (!skiff) return;
      const active = p && nearby(p.x, p.z)?.zone;
      lift.visible = active === 'cable';
      skiff.visible = active === 'boat';
      if (!lift.visible && !skiff.visible) return;
      const obj = lift.visible ? lift : skiff;
      obj.position.copy(p);
      obj.rotation.y = heading;
    },
  };
}
