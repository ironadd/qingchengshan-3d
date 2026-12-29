import { CatmullRomCurve3, Vector3 } from 'three';

const { hypot } = Math;
const seg = (x, y, z, id, label) => ({ x, y, z, grade: y, id, label });
function line(points, zone, w) {
  let s = 0;
  const stops = {},
    labels = [],
    at = {};
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(i + 1, points.length - 1)];
    if (i) s += hypot(a.x - p.x, a.z - p.z);
    const d = hypot(a.x - b.x, a.z - b.z);
    p.s = s;
    p.w = p.w ?? w;
    p.zone = zone;
    p.nx = (a.z - b.z) / d;
    p.nz = (b.x - a.x) / d;
    p.angle = Math.atan2(p.nx, p.nz);
    if (p.id) {
      stops[p.id] = i;
      labels.push([p.label, i]);
      at[p.id] = p;
    }
  });
  return { path: points, stops, labels, zone, at };
}
function sample(controls, zone, w) {
  const path = [],
    n = controls.length - 1,
    curve = new CatmullRomCurve3(controls.map(([x, , z]) => new Vector3(x, 0, z)));
  for (let i = 0; i < n; i++) {
    const [x, y, z] = controls[i],
      [X, Y, Z] = controls[i + 1];
    const L = hypot(x - X, z - Z),
      ease = Math.min(0.298, 11 / L),
      a = controls[i][3] && L > 14 ? ease : 0,
      b = controls[i + 1][3] && L > 14 ? ease : 0;
    const count = Math.ceil(Math.max(L / 0.76, Math.abs(y - Y) / (0.142 * (1 - a - b)))),
      steps = Math.round(Math.abs(Y - y) / 0.142);
    for (let j = 0; j < count; j++) {
      if (j === 0) {
        path.push(seg(...controls[i]));
        continue;
      }
      const t = j / count,
        p = curve.getPoint((i + t) / n);
      const r = Math.max(0, Math.min(1, (t - a) / (1 - a - b))),
        grade = y + (Y - y) * r,
        h = steps ? y + ((Y - y) * Math.round(r * steps)) / steps : y;
      path.push({ ...seg(p.x, h, p.z), grade });
    }
  }
  path.push(seg(...controls[n]));
  return line(path, zone, w);
}
export const place = (p, side = 0, dy = 0) => [p.x + side * p.nx, p.y + dy, p.z + side * p.nz];

