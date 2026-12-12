# FebruarySea Design Assets

[English](README.md) · [浏览全部 791 件素材](https://jichunhou.me/FebruarySea-Design-Assets/) · [下载离线全库](https://jichunhou.me/FebruarySea-Design-Assets/exports/FebruarySea-Design-Assets.zip) · [下载 244 件扩充包](https://jichunhou.me/FebruarySea-Design-Assets/exports/FebruarySea-244.zip)

这是我为画图、做幻灯片和开发游戏整理的个人素材库。打开素材可以比较画风，导出透明 PNG 或可编辑的 SVG。动态素材还可以拖到指定帧，或整段导出为精灵图。

![扩充包中的部分素材](gallery/expansion.png)

## 库里有什么

| 分类 | 内容 |
| --- | --- |
| [Workout Motion 动作库](https://jichunhou.me/FebruarySea-Design-Assets/#motions) | 475 个连续训练动作、25 个静态保持姿势。[试试深蹲](https://jichunhou.me/FebruarySea-Design-Assets/?motion=squat) |
| [插画](https://jichunhou.me/FebruarySea-Design-Assets/#new) | 33 个人物视角和姿势、50 件物件、34 件自然素材、34 件建筑素材 |
| [豆包和汤圆](https://jichunhou.me/FebruarySea-Design-Assets/#pets) | 每只猫各有 1 张头像、12 个动作 |
| [科研与图解](https://jichunhou.me/FebruarySea-Design-Assets/#schematic) | 36 件科研插图、7 件图解元素。[下载可编辑的框架示例](https://jichunhou.me/FebruarySea-Design-Assets/examples/framework.svg) |
| [游戏与装饰](https://jichunhou.me/FebruarySea-Design-Assets/#games) | 30 件游戏素材、6 件界面元素、5 件特效、30 件装饰 |

全库有 **552 件可播放素材**。可以按动作编号、器材或姿势查找，500 个动作中有 43 项已确认、93 项修订待复核、364 项待审阅。动作画面供创作参考。科研图解使用合成数据，仅供示意。

全库提供 **线稿 Line、平涂 Flat、剪影 Silhouette、像素 Pixel、蓝图 Blueprint、[夜潮 Nighttide](https://jichunhou.me/FebruarySea-Design-Assets/#nighttide)** 六种画风。36 件科研素材另有一套专用的科研图解画风。

![同一组素材的六种画风](gallery/styles.png)

## 取用素材

- **画图和幻灯片**　从[素材索引](https://jichunhou.me/FebruarySea-Design-Assets/assets/index.json)查找文件。需要编辑路径时选 SVG，演示软件无法正确显示蒙版时可改用 PNG。
- **游戏**　查看[精灵图索引](https://jichunhou.me/FebruarySea-Design-Assets/sprites/index.json)。扩充包里的 72 张动态精灵图每张 16 帧。按 4 行 4 列切分，每帧 96 × 96 像素，从左上角开始逐行向右读取。另有 8 块可无缝拼接的 64 × 64 像素地形。
- **代码绘图**　打开[组合绘图示例](https://jichunhou.me/FebruarySea-Design-Assets/examples/demo.html)，或用下方命令下载绘图库。将 JavaScript 保存为同目录的 `render.mjs`，运行 `node render.mjs` 即可导出跳箱动作的一帧。

```sh
curl -fLO https://jichunhou.me/FebruarySea-Design-Assets/library.mjs
```

```js
import { writeFile } from 'node:fs/promises'
import { library } from './library.mjs'

const frame = library.render('box-jump', { phase: 0.225, style: 'flat' })
await writeFile('jump.svg', frame)
```

## 本地构建

需要 Node.js 22 或更高版本、Python 3 和 pnpm 10。[Workout Motion](modules/workout-motion) 作为 Git 子模块接入，主仓库固定引用[同仓库 workout-motion 分支](https://github.com/februarysea/FebruarySea-Design-Assets/tree/workout-motion)中的一个提交。

```sh
git clone --recurse-submodules https://github.com/februarysea/FebruarySea-Design-Assets.git
cd FebruarySea-Design-Assets
pnpm install --frozen-lockfile
pnpm check
pnpm build:site
pnpm test
pnpm dev
```

启动后访问 [localhost:8080](http://localhost:8080/)。如果克隆时没有拉取子模块，请先执行 `git submodule update --init --recursive`。上面链接的下载包、索引、JavaScript 模块和示例由网站构建过程生成。

## 来源与许可

项目采用 [PolyForm Noncommercial 1.0.0](LICENSE)。再分发时请保留许可及 [NOTICE](NOTICE) 中的必要声明。超出许可范围的用途须事先取得[单独书面授权](COMMERCIAL-LICENSE.md)。

H2 人物和训练动作来自 [Workout Motion](https://github.com/februarysea/FebruarySea-Design-Assets/tree/workout-motion)，保留[原始声明](licenses/NOTICE)。[个人网站改编素材与宠物头像](site/SOURCES.md)沿用[网站许可](licenses/februarysea-site.txt)。[Lucide 图标](licenses/lucide.txt)沿用其自身许可。
