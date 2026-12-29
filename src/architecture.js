import { sides } from './geometry.js';
import { sections, positions, place, nearby, town } from './plan.js';
import { seedRandom } from './height.js';
const { sin, cos, abs, PI } = Math;
function plaque(g, m, name, x, y, z, w, h) {
  g.box(m.frame, x, y, z, w + 0.12, h + 0.11, 0.094);
  g.panel(m.lettering(name, 'plaque'), x, y, z + 0.049, w, h);
}
function roof(g, m, w, d, y, rise) {
  // Swept tiled eaves with raised corners, individual roll tiles and end caps.
  for (const side of sides) {
    const line = (u, v) => {
      const sweep = Math.pow(Math.abs(u * 2 - 1), 4);
      return [
        (u - 0.5) * w,
        y + rise * (1 - v) ** 1.55 + 0.31 * sweep * v ** 2,
        side * v * d * 0.5,
      ];
    };
    g.sheet(m.tile, 24, 7, (u, v) => line(side === 1 ? 1 - u : u, v), w, d * 0.5);
    const count = Math.round(w / 0.23);
    for (let i = 0; i <= count; i++) {
      const p = Array.from({ length: 6 }, (_, j) => line(i / count, j / 5));
      g.tube(i % 4 ? m.cap : m.tile, p, 0.051, 5);
    }
    g.tube(
      m.timber,
      Array.from({ length: 17 }, (_, i) => line(i / 16, 1)),
      0.106,
      7,
    );
    for (const x of sides)
      g.tube(
        m.cap,
        Array.from({ length: 8 }, (_, i) => line((x + 1) / 2, i / 7)),
        0.126,
      );
  }
  g.tube(
    m.cap,
    [
      [-w * 0.55, y + rise + 0.44, 0],
      [-w * 0.485, y + rise + 0.09, 0],
      [w * 0.485, y + rise + 0.09, 0],
      [w * 0.55, y + rise + 0.44, 0],
    ],
    0.155,
    9,
  );
}
function inn(g, m, name, w, d, H, lamps) {
  const W = w / 2,
    D = d / 2;
  for (const side of sides) {
    for (let j = 0; j <= 4; j++) {
      const x = (j / 4 - 0.5) * w;
      if (abs(x) < 1.9) continue;
      g.pillar(m.lacquer, x, H * 0.5, side * D, 0.15, 0.131, H);
      g.pillar(m.stoneRail, x, 0.19, side * D, 0.245, 0.203, 0.42);
      for (const dir of sides) {
        g.box(m.timber, x + dir * 0.24, H - 0.44, side * D, 0.82, 0.13, 0.15, dir * 0.72);
      }
    }
    g.box(m.timber, 0, H - 0.14, side * D, w + 0.8, 0.31, 0.29);
    g.box(m.timber, side * W, H - 0.14, 0, 0.28, 0.26, d + 0.65);
    g.box(m.timber, side * W, 0.55, 0, 0.43, 0.095, d - 0.3);
    g.box(m.lacquer, side * W, 0.24, 0, 0.24, 0.52, d - 0.4);
    g.box(m.timber, side * W, 1.04, 0, 0.14, 0.14, d);
    g.box(m.frame, side * W, H - 0.5, 0, 0.26, 0.39, d);
    for (let j = 0; j < d; j += 1.24)
      g.pillar(m.lacquer, side * W, 0.78, j - D, 0.049, 0.049, 0.52, 6);
    g.tube(
      m.iron,
      [
        [side * (W - 0.54), H - 0.1, D + 0.26],
        [side * (W - 0.54), H - 0.48, D + 0.26],
      ],
      0.022,
    );
    const x = side * (W - 0.54),
      z = D + 0.26;
    g.oval(lamps, x, H - 0.77, z, 0.246, 0.34, 0.246);
    for (const dir of sides) g.pillar(m.brass, x, H - 0.77 + 0.317 * dir, z, 0.144, 0.144, 0.071);
    g.pillar(m.lacquer, x, H - 1.23, z, 0.028, 0.068, 0.29);
  }
  if (w > 10) {
    for (const s of sides) {
      g.box(m.plaster, s * (W - 1), H * 0.46, 0, 2, H * 0.92, d);
      g.box(m.glass, s * (W - 1), 1.91, D + 0.05, 1.65, 1.4, 0.09);
      for (let i = 0; i < 6; i++) {
        g.box(m.frame, s * (W - 0.23 - 0.31 * i), 1.91, D + 0.12, 0.05, 1.52, 0.07);
      }
    }
  }
  roof(g, m, w + 1.84, d + 2.5, H + 0.03, 1.73);
  plaque(g, m, name, 0, H - 0.42, D + 0.22, Math.min(4.6, w * 0.49), 0.79);
}

function terrace(g, m, p, w, d, depth = 3) {
  g.at(p.x, p.y, p.z, 0, () => {
    g.box(m.base, 0, -depth / 2 - 0.18, 0, w, depth, d);
    if (w > 26) {
      const n = Math.round(w / 1.8),
        t = Math.round(d / 1.25);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < t; j++)
          g.box(
            m.paving[(i + 3 * j + Math.floor((j * i) / 17)) % 4],
            ((i + 0.5) / n - 0.5) * w,
            -0.124,
            ((j + 0.5) / t - 0.5) * d,
            w / n - 0.016,
            0.19,
            d / t - 0.018,
          );
      return;
    }
    for (let i = -5; i <= 5; i++)
      g.box(m.paving[(Math.abs(i) + 1) % 3], (i * w) / 11, -0.124, 0, w / 11 - 0.021, 0.19, d);
  });
}

