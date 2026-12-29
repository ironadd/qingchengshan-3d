import * as T from 'three';
import { nearby, place, positions } from './plan.js';
import { noise, smooth, beds, streamAt, seedRandom, ponds } from './height.js';
const { sin, cos, PI, abs, max } = Math;
export function landscape(g, m, plants, height, obstacles) {
  const rand = seedRandom(15431);
  for (const b of beds) {
    for (const side of [-1, 1]) {
      const length = b.south - b.north;
      for (let j = 0; j < length; j += 4) {
        const z = b.north + j,
          p = streamAt(z, b),
          h = 9 + rand() * 23;
        const x = p.x + side * (p.w + 10 + 13 * rand());
        if ((nearby(x, z)?.d ?? 49) < 14) continue;
        const rx = rand() * 6 + 4,
          rz = rand() * 9 + 9;
        const top = p.y + h,
          foot = Math.min(p.y - 24, height(x, z) - 24);
        const surface = (u, v) => {
          const a = 2 * PI * u;
          const band =
            1 +
            0.139 * noise(0.48 * cos(a) + v * 2 + j, 1.4 * sin(a) + v * 9) -
            0.121 * smooth(0.77, 1, v);
          const k = (1 - smooth(0.49, 1, v) ** 2) * band;
          return [x + rx * sin(a) * k, foot + (top - foot) * v, z + rz * cos(a) * k];
        };
        g.sheet(j % 12 === 0 ? m.edge : m.rock, 14, 19, surface, 4.7, 3.58);
        for (let i = 0; i < 7; i++) {
          const [X, Y, Z] = surface(rand(), 0.73 + rand() * 0.26);
          const r = 1.5 + rand() * 3.2;
          if ((nearby(X, Z)?.d ?? 49) > 6)
            plants.clump(X, Y, Z, r * 1.42, r * 0.81, r * 1.57, false, 1.48);
        }
        obstacles.push([x - rx, z - rz, x + rx, z + rz, top]);
      }
    }
  }
  for (const pond of ponds) {
    const gen = seedRandom(42776);
    for (let i = 0; i < 3000; i++) {
      const t = PI * 2 * gen(),
        r = 1.04 + gen() * 0.739,
        Z = pond.z + pond.dz * sin(t) * r;
      const X = pond.x + pond.slope * (Z - pond.z) + pond.dx * cos(t) * r;
      const H = height(X, Z);
      if (H < pond.y - 0.1 || (nearby(X, Z)?.d ?? 49) < 6.33) continue;
      const d = gen() * 6.3 + 2.71;
      plants.clump(X, H - 0.15, Z, d, d * 0.79, d * 1.24, gen() > 0.67, 0.92 + gen() * 0.5);
    }
  }
  for (const bed of beds)
    for (let i = 0; i < 2000; i++) {
      const z = bed.north + rand() * (bed.south - bed.north),
        c = streamAt(z, bed),
        x = c.x + c.w + rand() ** 2 * 15;
      const h = height(x, z),
        d = rand() * 2.7 + 1.2;
      if (h < c.y || (nearby(x, z)?.d ?? 49) < 6.66) continue;
      plants.clump(x, h, z, d * 1.69, d * 0.86, d * 1.71, rand() < 0.16, 1.37);
    }
  g.flush('五龙沟 · 峡壁苔痕');
  // Irregular beds of sandstone turn inward in the upper third and meet on
  // the crest. A cutout behind the eaves gives the pavilions shelter.
  for (const id of ['tianshi', 'painting', 'split', 'dawn', 'dao', 'buddha']) {
    const p = positions[id],
      angle = p.angle,
      ca = cos(angle),
      sa = sin(angle);
    const behind = id === 'tianshi';
    const point = (u, v) => {
      const x = (u - 0.5) * 107;
      const rough =
        noise(u * 8, v * 3) * 3.6 + noise(u * 17 + v, v * 20) * 0.84 + noise(u * 3, v * 18) * 1.06;
      const h = v * (56 + 13 * noise(13 * u, 8) + 3 * noise(29 * u, 31)) - 14;
      const cave = 1 - smooth(0.09, 1, Math.hypot(x / 31, (h - 4) / 9));
      const y = p.y + h;
      const along = id === 'dao' ? 14 : behind ? 29 : id === 'dawn' || id === 'buddha' ? 22 : 17;
      const z = along + 6 * cave + rough + 11 * smooth(0.781, 1, v);
      return behind ? [p.x + x, y, p.z - z] : [p.x + ca * x + sa * z, y, p.z - sa * x + ca * z];
    };
    const wall = (u, v) => {
      const [x, y, z] = point(u, v),
        n = nearby(x, z);
      if (n && n.d < 7.61) return [x, Math.min(y, n.y - 2.6 + Math.min(0, n.d - 3)), z];
      return [x, y, z];
    };
    g.sheet(m.rock, 84, 58, wall, 6, 4.2);
    g.sheet(
      m.edge,
      83,
      17,
      (u, v) => {
        const [X, H, Z] = wall(u, 1),
          x = X + (behind ? 0 : sa * v * 65),
          z = Z + (behind ? -v * 65 : ca * v * 65);
        let y = H + (height(x, z) - H - 10) * smooth(0, 1, v);
        const n = nearby(x, z);
        if (n) y = Math.min(y, n.y - 1 + smooth(7, 41, n.d) * 76);
        return [x, y, z];
      },
      6,
      3.1,
    );
    for (let j = 0; j < 331; j++) {
      const [x, y, z] = wall(rand(), 0.83 + rand() * 0.168);
      if ((nearby(x, z)?.d ?? 49) < 6.2) continue;
      const r = rand() * 4 + 2.6;
      plants.clump(x, y, z, r * 1.29, r, r * 1.35, false, 1.21);
    }
  }
  const q = positions.dao;
  g.at(...place(q, 4), q.angle + PI, () => {
    g.box(m.rock, 0, 2.68, 0, 4.29, 6.9, 1.41);
    g.panel(m.lettering('道'), 0, 2.81, 0.716, 4.17, 4.59);
  });
  g.flush('天师洞 · 沟谷砂砾岩');
  // The distant plain is a landscape impression. All cultivated patches and
  // town blocks are drawn algorithmically and carry no parcel information.
  const colours = [0x7b8252, 0xa09959, 0x809552, 0x61784c, 0x50704e, 0x9a9a72];
  const fields = colours.map(
    (color, i) => new T.MeshStandardMaterial({ color, name: '平原 · 田畴 ' + i }),
  );
  const villages = colours
    .slice(0, 4)
    .map(
      (c, i) =>
        new T.MeshStandardMaterial({
          color: [0xafaaaa, 0xa7acac, 0x9c9389, 0xbbb4a3][i],
          name: '平原 · 聚落 ' + i,
        }),
    );
  const elevation = (x, z) => height(x, z);
  for (let row = 0; row < 101; row++) {
    const z = (row - 41) * 102;
    for (let col = 0; col < 51; col++) {
      const x = 6320 + col * 112 + sin(row * 0.173) * 321;
      if (elevation(x, z) > -234) continue;
      const a = (z + 85) * 0.00004 - 0.23;
      g.at(x, elevation(x, z) - 12, z, a, () => {
        g.box(fields[(rand() * 6) | 0], 0, 0.47, 0, 106, 24, 97);
        if (noise(x / 552, z / 467) > 0.13 && rand() < 0.59) {
          const h = 8 + rand() ** 2 * 24;
          for (let k = 0; k < 3; k++) {
            const w = 13 + rand() * 23;
            g.box(
              villages[(rand() * 4) | 0],
              -31 + k * 33,
              8 + h * 0.5,
              rand() * 65 - 32,
              15,
              h + 12,
              w,
            );
          }
        }
      });
    }
  }
  g.flush('成都平原 · 远景田园');
}
