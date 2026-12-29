import { sections, nearby, gorge, fei, cable, positions } from './plan.js';
export const extent = 18432,
  tile = 128;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function smooth(a, b, x) {
  const v = clamp((x - a) / (b - a));
  return v * v * (3 - 2 * v);
}
export function seedRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rand = seedRandom(372522);
const grain = Float32Array.from({ length: 65536 }, () => 2 * rand() - 1);
const sample = (i, j) => grain[(i & 255) + ((j & 255) << 8)];
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = smooth(i, i + 1, x),
    v = smooth(j, j + 1, z);
  return (
    (1 - v) * ((1 - u) * sample(i, j) + u * sample(i + 1, j)) +
    v * ((1 - u) * sample(i, j + 1) + u * sample(i + 1, j + 1))
  );
}
const mix = (a, b, u) => a + (b - a) * u;
const detailed = new Set();
const id = (i, j) => i + 512 * j;
for (const { path } of sections)
  for (const { x, z } of path) {
    for (const a of [-26, 26])
      for (const b of [-26, 26]) {
        detailed.add(id(Math.floor((x + a) / tile), Math.floor((z + b) / tile)));
      }
  }
export function level(i, j) {
  if (detailed.has(id(i, j))) return 2;
  const x = (i + 0.5) * tile,
    z = (j + 0.5) * tile,
    d = Math.max(Math.abs(x), Math.abs(z));

  if (x > 2300 && x < 5210 && z > 428 && z < 3180) return 8;
  if (x < -2710 && x > -5510 && z > -3210 && z < 1540) return 8;
  return d < 3600 ? 16 : d < 8000 ? 32 : d < 12600 ? 64 : 128;
}
export const ponds = [
  { x: 4041, z: 1908, y: -131, dx: 58, dz: 142, slope: -0.15 },
  { x: -3789, z: -893, y: 126.57, dx: 41, dz: 94, slope: 0.441 },
];
export const radius = (x, z, p) =>
  Math.hypot((x - p.x - (z - p.z) * p.slope) / p.dx, (z - p.z) / p.dz) +
  0.055 * noise(x / 13, z / 15);
