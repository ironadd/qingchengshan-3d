import * as T from 'three';
import { workshop } from './geometry.js';
import { finishes } from './finishes.js';
import { vegetation } from './flora.js';
import { architecture } from './architecture.js';
import { landscape } from './landscape.js';
import { channels } from './water.js';
import { walkwayHeight } from './height.js';
import { positions, place, trails, sections, gorge, fei, cable } from './plan.js';
const eye = (id, h = 1.77) => place(positions[id], 0, h);
const next = (id, k = 31) => {
  const segment = sections.find(
    (s) => s.stops[id] !== undefined && s.path.length > s.stops[id] + k,
  );
  return place(segment.path[segment.stops[id] + k], 0, 1.72);
};
const shots = [
  [
    'front',
    '青城山门',
    '古树夹着黑木山门，红灯笼与釉彩在层檐下若隐若现。',
    [4555, -241.72, 2890],
    [4555, -239.29, 2871],
    0,
  ],
  [
    'laojun',
    '老君阁',
    '登上前山峰顶，绕着六重飞檐远眺岷山余脉。',
    [3279, 263, 1379],
    [3260, 268, 1336],
    0,
  ],
  [
    'shangqing',
    '上清宫',
    '红墙分出三道拱门，石阶两侧一对朱狮守着宫门。',
    [3596, 180.24, 1073],
    [3596, 183.11, 1050],
    3,
  ],
  [
    'moon',
    '月城湖',
    '山风吹皱碧水，沿湖向北可到步云廊下站。',
    [3996, -124, 2002],
    [4048, -123, 1902],
    4,
  ],
  [
    'cascade',
    '三潭雾泉',
    '穿过五龙沟，栈道拐过岩壁，水流在溪谷中连续跌落。',
    [-4992, 207, -391],
    [-4982, 202, -416],
    8,
  ],
  [
    'plain',
    '成都平原',
    '向东望去，山林之外是棋盘状的田畴与村落。',
    [3289, 267, 1343],
    [7512, -127, 1545],
    0,
  ],
  [
    'jianfu',
    '建福宫',
    '从山脚下的建福宫起步，沿林径去往山门。',
    eye('jian'),
    [4655, -243, 2960],
    0,
    true,
  ],
  [
    'painting',
    '天然图画',
    '山中亭阁迎着松风，背后是披着藤蔓的崖壁。',
    eye('painting'),
    next('painting', 17),
    1,
    true,
  ],
  [
    'quanzhen',
    '全真观',
    '沿林间步道经过全真观。',
    eye('quanzhen'),
    place(positions.quanzhen, 16, 2.4),
    1,
    true,
  ],
  ['split', '掷笔槽', '贴着山岩上行，前方拐向天师洞。', eye('split'), next('split'), 1, true],
  ['master', '天师洞', '从古杉间望向古常道观。', [3392, 37.7, 2131], [3390, 39.31, 2102], 1, true],
  ['fang', '访宁桥', '石径过了山坳，渐入祖师殿前的树林。', eye('fang'), next('fang'), 1, true],
  [
    'ancestor',
    '祖师殿',
    '站在檐下休息片刻，再登九道拐。',
    eye('ancestor'),
    next('ancestor'),
    2,
    true,
  ],
  [
    'dawn',
    '朝阳洞',
    '石壁下有座小殿，面向林间。',
    eye('dawn'),
    place(positions.dawn, 16, 2.9),
    2,
    true,
  ],
  ['turns', '九道拐', '松林里的折返石阶渐渐逼近峰顶。', eye('steps'), next('steps', 16), 2, true],
  [
    'stair',
    '青城第一峰',
    '从最后一段宽石阶仰望老君阁的金色檐角。',
    eye('top'),
    [3260, 268, 1336],
    0,
    true,
  ],
  ['porch', '老君阁前', '站在阁前，沿着檐下朱梁读匾。', eye('tower'), [3260, 258.4, 1349], 0, true],
  [
    'hall',
    '上清宫前院',
    '从宫门穿堂走进内院，香炉与大殿相对。',
    eye('incense'),
    [3596, 184, 1022],
    3,
    true,
  ],
  ['dam', '月城湖堤', '顺湖畔石径寻一处水边树荫。', eye('moon'), [4052, -131, 1882], 4, true],
  [
    'cable',
    '步云廊索道',
    '在步云廊下站上车，沿双线索道升向山腰。',
    eye('lower'),
    [3940, -64, 1569],
    5,
    true,
  ],
  ['ride', '凌空观林', '从缆车俯瞰身后的山谷。', eye('air'), [4037, -92, 1700], 5, true],
  ['sight', '四望观', '从上站出来，沿石梯前往慈云阁。', eye('sight'), next('sight'), 4, true],
  ['dao', '道字壁', '红字嵌在山径旁的石壁上。', eye('dao'), place(positions.dao, 4, 2.65), 4, true],
  [
    'town',
    '泰安古镇',
    '转到后山，沿驿道街穿过临水民居。',
    eye('taian'),
    eye('stone', 3.41),
    7,
    true,
  ],
  ['temple', '泰安寺', '寺前石院藏在溪谷拐角。', eye('temple'), [-3521, -61, -185], 11, true],
  [
    'weijiang',
    '味江溪畔',
    '离开古镇后循溪上行，桥头分出两条游路。',
    eye('valley'),
    next('valley'),
    11,
    true,
  ],
  ['wulong', '五龙沟', '沿溪水旁的山道进入峡谷。', eye('wulong'), next('wulong'), 8, true],
  [
    'board',
    '龙隐峡栈道',
    '栈道贴着峡壁转弯，脚下山泉汇入深潭。',
    eye('board'),
    next('board'),
    8,
    true,
  ],
  [
    'village',
    '又一村',
    '林子忽然开阔，又一村是前往白云古寨的歇脚处。',
    eye('village'),
    next('village'),
    9,
    true,
  ],
  [
    'cloud',
    '白云寺',
    '从白云古寨再上行，远离山下的烟火。',
    eye('cloud'),
    [-3941, 699, -3018],
    9,
    true,
  ],
  ['lake', '翠映湖', '乘小木船渡过青山围合的湖面。', eye('green'), eye('wharf'), 10, true],
  [
    'fountain',
    '飞泉沟',
    '过双泉水帘洞，循百丈桥方向回到泰安古镇。',
    eye('waterveil'),
    next('waterveil'),
    10,
    true,
  ],
];
export const views = shots.map(([id, name, desc, eye, target, route, fixed = false]) => ({
  id,
  name,
  desc,
  eye,
  target,
  route,
  fixed,
}));
export function buildLandmarks({ scene, height }) {
  const g = workshop(scene),
    m = finishes(),
    obstacles = [];
  const lights = new T.MeshStandardMaterial({
    name: '灯光',
    emissive: 0xff992d,
    emissiveIntensity: 1.5,
    color: 0xd65b22,
  });
  const plants = vegetation(scene, height, g, m, obstacles);
  architecture(g, m, lights);
  landscape(g, m, plants, height, obstacles);
  const water = channels(scene, g, m, height);
  plants.understory();
  return {
    views,
    trails,
    obstacles,
    walk: trails[0].walk,
    walkwayHeight,
    ride: water.ride,
    update(t, camera, options) {
      lights.emissiveIntensity = options.mode === 'night' ? 4 : 0.66;
      water.update(t);
    },
  };
}