export const gate = sample(
  [
    [4652, -247, 2980, 'jian', '建福宫'],
    [4616, -247, 2946],
    [4575, -244, 2931, 'square', '山门广场'],
    [4555, -244, 2898],
    [4555, -244, 2871, 'entry', '青城山门'],
    [4555, -244, 2850],
    [4555, -241, 2839],
    [4555, -241, 2827, 'gate', '入山石阶'],
    [4555, -241, 2811],
    [4543, -239, 2792],
    [4508, -233, 2771, 'fork', '前山岔口'],
  ],
  'gate',
  2.73,
);
export const classic = sample(
  [
    [4508, -233, 2771, 'fork', '前山岔口'],
    [4410, -219, 2780],
    [4338, -207, 2722],
    [4272, -186, 2701, 'shade', '古柏林'],
    [4218, -169, 2731],
    [4158, -162, 2686],
    [4091, -150, 2679],
    [4029, -139, 2631],
    [3972, -125, 2646],
    [3910, -105, 2608, 'painting', '天然图画'],
    [3846, -83, 2591],
    [3782, -63, 2519],
    [3749, -50, 2447],
    [3698, -36, 2418, 'quanzhen', '全真观'],
    [3634, -28, 2474],
    [3560, -13, 2439],
    [3556, -7, 2379],
    [3590, -3, 2328],
    [3533, 8, 2289],
    [3475, 21, 2205, 'split', '掷笔槽'],
    [3422, 27, 2186],
    [3390, 35, 2150],
    [3390, 35, 2124, 'tianshi', '天师洞'],
    [3367, 35, 2128],
    [3324, 37, 2112],
    [3268, 51, 2097],
    [3274, 67, 2021, 'fang', '访宁桥'],
    [3223, 84, 1955],
    [3157, 101, 1961],
    [3110, 117, 1920],
    [3058, 133, 1909],
    [3037, 141, 1861, 'ancestor', '祖师殿'],
  ],
  'classic',
  1.71,
);
export const summit = sample(
  [
    [3037, 141, 1861, 'ancestor', '祖师殿'],
    [2984, 153, 1824],
    [2993, 162, 1766],
    [3067, 167, 1750],
    [3104, 174, 1702],
    [3087, 178, 1640, 'dawn', '朝阳洞'],
    [3055, 181, 1617],
    [3052, 189, 1580],
    [3096, 194, 1557],
    [3140, 199, 1570],
    [3164, 204, 1541, 'steps', '九道拐'],
    [3127, 211, 1527],
    [3117, 216, 1502],
    [3178, 219, 1489],
    [3191, 223, 1466],
    [3154, 229, 1445],
    [3167, 233, 1420],
    [3208, 235, 1436],
    [3249, 241, 1432],
    [3260, 246, 1416, 'top', '青城第一峰'],
    [3260, 246, 1395],
    [3260, 253, 1372],
    [3260, 253, 1359, 'tower', '老君阁'],
    [3278, 253, 1358],
    [3287, 253, 1344, 'plain', '成都平原'],
  ],
  'summit',
  1.63,
);
export const palace = sample(
  [
    [3287, 253, 1344, 'plain', '成都平原'],
    [3287, 253, 1320],
    [3298, 253, 1309],
    [3314, 249, 1298],
    [3351, 239, 1303],
    [3383, 224, 1266],
    [3389, 219, 1229],
    [3432, 211, 1216],
    [3442, 202, 1174, 'pines', '林间幽径'],
    [3492, 196, 1170],
    [3517, 189, 1125],
    [3514, 186, 1086],
    [3546, 181, 1079],
    [3581, 178, 1102],
    [3596, 178, 1081, 'lions', '石狮阶前'],
    [3596, 178, 1065],
    [3596, 180.82, 1056],
    [3596, 180.82, 1050, 'shang', '上清宫'],
    [3596, 180.82, 1036, 'incense', '上清宫前院'],
  ],
  'palace',
  1.68,
);
export const lake = sample(
  [
    [4508, -233, 2771, 'fork', '前山岔口'],
    [4472, -222, 2696],
    [4385, -209, 2626],
    [4301, -188, 2521],
    [4205, -170, 2473, 'yile', '怡乐窝'],
    [4165, -157, 2382],
    [4107, -146, 2240],
    [4069, -137, 2146],
    [4073, -132, 2095, 'dam', '月城湖堤'],
    [4017, -130, 2063],
    [3982, -129, 2014],
    [3970, -129, 1943],
    [3978, -128, 1886, 'moon', '月城湖'],
    [3964, -126, 1839],
    [3978, -122, 1777],
    [4011, -116, 1742],
    [4037, -109, 1702, 'lower', '步云廊下站'],
  ],
  'lake',
  1.79,
);
export const cable = (() => {
  const pts = [];
  for (let i = 0; i <= 915; i++) {
    const t = i / 915,
      r = Math.min(1, Math.max(0, (t - 0.024) / 0.952));
    pts.push(
      seg(
        4037 - 321 * t,
        -109 + 226 * r - 22 * r * (1 - r),
        1702 - 472 * t,
        i === 0 ? 'lower' : i === 915 ? 'upper' : i === 442 ? 'air' : null,
        i === 0 ? '步云廊下站' : i === 915 ? '步云廊上站' : i === 442 ? '索道凌空' : null,
      ),
    );
  }
  return line(pts, 'cable', 1.24);
})();
export const east = sample(
  [
    [3716, 117, 1230, 'upper', '步云廊上站'],
    [3740, 121, 1203],
    [3755, 131, 1153, 'sight', '四望观'],
    [3726, 139, 1110],
    [3676, 147, 1127, 'ciyun', '慈云阁'],
    [3650, 157, 1146],
    [3622, 164, 1132, 'dao', '道字壁'],
    [3616, 178, 1098],
    [3596, 178, 1081, 'lions', '石狮阶前'],
  ],
  'east',
  1.71,
);
export const town = sample(
  [
    [-3246, -84, -26, 'taian', '泰安古镇'],
    [-3269, -84, -33, 'stone', '泰安石坊'],
    [-3365, -77, -61],
    [-3437, -71, -105, 'street', '驿道街'],
    [-3492, -67, -103],
    [-3521, -65, -137],
    [-3521, -65, -164, 'temple', '泰安寺'],
    [-3545, -65, -156],
    [-3579, -65, -166, 'valley', '味江溪畔'],
    [-3634, -64, -108],
    [-3704, -54, -34, 'weijiang', '味江索桥'],
    [-3812, -38, 54],
    [-3901, -27, 149],
    [-4023, -15, 213],
    [-4121, -8, 265],
    [-4245, 1, 288, 'bridge', '五龙桥'],
  ],
  'town',
  1.76,
);
export const gorge = sample(
  [
    [-4245, 1, 288, 'bridge', '五龙桥'],
    [-4384, 19, 270],
    [-4508, 37, 231],
    [-4608, 64, 215, 'wulong', '五龙沟'],
    [-4675, 82, 162],
    [-4771, 91, 145],
    [-4842, 109, 71],
    [-4900, 128, 0, 'water', '沟谷石径'],
    [-4921, 144, -71],
    [-4886, 153, -149],
    [-4930, 177, -201],
    [-4940, 189, -288],
    [-4986, 202, -349],
    [-5003, 208, -404, 'pond', '三潭雾泉'],
    [-5018, 209, -444],
    [-5032, 215, -471],
    [-5068, 234, -522],
    [-5071, 248, -586],
    [-5010, 254, -668],
    [-5036, 269, -725],
    [-5008, 276, -796, 'board', '龙隐峡栈道'],
    [-5034, 284, -860],
    [-5004, 289, -920],
    [-5027, 299, -1016],
    [-4993, 302, -1091],
    [-4927, 307, -1173],
    [-4958, 318, -1241],
    [-4920, 328, -1307],
    [-4891, 333, -1408],
    [-4812, 339, -1496],
    [-4821, 348, -1610],
    [-4755, 355, -1712],
    [-4722, 364, -1819, 'village', '又一村'],
  ],
  'gorge',
  1.54,
);
export const high = sample(
  [
    [-4722, 364, -1819, 'village', '又一村'],
    [-4663, 370, -1928],
    [-4582, 388, -1969],
    [-4502, 406, -2021],
    [-4444, 413, -2088],
    [-4468, 427, -2177, 'canyon', '白云幽峡'],
    [-4441, 445, -2254],
    [-4368, 463, -2297],
    [-4297, 481, -2281],
    [-4243, 487, -2356],
    [-4261, 504, -2425],
    [-4207, 518, -2482],
    [-4126, 541, -2475],
    [-4098, 559, -2538, 'stockade', '白云古寨'],
    [-4141, 572, -2584],
    [-4088, 591, -2646],
    [-4083, 611, -2719],
    [-4016, 628, -2758],
    [-4042, 647, -2823],
    [-4014, 671, -2908],
    [-3959, 681, -2932],
    [-3941, 695, -2974],
    [-3941, 695, -2998, 'cloud', '白云寺'],
  ],
  'high',
  1.56,
);
export const back = sample(
  [
    [-3941, 695, -2998, 'cloud', '白云寺'],
    [-3876, 695, -2993],
    [-3832, 676, -2941],
    [-3756, 658, -2928],
    [-3709, 639, -2841],
    [-3767, 610, -2766],
    [-3691, 581, -2713],
    [-3649, 553, -2652, 'buddha', '洞天佛地'],
    [-3671, 531, -2592],
    [-3727, 502, -2484],
    [-3681, 478, -2416],
    [-3697, 447, -2311],
    [-3762, 421, -2229],
    [-3727, 396, -2122],
    [-3772, 376, -2029],
    [-3685, 345, -1951],
    [-3714, 328, -1889],
    [-3659, 305, -1779],
    [-3734, 281, -1700],
    [-3741, 263, -1612],
    [-3825, 248, -1553],
    [-3798, 233, -1479],
    [-3864, 209, -1398],
    [-3848, 191, -1306],
    [-3927, 177, -1252],
    [-3969, 157, -1159],
    [-3933, 138, -1075],
    [-3844, 129, -1034],
    [-3828, 127, -973, 'green', '翠映湖西渡'],
  ],
  'back',
  1.59,
);
export const boat = sample(
  [
    [-3828, 127, -973, 'green', '翠映湖西渡'],
    [-3798, 127, -938],
    [-3781, 127, -895, 'skiff', '湖心渡舟'],
    [-3769, 127, -845],
    [-3752, 127, -808, 'wharf', '翠映湖东渡'],
  ],
  'boat',
  1.3,
);
export const fei = sample(
  [
    [-3752, 127, -808, 'wharf', '翠映湖东渡'],
    [-3746, 127, -774],
    [-3708, 119, -731],
    [-3655, 108, -697, 'waterveil', '双泉水帘洞'],
    [-3602, 92, -666],
    [-3569, 74, -635],
    [-3538, 58, -599],
    [-3492, 47, -557, 'highbridge', '百丈桥'],
    [-3481, 35, -529],
    [-3521, 19, -502],
    [-3547, 2, -453, 'feiquan', '飞泉沟'],
    [-3530, -16, -385],
    [-3579, -32, -331],
    [-3574, -48, -260],
    [-3601, -61, -199],
    [-3579, -65, -166, 'valley', '味江溪畔'],
  ],
  'fei',
  1.58,
);
export const sections = [
  gate,
  classic,
  summit,
  palace,
  lake,
  cable,
  east,
  town,
  gorge,
  high,
  back,
  boat,
  fei,
];
export const ride = (zone) => zone === 'boat' || zone === 'cable';