// Two topographic cross sections. Elevation and bank geometry use the same
// narrow channel so the bed cannot protrude through any of the waterfalls.
export const beds = [
  { section: gorge, north: -1781, south: 134, falls: [-506, -474, -416, -813] },
  { section: fei, north: -751, south: -236, falls: [-699, -627, -470] },
];
export function streamAt(z, bed) {
  const { section, falls } = bed,
    pts = section.path;
  let i = 0,
    k = pts.length - 1;
  while (k - i > 1) {
    const mid = (i + k) >> 1;
    if (section === gorge ? pts[mid].z > z : pts[mid].z < z) i = mid;
    else k = mid;
  }
  const p = pts[i],
    q = pts[k],
    t = clamp((z - p.z) / (q.z - p.z));
  const x = mix(p.x, q.x, t) + (section === gorge ? 24 : 26) + 2.8 * noise(z / 45, 71);
  const y = mix(p.grade, q.grade, t) - 8;
  let drop = 0;
  for (const a of falls) {
    const d = z - a;
    drop += (1 - smooth(6, 35, Math.abs(d))) * (8 - 15 * smooth(-1.3, 1.4, d));
  }
  return { x, z, y: y + drop, w: 6.8 + noise(z / 21, 42) * 2.1 + 1.5 * smooth(2, 7, -drop), drop };
}
export const crossings = [positions.weijiang, positions.bridge, positions.fang];
export function streamSpan(p, s) {
  const y = p.y - (p.id === 'weijiang' ? 8.5 : 5.7) - s * 0.017;
  const bend = 4.6 * Math.sin(s * 0.071);
  const width = (p.id === 'weijiang' ? 11 : 7) + noise(s * 0.041, 12) * 1.8;
  return { y, bend, width };
}
export function bridgePoint(p, s, d, h = 0) {
  const { y, bend } = streamSpan(p, s);
  return [p.x + p.nx * s + p.nz * (d + bend), y + h, p.z + p.nz * s - p.nx * (d + bend)];
}
export const plazas = [
  [-3270, -33, -84, 27, 29],

  [4655, 2966, -247, 17, 26],
  [4555, 2865, -244, 46, 67],
  [3260, 1340, 253, 36, 33],
  [3596, 1044, 180.82, 28, 31],
  [3390, 2121, 35, 26, 28],
  [-3521, -164, -65, 55, 41],
  [-4722, -1819, 364, 38, 31],
  [-3941, -2998, 695, 56, 46],
];
export function createHeight(data) {
  const dem = new Int16Array(data);
  if (dem.length !== 1537 ** 2) throw new Error('Unexpected terrain.bin length');
  function raw(x, z) {
    const a = clamp(768 + x / 24, 0, 1536),
      b = clamp(768 + z / 24, 0, 1536);
    const i = Math.min(1535, Math.floor(a)),
      j = Math.min(1535, Math.floor(b)),
      k = i + j * 1537;
    return (
      0.25 * mix(mix(dem[k], dem[k + 1], a - i), mix(dem[k + 1537], dem[k + 1538], a - i), b - j)
    );
  }

  function height(x, z) {
    let h = raw(x, z);

    if (Math.max(Math.abs(x), Math.abs(z)) > 5510) return h;
    const rough =
      noise(x / 43, z / 38) * 4.1 + noise(x / 17, z / 14) * 2.4 + noise(x / 3.9, z / 5.1) * 0.77;
    h += rough * 0.87;
    for (const [X, Z, Y, a, b] of plazas) {
      if (Math.abs(x - X) > a + 91 || Math.abs(z - Z) > b + 91) continue;
      const d = Math.max(Math.abs(x - X) - a, Math.abs(z - Z) - b);
      h = mix(h, Y - 1.2, 1 - smooth(0, 89, d));
    }
    if (x > 3211 && x < 3910 && z > 1090 && z < 1890) {
      const k =
        smooth(3278, 3490, x) *
        (1 - smooth(3610, 3910, x)) *
        (1 - smooth(88, 402, Math.abs(z - 1340)));
      h = mix(h, Math.min(h, 213 - 0.41 * (x - 3300) + rough * 0.81), k);
    }
    if (x < -3212 && x > -3514 && z > -175 && z < 94) {
      const d = Math.abs(z + 101 - (x + 3437) * 0.366);
      h = mix(h, -72 - (x + 3437) * 0.073, 1 - smooth(26, 57, d));
    }
    const p = nearby(x, z);
    if (p && p.zone !== 'boat') {
      const { zone, y, d, w, s, lateral } = p;
      let base = y - 0.97 + rough * 0.041;
      if (zone === 'cable') {
        const r = smooth(4, 42, Math.min(s, cable.path.at(-1).s - s));
        base = mix(base, Math.min(h, y - 28 + rough), r);
      }
      if (zone === 'gorge' || zone === 'fei') {
        const left = Math.max(0, -lateral);
        base += smooth(3, 20, left) * 19.7;
      }
      h = mix(base, h, smooth(w + 3.28, zone === 'gate' || zone === 'palace' ? 21 : 33, d));
    }
    for (const a of ponds) {
      if (Math.abs(x - a.x) > a.dx * 5 || Math.abs(z - a.z) > a.dz * 3.33) continue;
      const r = radius(x, z, a),
        bank =
          a.y -
          7.1 +
          smooth(0.7, 1.2, r) * 12.1 +
          noise(x / 6, z / 9) * 0.91 +
          smooth(1.02, 2.16, r) * (rough * 1.6 + 21.4);
      if (p && p.zone === 'cable') continue;
      h = mix(h, bank, 1 - smooth(1.11, 2.73, r));
      if (p && p.zone !== 'boat') h = Math.min(h, mix(p.y - 0.76, h, smooth(4, 10, p.d)));
    }
    for (const bed of beds) {
      if (z < bed.north || z > bed.south || x > -3030 || x < -5260) continue;
      const c = streamAt(z, bed),
        r = Math.abs(x - c.x) / c.w;
      const base = c.y - 18 + smooth(0.31, 1.28, r) * 23 + rough * 0.4;
      const k = smooth(0, 18, Math.min(z - bed.north, bed.south - z));
      h = mix(h, base, (1 - smooth(1.05, 3.6, r)) * k);
      if (p) h = Math.min(h, mix(p.y - 0.84, h, smooth(4, 10, p.d)));
    }
    for (const q of crossings) {
      if (Math.abs(x - q.x) > 135 || Math.abs(z - q.z) > 135) continue;
      const s = (x - q.x) * q.nx + (z - q.z) * q.nz,
        dd = (x - q.x) * q.nz - (z - q.z) * q.nx;
      if (Math.abs(s) > 125) continue;
      const { y, width, bend } = streamSpan(q, s),
        k = Math.abs(dd - bend) / width;
      const bed = y - 4.6 + smooth(0.5, 1.66, k) * 12.6 + rough * 0.172;
      h = mix(h, bed, (1 - smooth(1.19, 2.6, k)) * (1 - smooth(96, 125, Math.abs(s))));
      if (p) h = Math.min(h, mix(p.y - 0.81, h, smooth(4, 9, p.d)));
    }
    return h;
  }
  return { raw, height };
}
export function walkwayHeight(x, z) {
  const p = nearby(x, z);
  return p && p.d < p.w + 0.08 ? p.y : null;
}