export function architecture(g, m, lights) {
  const rand = seedRandom(1663);

  const fork = (p) =>
    p.zone === 'gate' ||
    (p.zone === 'palace' && p.x > 3558) ||
    (p.zone === 'summit' && p.z < 1400) ||
    [
      positions.stone,
      positions.taian,
      positions.moon,
      positions.quanzhen,
      positions.fork,
      positions.valley,
      positions.tianshi,
      positions.green,
      positions.wharf,
      positions.village,
      positions.temple,
      positions.cloud,
      positions.upper,
      positions.lower,
      positions.painting,
      positions.lions,
    ].some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 13);
  for (const { zone, path } of sections) {
    if (zone === 'cable' || zone === 'boat') continue;
    const sea = zone === 'fei' || zone === 'gorge';
    let k = 0,
      depth = 0;
    const title = path[0].label;
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1],
        q = path[i],
        a = place(p, -p.w),
        b = place(p, p.w);
      const at = (f, h) => [f[0], h, f[2]];
      const c = place(q, q.w),
        d = place(q, -q.w);
      const mat = m.paving[i % 4];
      const h = (p.y + q.y) * 0.5,
        h2 = i === path.length - 1 ? q.y : (q.y + path[i + 1].y) * 0.5;
      let width = 0;
      if (zone === 'gate' && p.z > 2839 && p.z < 2851) width = 8;
      if (zone === 'palace' && p.z > 1056 && p.z < 1066 && p.x > 3590) width = 11;
      if (zone === 'summit' && p.z > 1372 && p.z < 1396) width = 7.5;
      if (width) {
        g.box(mat, p.x, h - 1.52, (p.z + q.z) * 0.5, width * 2, 3.04, abs(q.z - p.z) + 0.022);
        g.box(m.base, p.x, h - 0.063, p.z + 0.006, width * 2, 0.12, 0.026);
        continue;
      }
      g.quad(mat, at(a, h), at(b, h), at(c, h), at(d, h), p.w, 0.68);
      if (abs(h2 - h) > 0.003) g.quad(m.base, at(d, h), at(c, h), at(c, h2), at(d, h2), 1, 0.17);
      for (const [u, v] of [
        [b, c],
        [d, a],
      ])
        g.quad(m.base, at(u, h), at(v, h), at(v, v[1] - 0.69), at(u, u[1] - 0.69), 0.56, 0.55);
      if (sea)
        g.quad(m.base, at(a, p.y - 0.69), at(d, q.y - 0.69), at(c, q.y - 0.69), at(b, p.y - 0.69));
    }
    g.flush(title + ' · 路面');
    for (let i = 1; i < path.length; i++) {
      const p = path[i];
      if (p.s - depth > 5.5 && (sea || (zone === 'palace' && p.y < 14))) {
        depth = p.s;
        for (const side of sides)
          g.tube(
            m.base,
            [place(p, side * (p.w - 0.28), -0.49), place(p, side * (p.w - 0.28), -13)],
            0.184,
            6,
          );
        if (sea) g.tube(m.timber, [place(p, -1, -0.64), place(p, -1, -3.61)], 0.21, 6);
      }
      if (p.s - path[k].s < (sea ? 3.1 : 4.9) && i !== path.length - 1 && !p.id) continue;
      const from = k,
        q = path[k];
      k = i;
      if (fork(p) || fork(q)) continue;
      if (
        zone === 'summit' &&
        p.y > 198 &&
        p.y < 235 &&
        Math.abs(Math.sin(p.angle - q.angle)) > 0.204
      )
        continue;
      for (const side of sides) {
        const x = p.w - 0.107;
        const rail = zone === 'palace' ? m.stoneRail : sea ? m.frame : m.timber;
        const [X, Y, Z] = place(p, side * x);
        g.pillar(rail, X, Y + 0.506, Z, 0.079, 0.063, 1.17, 6);
        g.pillar(m.base, X, Y + 0.087, Z, 0.113, 0.109, 0.189, 6);
        for (const y of [0.31, 1.07])
          g.tube(rail, [place(q, side * x, y), place(p, side * x, y)], y > 0.6 ? 0.056 : 0.035, 5);
        if (sea) {
          const mid = path[(i + from) >> 1];
          g.tube(
            rail,
            [
              place(q, side * x, 0.54),
              place(mid, side * x, 0.44 + 0.42 * rand()),
              place(p, side * x, 0.73),
            ],
            0.032,
            4,
          );
          g.tube(rail, [place(mid, side * x, 0.44), place(mid, side * x, 1.08)], 0.035, 4);
        }
      }
      if (p.id && p.s > 18 && path.at(-1).s - p.s > 12) {
        const [x, y, z] = place(p, p.w + 0.07);
        g.at(x, y, z, p.angle + PI, () => {
          g.box(m.frame, 0, 0.77, 0, 0.147, 1.7, 0.14);
          plaque(g, m, p.label, 0, 1.51, 0, 1.61, 0.47);
          g.box(m.cap, 0, 1.821, 0, 1.89, 0.105, 0.35);
        });
      }
    }
    g.flush(title + ' · 仿枝栏杆与里程牌');
  }

  function house(name, x, y, z, angle, w, d, H, secondary = false) {
    g.at(x, y, z, angle, () => {
      g.box(m.base, 0, -1.82, 0, w + 2.6, 4, d + 1.6);
      g.box(m.plaster, 0, H * 0.5, 0, w, H, d);
      let n = Math.max(3, Math.floor(w / 2.9) | 1);
      for (let i = 0; i < n; i++) {
        const X = ((i + 0.5) / n - 0.5) * w;
        g.box(m.timber, X, H * 0.47, d * 0.5 + 0.04, w / n - 0.26, H * 0.84, 0.14);
        g.box(m.glass, X, H * 0.51, d * 0.5 + 0.13, w / n - 0.53, H * 0.43, 0.045);
        for (let j = 1; j < 9; j++)
          g.box(
            m.lacquer,
            X + (j / 9 - 0.5) * (w / n - 0.53),
            H * 0.51,
            d * 0.5 + 0.16,
            0.043,
            H * 0.46,
            0.04,
          );
        for (let j = 0; j < 6; j++)
          g.box(m.frame, X, H * (0.29 + j * 0.089), d * 0.5 + 0.17, w / n - 0.56, 0.044, 0.04);
      }
      for (let i = 0; i <= n; i++) {
        const X = (i / n - 0.5) * w;
        g.pillar(m.lacquer, X, H * 0.5, d * 0.5 + 0.76, 0.145, 0.139, H);
        g.pillar(m.stoneRail, X, 0.28, d * 0.5 + 0.76, 0.252, 0.24, 0.31);
      }
      g.box(m.timber, 0, H - 0.13, d * 0.5 + 0.76, w + 0.61, 0.33, 0.47);
      roof(g, m, w + 2.9, d + 3.71, H, secondary ? 2.74 : 1.74);
      if (secondary) {
        g.box(m.frame, 0, H + 1.31, 0, w - 4, 2.85, d - 3);
        for (const s of sides) g.box(m.lacquer, 0, H + 2.41, s * (d - 3) * 0.5, w - 3, 0.61, 0.31);
        roof(g, m, w + 1, d + 1.8, H + 2.61, 3.66);
      }
      if (name) plaque(g, m, name, 0, H - 0.56, d * 0.5 + 1.14, 4.11, 1.03);
    });
  }

  const coat = (orig, name, color) => {
    const mat = orig.clone();
    mat.name = name;
    mat.color.set(color);
    return mat;
  };
  const ink = coat(m.timber, '乌木', 0x302728),
    tea = coat(m.lacquer, '暗朱', 0x761d18),
    crown = coat(m.brass, '鎏金檐饰', 0xe9ae5d),
    tile = coat(m.tile, '筒瓦', 0x393a36),
    vermilion = coat(m.plaster, '红土墙', 0xb54c34),
    green = coat(m.cap, '孔雀釉', 0x358c89),
    red = coat(m.lacquer, '红灯罩', 0xd22914);
  function script(text, x, y, z, w, h) {
    g.box(ink, x, y, z, w + 0.11, h + 0.11, 0.114);
    g.panel(m.lettering(text, 'plaque', true), x, y, z + 0.065, w, h);
  }
  function lantern(x, y, z, r) {
    g.at(x, y, z, 0, () => {
      g.oval(red, 0, 0, 0, r, r * 0.91, r);
      g.oval(lights, 0, 0, 0, 0.81 * r, 0.943 * r, 0.81 * r);
      for (let k = 0; k < 10; k++) {
        const a = (k * PI) / 5;
        g.tube(
          crown,
          Array.from({ length: 9 }, (_, i) => {
            const b = (i * PI) / 8;
            return [r * sin(b) * cos(a), 0.91 * r * cos(b), r * sin(b) * sin(a)];
          }),
          0.013,
          4,
        );
      }
      for (const d of sides) g.pillar(crown, 0, d * r * 0.89, 0, r * 0.46, r * 0.43, 0.127, 9);
      g.pillar(ink, 0, r * 1.44, 0, 0.026, 0.026, r, 6);
      g.pillar(crown, 0, -1.38 * r, 0, r * 0.1, r * 0.19, r * 0.84, 6);
    });
  }
  // Every tiled facet rises into a recessed inner roof. Edge tangents of
  // adjacent faces meet at the same hip so the eave never opens at a corner.
  function eaves(n, r, y, rise, ratio, sweep, detail = true, beasts = false) {
    const W = r * Math.tan(PI / n);
    for (let j = 0; j < n; j++)
      g.at(0, 0, 0, (j * PI * 2) / n, () => {
        const edge = (u, v) => {
          const d = 1 - (1 - ratio) * v,
            t = u * 2 - 1;
          return [t * W * d, y + rise * v ** 1.57 + sweep * abs(t) ** 3.8 * (1 - v) ** 1.6, r * d];
        };
        g.sheet(tile, 18, 8, edge, W, rise * 1.42);
        const count = Math.max(8, Math.round((2 * W) / (detail ? 0.216 : 0.396)));
        for (let k = 0; k <= count; k++) {
          const p = edge(k / count, 0);
          g.tube(
            k % 2 ? m.tile : m.cap,
            Array.from({ length: 6 }, (_, i) => edge(k / count, i * 0.2)),
            0.055,
            5,
          );
          if (detail)
            g.oval(k % 4 ? m.cap : crown, p[0], p[1], p[2] + 0.052, 0.072, 0.075, 0.069, 0, 6, 4);
        }
        for (let k = 0; k < 2; k++) {
          const rail = Array.from({ length: 19 }, (_, i) => {
            const v = edge(i / 18, 0);
            v[1] -= 0.107 + k * 0.136;
            return v;
          });
          g.tube(k ? tea : ink, rail, k ? 0.104 : 0.083, 6);
        }
        const hip = Array.from({ length: 12 }, (_, i) => {
          const p = edge(0, i / 11);
          p[1] += 0.083;
          return p;
        });
        g.tube(beasts ? green : crown, hip, 0.115, 6);
        const [X, Y, Z] = edge(0, 0);
        g.tube(
          beasts ? tea : crown,
          [
            [X * 0.93, Y - 0.06, Z * 0.93],
            [X, Y + 0.1, Z],
            [X * 1.035, Y + 0.3, Z * 1.035],
            [X * 1.04, Y + 0.5, Z * 1.04],
          ],
          [0.175, 0.143, 0.089, 0.021],
          7,
          2,
        );
        if (beasts) {
          for (let i = 0; i < 3; i++) {
            const [x, h, z] = edge(0, i * 0.118 + 0.114);
            g.oval(i === 1 ? crown : green, x, h + 0.28, z, 0.144, 0.153, 0.174);
            g.tube(
              tea,
              [
                [x, h + 0.28, z],
                [x - 0.13, h + 0.47, z + 0.08],
                [x - 0.077, h + 0.667, z + 0.04],
              ],
              [0.085, 0.061, 0.017],
              6,
            );
          }
        }
      });
  }
  function balustrade(y, z, W) {
    g.box(tea, 0, y + 0.95, z, W, 0.109, 0.13);
    g.box(ink, 0, y + 0.21, z, W, 0.19, 0.19);
    const n = Math.ceil(W / 0.36);
    for (let j = 0; j <= n; j++)
      g.pillar(tea, (j / n - 0.5) * W, y + 0.52, z, 0.039, 0.039, 0.84, 6);
  }
  function wall(x, y, z, w) {
    g.at(x, y, z, 0, () => {
      const edge = (u) => 2.71 + 0.28 * sin(u * 6 * PI - 0.7);
      g.sheet(vermilion, 49, 2, (u, v) => [(u - 0.5) * w, edge(u) * v, 0], w, 3);
      g.tube(
        tile,
        Array.from({ length: 51 }, (_, i) => [(i / 50 - 0.5) * w, edge(i / 50), 0]),
        0.152,
        8,
      );
      g.box(m.base, 0, 0.19, 0, w, 0.41, 0.54);
    });
  }
  function lion(x, y, z, mat) {
    g.at(x, y, z, 0, () => {
      g.box(m.base, 0, 0.38, 0, 1.44, 0.892, 1.58);
      g.box(m.stoneRail, 0, 0.76, 0, 1.52, 0.117, 1.68);
      g.oval(mat, 0, 1.26, -0.19, 0.48, 0.66, 0.61);
      g.oval(mat, 0, 1.82, 0.16, 0.524, 0.511, 0.467);
      for (let i = 0; i < 14; i++) {
        const t = (i * PI) / 7;
        g.oval(mat, 0.47 * cos(t), 1.873 + 0.477 * sin(t), 0.051, 0.178, 0.199, 0.218);
      }
      for (const d of sides) {
        g.oval(ink, d * 0.182, 1.876, 0.619, 0.053, 0.049, 0.043);
        g.tube(
          mat,
          [
            [d * 0.063, 1.95, 0.599],
            [d * 0.212, 1.99, 0.586],
            [d * 0.34, 2.031, 0.481],
          ],
          [0.052, 0.061, 0.029],
          6,
          3,
        );
        g.pillar(mat, d * 0.231, 1.139, 0.323, 0.155, 0.137, 0.669);
        g.oval(mat, d * 0.236, 0.916, 0.454, 0.193, 0.124, 0.232);
      }
      g.oval(mat, 0, 1.756, 0.598, 0.321, 0.151, 0.148);
      g.oval(ink, 0, 1.824, 0.7, 0.124, 0.068, 0.089);
    });
  }
  terrace(g, m, { x: 4555, y: -244, z: 2888 }, 54, 76, 4);
  terrace(g, m, { x: 4555, y: -241, z: 2827 }, 24, 24, 6);
  for (const dir of sides) {
    g.at(4555 + dir * 8.8, -244, 2855.3, 0, () => {
      g.box(m.base, 0, -0.54, 0, 3.68, 1.27, 5.81);
      g.box(tea, 0, 0.077, 0, 3.44, 0.4, 5.24);
      for (const s of sides) {
        for (const e of sides) g.pillar(ink, s * 1.318, 1.817, e * 2.28, 0.098, 0.091, 3.47);
        lantern(s * 1.03, 2.442, 2.42, 0.389);
      }
      roof(g, m, 4.24, 6.01, 3.46, 1.24);
    });
    for (let j = 0; j < 6; j++) {
      const z = 2849 - j * 1.83;
      g.pillar(m.stoneRail, 4555 + dir * 7.77, -243.31 + j * 0.5, z, 0.157, 0.144, 1.63);
      if (j > 0)
        g.tube(
          m.base,
          [
            [4555 + dir * 7.77, -242.68 + (j - 1) * 0.5, z + 1.83],
            [4555 + dir * 7.77, -242.68 + j * 0.5, z],
          ],
          0.089,
          7,
        );
    }
  }
  g.at(4555, -244, 2871, 0, () => {
    for (const s of sides) {
      wall(s * 16, 0, 0, 19);
      for (const k of sides)
        for (const i of [2.46, 6.41]) {
          const x = s * i,
            z = 2.83 * k;
          g.pillar(ink, x, 2.62, z, 0.208, 0.183, 5.39);
          g.pillar(m.base, x, 0.181, z, 0.31, 0.29, 0.389);
          for (const d of sides) {
            g.box(ink, x + d * 0.46, 4.33, z, 0.135, 1.27, 0.174, d * 0.78);
            g.box(green, x + d * 0.19, 4.393, z, 0.131, 0.688, 0.122, d * 0.32);
          }
        }
      lantern(4.43 * s, 3.379, 2.38, 0.63);
      g.at(4.64 * s, 0, 0, 0, () => eaves(4, 3.126, 4.41, 1.58, 0.14, 0.77, true, true));
      g.box(ink, 4.47 * s, 4.58, 2.85, 4.19, 0.362, 0.252);
      script(s < 0 ? '青城天下幽' : '大道本自然', s * 2.465, 2.38, 3.052, 0.354, 3.29);
      g.box(ink, 2.34 * s, 6.08, 2.39, 0.264, 3.19, 0.226);
      g.box(ink, 0, 4.368, s * 2.83, 5.24, 0.361, 0.263);
      for (let j = 0; j < 8; j++) {
        const X = (j - 3.5) * 0.532;
        g.box(ink, X, 4.92, 2.89, 0.068, 0.94, 0.091, s * 0.687);
      }
    }
    g.box(ink, 0, 6.019, 0, 4.93, 3.19, 4.77);
    g.box(ink, 0, 6.334, 2.994, 4.47, 1.843, 1.27);
    plaque(g, m, '山城青', 0, 6.334, 3.641, 4.15, 1.739);
    eaves(4, 3.55, 7.216, 1.97, 0.098, 1.07, true, true);
    eaves(4, 2.11, 8.781, 1.11, 0.097, 0.823, false, true);
    g.pillar(crown, 0, 10.1, 0, 0.375, 0.021, 1.43, 8);
    for (let j = 0; j < 5; j++)
      g.oval(
        j % 2 ? tea : green,
        0,
        9.49 + j * 0.224,
        0,
        0.51 - j * 0.079,
        0.139,
        0.51 - j * 0.079,
      );
  });
  const petals = [0xdf8132, 0xffb71e, 0x983d73, 0xd93628].map((c, i) =>
    coat(m.plaster, '花瓣 ' + i, c),
  );
  for (const side of sides) {
    for (let j = 0; j < 6; j++) {
      const x = 4555 + side * (6.7 + j * 1.3),
        z = 2879 + 6.87 * j;
      g.at(x, -244, z, -side * 0.17, () => {
        g.box(tea, 0, 0.326, 0, 2.6, 0.671, 1.41);
        for (const y of [0.147, 0.506]) g.box(vermilion, 0, y, 0, 2.69, 0.073, 1.5);
        for (let i = 0; i < 77; i++) {
          const X = rand() * 2.42 - 1.21,
            Z = rand() * 1.21 - 0.61,
            H = 0.72 + rand() * 0.28;
          g.oval(m.shrub, X, H - 0.157, Z, 0.163, 0.212, 0.16, rand() - 0.5, 6, 4);
          g.oval(
            petals[(j + Math.floor(rand() * 1.36)) % 4],
            X,
            H + 0.022,
            Z,
            0.109,
            0.097,
            0.111,
            rand() - 0.5,
            5,
            4,
          );
        }
      });
    }
    house('', 4555 + 19 * side, -244, 2868, 0, 12.6, 6, 4.19);
  }
  house('建福宫', 4655, -247, 2960, 0, 21, 11.6, 5.66, true);
  g.flush('青城山门 · 青瓦与传檐');

  terrace(g, m, { x: 3260, y: 253, z: 1339 }, 62, 66, 18);
  g.at(3260, 253, 1336, 0, () => {
    g.pillar(m.base, 0, 0.34, 0, 13.8, 13.43, 0.72, 8);
    for (let k = 0; k < 6; k++) {
      const H = k === 0 ? 6.1 : 4.4,
        y = k === 0 ? 0.69 : 6.79 + (k - 1) * 4.4,
        r = 10.3 - k * 0.899,
        W = 2 * r * Math.tan(PI / 8);
      for (let i = 0; i < 8; i++)
        g.at(0, y, 0, (i * PI) / 4, () => {
          g.box(tea, 0, H * 0.49, r - 0.86, W, H, 0.47);
          g.box(ink, 0, H * 0.56, r - 0.56, W * 0.84, H * 0.62, 0.23);
          for (let j = 0; j < 12; j++)
            g.box(tea, W * (j / 11 - 0.5) * 0.81, H * 0.55, r - 0.401, 0.061, H * 0.64, 0.078);
          for (const d of sides) {
            g.pillar(tea, d * (W * 0.5 - 0.227), H * 0.492, r, 0.196, 0.176, H, 8);
            g.box(ink, d * (W * 0.5 - 0.41), H - 0.77, r, 0.79, 0.11, 0.116, d * 0.81);
            g.box(tea, d * (W * 0.5 - 0.41), H - 0.52, r, 0.75, 0.171, 0.171);
          }
          g.box(ink, 0, H - 0.27, r, W + 0.39, 0.553, 0.42);
          g.box(tea, 0, H - 0.566, r, W + 0.39, 0.093, 0.476);
          if (k) balustrade(0.18, r + 0.47, W);
          if (i === 0) {
            plaque(
              g,
              m,
              ['大道无私', '道法自然', '上善若水', '道炁长存', '天一门', '灵虚宝殿'][k],
              0,
              H - 1.42,
              r + 0.236,
              W * 0.57,
              0.983,
            );
          }
        });
      eaves(8, r + 2.3, H + y, k === 5 ? 4.18 : 1.54, k === 5 ? 0.013 : 0.62, 0.86, true, k === 0);
    }
    g.pillar(crown, 0, 33.72, 0, 0.292, 0.027, 2.52, 8);
    for (let i = 0; i < 5; i++)
      g.oval(
        i % 2 ? tile : crown,
        0,
        32.9 + i * 0.272,
        0,
        0.65 - i * 0.104,
        0.171,
        0.65 - i * 0.104,
      );
    g.at(0, 0, 12.26, 0, () => {
      for (const s of sides)
        for (const x of [3.28, 6.08]) {
          g.pillar(tea, x * s, 2.1, 1.91, 0.196, 0.182, 4.31);
          g.pillar(m.base, x * s, 0.33, 1.91, 0.31, 0.26, 0.71);
        }
      roof(g, m, 14.81, 6.4, 4.21, 1.66);
      g.box(tea, 0, 4.61, 2.04, 6.71, 2.18, 0.71);
      plaque(g, m, '閣君老', 0, 4.58, 2.443, 5.32, 1.428);
      roof(g, m, 8.36, 6.02, 5.73, 1.5);
      for (const s of sides) lantern(s * 4.52, 3.1, 2.06, 0.451);
    });
    for (let j = 0; j < 5; j++)
      g.box(m.stoneRail, 0, 0.683 - j * 0.145, 14.56 + 0.368 * j, 13.1, 0.153, 0.392);
    for (const side of sides) {
      g.at(side * 30, 0, 0, 0, () => {
        for (let i = 0; i < 25; i++) {
          if (side === 1 && (i > 19 || i < 6)) continue;
          const z = -31 + i * 2.28;
          g.pillar(m.stoneRail, 0, 0.51, z, 0.128, 0.116, 1.126, 8);
          g.oval(m.stoneRail, 0, 1.125, z, 0.157, 0.241, 0.157);
          if (i < 24)
            for (const h of [0.267, 0.96]) g.box(m.stoneRail, 0, h, z + 1.14, 0.164, 0.153, 2.28);
        }
      });
      lion(side * 5.71, 0, 18.36, m.base);
    }
  });
  for (const side of sides) {
    house('', 3260 + 19 * side, 253, 1322, 0, 8, 7.64, 3.56);
    const X = 3260 + side * 20;
    for (let i = 0; i < 6; i++) {
      const z = 1336 + i * 2.55;
      g.pillar(m.base, X, 253.6, z, 0.382, 0.296, 1.24);
      g.oval(m.shrub, X, 254.51, z, 0.669, 0.862, 0.843);
    }
  }
  g.flush('青城第一峰 · 老君阁');

  function portal(w, H, dx, label, l1, l2) {
    const r = w * 0.258,
      h = r * 0.98,
      D = dx * 0.5;
    for (const s of sides) {
      const x = s * (w * 0.5 + r) * 0.5;
      g.box(vermilion, x, H * 0.5, 0, w * 0.5 - r, H, dx);
      g.box(tea, x, 0.29, D + 0.012, w * 0.5 - r + 0.12, 0.18, 0.334);
      g.box(tea, x, h, D + 0.011, w * 0.5 - r + 0.13, 0.16, 0.291);
      g.box(tea, s * (w * 0.5 - 0.121), H * 0.5, D + 0.04, 0.264, H + 0.271, 0.29);
      script(s < 0 ? l1 : l2, s * (r + 0.429), 0.339 * H, D + 0.172, 0.535, 0.58 * H);
    }
    const arch = (u) =>
      h +
      0.92 * Math.sqrt(Math.max(0, r * r - (2 * u - 1) ** 2 * r * r)) +
      0.154 * (1 - abs(2 * u - 1));
    g.sheet(tea, 42, 1, (u, v) => [(u - 0.5) * r * 2, arch(u), (v - 0.5) * dx], 4, 2);
    for (const s of sides) {
      g.sheet(
        vermilion,
        42,
        3,
        (u, v) => [(u - 0.5) * r * 2, arch(u) * (1 - v) + H * v, s * D],
        3,
        3,
      );
      g.tube(
        tea,
        Array.from({ length: 43 }, (_, i) => [r * (i / 21 - 1), arch(i / 42), s * D]),
        0.106,
        8,
      );
    }
    plaque(g, m, label, 0, H * 0.779, D + 0.143, w * 0.592, H * 0.185);
    g.box(tea, 0, H - 0.113, 0, w + 0.32, 0.227, dx + 0.31);
    roof(g, m, w + 1.12, dx + 1.62, H + 0.096, H * 0.175);
  }
  terrace(g, m, { x: 3596, y: 180.82, z: 1037 }, 52, 38, 9);
  terrace(g, m, { x: 3596, y: 178, z: 1072 }, 30, 15, 5);
  g.at(3596, 180.82, 1050, 0, () => {
    portal(9.2, 7.38, 4.4, '宮清上', '千古丹心昭日月', '一门清气护山川');
    g.box(vermilion, 0, 8.18, 0, 5.88, 1.63, 4.5);
    for (const x of [-2.81, 2.81]) g.box(tea, x, 8.064, 2.29, 0.357, 1.93, 0.294);
    roof(g, m, 6.91, 5.36, 9.03, 1.06);
    for (const d of sides) {
      g.at(d * 7.61, 0, 0.94, -d * 0.27, () =>
        portal(6.36, 5.53, 3.64, d < 0 ? '闕臺瑤' : '門圃玄', '松风声入座', '山月照无尘'),
      );
      lion(d * 6.3, -2.82, 16.23, tea);
    }
  });
  for (const side of sides) {
    house('', 3596 + side * 16, 180.82, 1049, 0, 10, 6, 5.1);
    house('', 3596 + side * 16, 180.82, 1033, (-side * PI) / 2, 18, 6, 4.3);
  }
  house('三清殿', 3596, 180.82, 1021, 0, 20, 10.2, 5.66, true);
  g.at(3596, 180.82, 1029.5, 0, () => {
    g.turn(m.iron, [
      [0.01, 0.06],
      [0.88, 0.071],
      [0.504, 0.47],
      [0.61, 1.2],
      [1.39, 1.6],
      [1.42, 1.75],
      [0.01, 1.75],
    ]);
    for (let i = -4; i <= 4; i++) g.pillar(tea, i * 0.19, 2.1, 0, 0.029, 0.023, 0.88);
    for (const d of sides)
      for (let j = 0; j < 3; j++) {
        const x = d * 3.19;
        g.pillar(m.iron, x, 1 + j * 1.2, 0, 0.42, 0.313, 1.26, 8);
        g.pillar(m.iron, x, 1.5 + j * 1.2, 0, 0.83, 0.21, 0.447, 6);
      }
  });
  g.flush('上清宫 · 三拱山门与古殿');
  const shelters = [
    ['painting', '天然图画'],
    ['ancestor', '祖师殿'],
    ['village', '又一村'],
    ['sight', '四望观'],
    ['ciyun', '慈云阁'],
    ['stockade', '白云古寨'],
  ];
  for (const [id, title] of shelters) {
    const p = positions[id];
    terrace(g, m, id === 'ancestor' ? { ...p, x: p.x + 10 } : p, 10, 9, 7);
    g.at(p.x + (id === 'ancestor' ? 10 : 0), p.y, p.z, p.angle + PI / 2, () => {
      inn(g, m, title, 8.56, 5.49, 3.74, lights);
      if (id === 'painting') eaves(4, 3.25, 5, 1.52, 0.07, 0.93, true, true);
    });
  }
  for (const [id, title, scale] of [
    ['tianshi', '古常道观', 1],
    ['cloud', '白云寺', 1],
    ['temple', '泰安寺', 0.92],
  ]) {
    const p = positions[id];
    terrace(g, m, { ...p, z: p.z - 6 }, 49, 37, 6);
    house(title, p.x, p.y, p.z - 21, 0, 22 * scale, 10, 6.15, true);
    for (const s of sides) {
      if (s === 1 || id === 'cloud')
        house('', p.x + s * 15, p.y, p.z - 8, (-s * PI) / 2, 14, 6, 4.27);
      g.at(p.x + s * 10.71, p.y, p.z - 2.1, 0, () => {
        g.turn(m.iron, [
          [0.02, 0],
          [0.715, 0.04],
          [0.356, 0.73],
          [0.61, 1.34],
          [0.041, 1.45],
        ]);
        lantern(0, 1.94, 0, 0.423);
        eaves(4, 0.723, 2.362, 0.519, 0.063, 0.279, false);
      });
    }
  }
  for (const [id, title] of [
    ['quanzhen', '全真观'],
    ['dawn', '朝阳洞'],
    ['buddha', '洞天佛地'],
  ]) {
    const p = positions[id],
      a = p.angle;
    const [x, y, z] = place(p, 16, -0.61);
    house(title, x, y, z, a + PI, 15, 8, 4.94);
  }
  for (let j = 0; j < 27; j++) {
    const p = positions.street;
    const x = p.x + (j - 8) * 9.82,
      side = j % 2 ? -1 : 1;
    const z = -101 + (x - p.x) * 0.366 + side * 16;
    if ((nearby(x, z)?.d ?? 49) < 11) continue;
    const front = side < 0 ? -0.34 : PI - 0.34,
      level = p.y + (p.x - x) * 0.073;
    house(j % 5 === 0 ? '茶舍' : '', x, level, z, front, 15.1, 8.61, 5.34 + rand(), j % 4 === 1);
    g.at(x, level, z, front, () => {
      g.box(m.base, 0, -5.67, 0, 15.36, 9.43, 9.47);
      for (const ix of sides) {
        lantern(ix * 5.5, 4.02, 5.68, 0.39);
        g.box(ink, ix * 7.58, 2.87, 0, 0.166, 5.9, 0.258);
        g.box(ink, ix * 7.52, 4.14, 0, 0.168, 0.195, 8.92);
      }
      g.box(ink, 0, 3.61, 4.45, 15.3, 0.249, 0.131);
    });
  }
  for (const [id, label] of [
    ['wharf', '翠映湖'],
    ['lower', '步云廊'],
    ['upper', '青城山'],
  ]) {
    if (!label) continue;
    const p = positions[id];
    terrace(g, m, p, 12, 11, id === 'upper' ? 18 : 6);
    if (id === 'upper' || id === 'lower') {
      g.at(p.x, p.y, p.z, id === 'lower' ? 0 : Math.atan2(-321, -472), () => {
        for (const s of sides)
          for (const k of sides) g.pillar(tea, s * 5.16, 2.815, k * 2.58, 0.18, 0.163, 5.63);
        g.box(ink, 0, 5.37, 0, 10, 0.5, 6.9);
        roof(g, m, 11.6, 8.62, 5.61, 2.14);
        plaque(g, m, label, 0, 4.94, -3.61, 3.77, 0.8);
      });
    } else g.at(p.x, p.y, p.z, p.angle + PI * 0.5, () => inn(g, m, label, 9.81, 5.8, 4.26, lights));
  }
  g.flush('古城与沿路道观');
  const t = positions.stone;
  terrace(g, m, t, 28, 16, 4);
  const ochre = coat(m.paving[1], '浮雕石牌坊', 0x9d8a72);
  const chalk = coat(m.paving[2], '题额石板', 0xebd3ae);
  g.at(t.x, t.y, t.z, t.angle - PI / 2, () => {
    for (const side of sides) {
      lion(side * 3.31, 0, 2.28, ochre);
      for (const inner of [true, false]) {
        const h = inner ? 7.52 : 6.01,
          X = (inner ? 2.28 : 5.73) * side;
        g.box(ochre, X, h * 0.5, 0, 0.74, h, 0.84);
        g.box(m.base, X, 0.45, 0, 0.934, 0.96, 1.09);
        for (const y of [1.16, h - 0.13]) g.box(ochre, X, y, 0, 0.814, 0.132, 0.928);
        g.box(chalk, X, 3.19, 0.43, 0.561, 3.66, 0.064);
        for (let j = 0; j < 9; j++) {
          const y = 1.58 + j * 0.386;
          for (const k of sides) g.box(m.base, X, y, 0.481, 0.255, 0.038, 0.026, k * 0.49);
          g.box(m.base, X, y, 0.48, 0.043, 0.29, 0.029);
        }
        g.at(X, h, 0, (-side * PI) / 2, () => {
          g.oval(ochre, 0, 0.258, 0, 0.239, 0.235, 0.467);
          g.oval(ochre, 0, 0.519, 0.319, 0.223, 0.256, 0.241);
          for (const s of sides) g.pillar(ochre, 0, 0.174, s * 0.246, 0.083, 0.073, 0.31, 7);
        });
      }
      g.box(ochre, side * 4, 4.637, 0, 3.31, 1.931, 0.658);
      g.box(chalk, side * 4, 4.76, 0.338, 2.58, 0.846, 0.072);
    }
    g.box(ochre, 0, 5.84, 0, 4.58, 2.717, 0.79);
    g.box(chalk, 0, 6.05, 0.417, 3.74, 1.38, 0.075);
    g.panel(m.lettering('鎮古安泰'), 0, 6.05, 0.473, 3.41, 1.135);
    for (const [x, y, d] of [
      [0, 4.48, 1],
      [4, 3.75, 0.63],
      [-4, 3.75, 0.63],
    ])
      for (let j = 0; j < 9; j++) {
        const X = x + (j - 4) * 0.425 * d;
        g.oval(chalk, X, y + 0.493 * d, 0.43, 0.132 * d, 0.139 * d, 0.081);
        g.box(chalk, X, y + 0.294 * d, 0.429, 0.168 * d, 0.34 * d, 0.149);
        for (const k of sides)
          g.box(
            ochre,
            X + k * 0.093 * d,
            y + 0.166 * d,
            0.42,
            0.082 * d,
            0.242 * d,
            0.078,
            k * 0.312,
          );
      }
    for (let j = 0; j < 11; j++) {
      const x = (j - 5) * 0.191;
      g.pillar(ochre, x, 7.44 - 0.2 * x * x, 0, 0.337, 0.171, 0.911 - 0.44 * x * x, 8);
    }
    for (const k of sides) {
      g.tube(
        ochre,
        [
          [1.31 * k, 4.47, 0],
          [1.71 * k, 4.32, 0],
          [1.96 * k, 3.71, 0],
        ],
        [0.193, 0.221, 0.159],
        7,
        3,
      );
      g.tube(
        ochre,
        [
          [1.16 * k, 7.1, 0],
          [0.621 * k, 7.43, 0],
          [0, 7.99, 0],
        ],
        0.127,
        7,
        3,
      );
    }
  });
  g.flush('泰安古镇 · 石牌坊');
}