export const positions = Object.assign({}, ...sections.map((s) => s.at));

// Short, plan-space segments shared by the DEM, vegetation and clearance queries.
const grid = new Map();
const key = (i, j) => i + j * 8192;
const tile = 24;
for (const { path, zone } of sections) {
  let a = path[0];
  for (let i = 1; i < path.length; i++) {
    const b = path[i];
    if (b.s - a.s < 4.8 && i < path.length - 1) continue;
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const e = { a, b, dx, dz, zone, len: Math.hypot(dx, dz) };
    for (let u = Math.floor((a.x - 56) / tile); u <= Math.floor((a.x + 56) / tile); u++) {
      for (let v = Math.floor((a.z - 56) / tile); v <= Math.floor((a.z + 56) / tile); v++) {
        const id = key(u, v);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(e);
      }
    }
    a = b;
  }
}
export function nearby(x, z, zone = null) {
  const segments = grid.get(key(Math.floor(x / tile), Math.floor(z / tile)));
  if (!segments) return null;
  let best = 49 * 49,
    selected,
    u;
  for (const edge of segments) {
    if (zone && edge.zone !== zone) continue;
    const { a, dx, dz, len } = edge;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (len * len)));
    const d = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
    if (d >= best) continue;
    best = d;
    selected = edge;
    u = t;
  }
  if (!selected) return null;
  const { a, b, dx, dz, len } = selected;
  const mix = (k) => a[k] + u * (b[k] - a[k]);
  return {
    d: Math.sqrt(best),
    lateral: ((z - a.z) * dx - (x - a.x) * dz) / len,
    y: mix('grade'),
    w: mix('w'),
    s: mix('s'),
    zone: a.zone,
  };
}

