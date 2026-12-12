# workout-motion

[主项目](https://github.com/februarysea/FebruarySea-Design-Assets/tree/main) · [在线资产库](https://jichunhou.me/FebruarySea-Design-Assets/) · [English](README.md)

本分支是 FebruarySea 设计资产库的动作绘制引擎，包含 500 个 SVG 动作。H2 接口可在 Node.js 中渲染单帧，或在浏览器中播放动作。它不依赖前端框架，也没有运行时依赖。完整资产库和网站由主分支维护。

## 独立构建

使用 Node.js 20 或更高版本和 pnpm 10.28.2。只需要动作库时，运行以下命令。

```sh
git clone -b workout-motion --single-branch https://github.com/februarysea/FebruarySea-Design-Assets.git workout-motion
cd workout-motion
pnpm install --frozen-lockfile
pnpm check
pnpm build
```

构建后，`dist/` 存放 JavaScript 模块和 TypeScript 类型声明，`assets/<id>.svg` 存放每个动作进度为 20% 时的静态图，`assets/manifest.json` 是动作清单。目录顺序可能变化，请用动作 ID 引用素材。

## 渲染单帧

将示例保存为项目根目录下的 `frame.mjs`，执行 `node frame.mjs` 即可得到双脚跳箱的腾空姿势。

```js
import { writeFile } from 'node:fs/promises';
import { exerciseIds, getExercise, renderSvg } from './dist/h2.js';

const id = 'box-jump';
console.log(exerciseIds.length, getExercise(id).keyframes);
const svg = renderSvg(id, { phase: 0.225, size: 512, title: '双脚跳箱' });
await writeFile('box-jump.svg', svg);
```

`phase` 在 0 到 1 之间，表示一次动作的进度。带 `isometric` 标记的动作保持静止。以包的方式使用时，H2 入口是 `@februarysea/workout-motion/h2`。为兼容旧项目，包根入口保留七个旧版图稿。

## 播放动作

将以下 HTML 放在与 `dist/` 同级的位置，通过 HTTP 打开。保留完整的 `dist/` 目录，以便浏览器载入模块。

```html
<div id="motion" style="width:320px;height:320px;background:#151718"></div>
<button id="play">播放</button>
<button id="pause">暂停</button>
<script type="module">
  import { createPlayer } from './dist/h2.js';
  const player = createPlayer(document.querySelector('#motion'), 'box-jump', {
    autoplay: false, title: '双脚跳箱'
  });
  document.querySelector('#play').onclick = () => player.play();
  document.querySelector('#pause').onclick = () => player.pause();
</script>
```

使用 `player.seek(0.225)` 定位到指定姿势，使用 `player.setSpeed(0.5)` 半速播放。移除容器前调用 `player.destroy()`。播放器默认遵循系统的减少动态效果设置。

图稿用于动作可视化。使用时请参阅[许可协议](LICENSE)、[署名声明](NOTICE)与[商业授权说明](COMMERCIAL-LICENSE.md)。
