# 青城山 · 成都 ｜ Mount Qingcheng

**[在线游览 · Live tour ↗](https://ironadd.github.io/qingchengshan-3d/)**　·　[模型下载 · Blender + GLB](https://github.com/ironadd/qingchengshan-3d/releases/latest/download/qingchengshan-3d-models.zip)　·　[山河入境 · Explore China in 3D](https://ironadd.github.io/)

前山沿林道登老君阁，后山入五龙沟、乘木舟过翠映湖。<br>
[Ride the cable car from Yuecheng Lake](https://ironadd.github.io/qingchengshan-3d/#cable/walk/6/0) and explore the forest paths toward Laojun Pavilion. On the other side of the mountain, follow the gorge and cross Cuiying Lake by boat.

[![青城山门与古木](docs/preview.jpg)](https://ironadd.github.io/qingchengshan-3d/)

[版本记录](https://github.com/ironadd/qingchengshan-3d/releases)

前山从[青城山门](https://ironadd.github.io/qingchengshan-3d/#front)入林，过天师洞，爬九道拐，登上[老君阁](https://ironadd.github.io/qingchengshan-3d/#laojun)俯瞰成都平原。下山时到[上清宫](https://ironadd.github.io/qingchengshan-3d/#shangqing)看石狮和三道红墙拱门，也可以从月城湖边[坐索道](https://ironadd.github.io/qingchengshan-3d/#cable/walk/6/0)上山。

后山从[泰安古镇](https://ironadd.github.io/qingchengshan-3d/#town)出发，沿[五龙沟](https://ironadd.github.io/qingchengshan-3d/#cascade)寻水入峡，经过又一村，登白云寺，乘木舟横渡翠映湖，再沿飞泉沟回到镇上。前山与后山各自成环，可通过选站切换。

场景用 Three.js 实时生成，提供 32 个机位和 12 条虚拟游线。打开网页即可游览，模型包供本地编辑与渲染。

## 游线与操作

| 游线 | 场景内里程 | 看点 |
| --- | ---: | --- |
| 青城山门登老君阁 | 3.44 km | 从建福宫一带起步，经山门与天师洞登阁 |
| 前山访道 | 2.45 km | 天然图画、全真观、掷笔槽和天师洞 |
| 九道拐 | 0.99 km | 祖师殿、朝阳洞与峰顶石阶 |
| 上清宫登阁 | 0.61 km | 从宫门逆行，出林看平原 |
| 月城湖至上清宫 | 2.60 km | 沿湖乘索道，过四望观和道字壁 |
| 步云廊 | 0.62 km | 独立体验前山上行索道 |
| 前山环线 | 6.53 km | 由天师洞一侧上山，经索道和月城湖返回 |
| 后山环线 | 10.02 km | 由五龙沟上山，过白云寺后乘船，沿飞泉沟返回 |
| 五龙沟 | 4.08 km | 泰安古镇、三潭雾泉、龙隐峡与又一村 |
| 白云古寨 | 1.78 km | 从又一村上行，至白云寺 |
| 翠映湖 | 3.76 km | 白云寺下行，乘船，过飞泉沟 |
| 味江溪畔 | 1.24 km | 泰安古镇、驿道街、泰安寺与五龙桥 |

- 选择「巡游」依次切换机位，选择「登山」自动走向老君阁。选「徒步」切换路线，可随时跳站、拖动高程图或暂停。复制地址可保留机位、路线和里程。
- 桌面上拖动环顾、滚轮缩放，← → 换机位。徒步时用 W / S 前后走、A / D 横移，Shift 加速，Esc 退出。按 H 隐藏界面。
- 手机可单指环顾、双指缩放，徒步时按住屏幕箭头前进或后退。光照菜单可选择日出、晴昼、晚霞或月夜，调整云量、积雪、画质和动画。环境声默认关闭，可手动开启风声、水声和脚步声。

**游览范围**　前山突出宫观、山门和登山步道，后山突出古镇、峡谷与水景。场景根据公开高程和实景照片制作，路网按景点次序编排，未按轨迹逐点还原。索道和木舟以游览效果为主，成都平原的田块、聚落与山中建筑、植被均为程序化重建。表中里程按模型路径计算。场景不用于导航、测绘、文物测量或判断景区开放情况。

## 制作方法

- 以北纬 30.9228°、东经 103.5244° 为局部坐标原点，Y = 0 对应海拔 1000 米。坐标以米为单位，向东为 +X，向南为 +Z，向上为 +Y。Copernicus GLO-30 高程重采样为 1537 × 1537 个采样点，间距 24 米，量化步长 0.25 米，覆盖约 36.9 千米见方。采样和量化步长不代表实测精度。
- 山门的釉彩与脊饰、老君阁的六层八角檐和上清宫的三道拱门分别建模。瓦垄沿屋顶曲面展开，石狮、灯笼、额枋和格扇使用独立几何。古树的根部采样实际地形三角面，近景另有细枝和叶缘。五龙沟与飞泉沟共用溪床和水面断面，水帘在相应落差处生成。
- WebGL 2 使用分块地形、局部阴影、远山遮蔽和体积云。GLB 包含约 24.6 千米见方的地形、机位、宫观、游线、树冠、缆车、船只和静态水面。Blender 脚本补齐更远的山脉并设置天光、日照和大气透视，贴图打包进文件。移动座舱、木舟、云层及水流动画在网页运行。

## 构建与导出

建议使用 Node.js 20 或更新版本。无需重新下载高程即可运行。

```sh
npm ci
npm run dev
npm test
npm run build
npm run export
```

`npm run build` 会先运行测试，再将网页输出到 `dist/`。测试会检查地形、步级、镜头视线、路线长度和飞行净空。程序沿前后山环线及上清宫登阁线每隔 0.28 米在 5 个横向位置检测真实三角面，沿陆路每隔 0.27 米对路中和两侧做垂直落脚测试。

导出命令生成 `exports/qingchengshan-3d.glb`，也可在命令末尾指定文件名。题字使用系统字体，建议安装支持中文的楷体或思源宋体。在装有 Blender 5.3 的系统上运行下列命令可生成打包的 `.blend` 和 `.jpg`，加上 `--preview-only` 仅保存预览。

```sh
blender -b --factory-startup -P tools/blender_scene.py -- --width 1600 --samples 32
```

若要重建高程和纹理，请安装 Python 3、NumPy、SciPy 和 Pillow。第一步下载公开的 GLO-30 瓦片，可在命令尾部指定已有缓存目录。后两步分别烘焙三种太阳方向的地形阴影和程序化岩石纹理。

```sh
python tools/terrain.py
python tools/shade.py
python tools/stone.py
```

## 资料与照片

- 前后山游线、步云廊索道与老君阁层数参照[生态中国网的青城山景区介绍](https://www.eco.gov.cn/news_info/49799.html)。前山宫观位置关系参考[湖南省林业局的青城山介绍](https://lyj.hunan.gov.cn/lyj/tslm_71206/lykp/syjs/201512/t20151227_2618005.html)。后山参考[后山景区位置](https://mapcarta.com/W471760326)和[五龙沟至翠映湖的游览资料](https://www.sohu.com/a/1054666139_121106884)。
- 实景照片来自 Wikimedia Commons。比对了[青城山门、花箱和古木](https://commons.wikimedia.org/wiki/File:FRONT_GATE_OF_QINGCHENG.JPG)、[上清宫门洞与石狮](https://commons.wikimedia.org/wiki/File:青城山上清宫-山门_02.jpg)、[上清宫前院](https://commons.wikimedia.org/wiki/File:Main_altar_before_Shangqing_Temple_on_Qingchengshan,_in_Chengdu,_Sichuan.jpg)、[老君阁正立面](https://commons.wikimedia.org/wiki/File:青城山老君阁_Mount_Qingcheng_1.jpg)与[侧面重檐](https://commons.wikimedia.org/wiki/File:青城山老君阁_Mount_Qingcheng_2.jpg)。后山另参考了[五龙沟溪流](https://commons.wikimedia.org/wiki/File:QinChengHouShan_WuLongGou.jpg)与[泰安古镇石牌坊](https://commons.wikimedia.org/wiki/File:QinChengHouShan_TaiAnGuZhen.jpg)。照片仅用于观察形态、配色和大致位置，未嵌入项目或制成贴图。

## 许可

项目由 AI 辅助编程与建模，原创代码、程序纹理和原创几何采用 [MIT](LICENSE)。[Three.js](public/THREE-LICENSE.txt) 保留原许可。高程及相关衍生成果单独适用 [Copernicus 数据条款、署名及免责说明](public/DATA.txt)，再分发相关地形和模型时须一并保留。

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

## 下一站 · Where to next?

<table>
<tr>
<td align="center" width="33%"><a href="https://ironadd.github.io/emeishan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/emeishan.webp" alt="峨眉山 · Mount Emei"><br><strong>峨眉山</strong><br><sub>Mount Emei</sub></a><br><a href="https://github.com/ironadd/emeishan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/wudangshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/wudangshan.webp" alt="武当山 · Wudang Mountains"><br><strong>武当山</strong><br><sub>Wudang Mountains</sub></a><br><a href="https://github.com/ironadd/wudangshan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/qiyunshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/qiyunshan.webp" alt="齐云山 · Mount Qiyun"><br><strong>齐云山</strong><br><sub>Mount Qiyun</sub></a><br><a href="https://github.com/ironadd/qiyunshan-3d">源码 · Code</a></td>
</tr>
</table>

**[山河入境 · 数字中国 3D 山河](https://ironadd.github.io/)**　·　[查找游线 · Find a route](https://ironadd.github.io/#routes)　·　[系列索引 · All 35 projects](https://github.com/ironadd/ironadd.github.io)

---

**[访问统计说明 · Privacy](https://ironadd.github.io/privacy.html)**　官方演示页只按日期和项目汇总浏览次数，不设置统计 Cookie。自行部署的副本不会上报。

The official demo counts page views by day and project. No analytics cookies. Self-hosted copies do not report.