function route(name, parts) {
  const walk = [],
    labels = [];
  let length = 0;
  for (const section of parts) {
    for (const point of section.path) {
      const p = place(point),
        q = walk.at(-1);
      const d = q ? hypot(...q.map((x, i) => p[i] - x)) : 0;
      if (walk.length && d < 0.0001) continue;
      length += d;
      if (point.label) labels.push([point.label, length]);
      walk.push(p);
    }
  }
  const stops = labels.map(([label, d]) => [label, d / length]);
  return { name, walk, stops, length, start: labels[0][0], end: labels.at(-1)[0] };
}

const returnPath = (s) => ({ path: s.path.slice().reverse() });
const west = [gate, classic, summit];
const waterTrail = [lake, cable, east, { path: palace.path.slice(palace.stops.lions) }];
export const trails = [
  route('前山 · 山门登老君阁', west),
  route('前山 · 天师洞访道', [gate, classic]),
  route('朝阳洞 · 九道拐上峰顶', [summit]),
  route('上清宫 · 穿古林登阁', [
    returnPath(palace),
    { path: summit.path.slice(summit.stops.tower).reverse() },
  ]),
  route('月城湖 · 索道上上清宫', [gate, ...waterTrail]),
  route('步云廊 · 乘坐索道', [cable]),
  route('前山 · 环线游览', [
    ...west,
    { path: palace.path.slice(0, palace.stops.lions + 1) },
    returnPath(east),
    returnPath(cable),
    returnPath(lake),
    returnPath(gate),
  ]),
  route('后山 · 泰安古镇环线', [
    town,
    gorge,
    high,
    back,
    boat,
    fei,
    { path: town.path.slice(0, town.stops.valley + 1).reverse() },
  ]),
  route('五龙沟 · 栈道上又一村', [town, gorge]),
  route('白云古寨 · 上山礼佛', [high]),
  route('翠映湖 · 乘船下飞泉沟', [back, boat, fei]),
  route('味江 · 泰安古镇与五龙桥', [town]),
];
