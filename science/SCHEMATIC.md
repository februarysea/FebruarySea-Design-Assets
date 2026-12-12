# 科研图解 · Schematic

[打开科研素材](https://jichunhou.me/FebruarySea-Design-Assets/#schematic)　[框架样稿](https://jichunhou.me/FebruarySea-Design-Assets/examples/framework.svg)　[样稿绘制代码](framework.mjs)　[配色](../foundations/schematic.mjs)

![合成路网的封路实验](../gallery/framework.png)

## 怎么画一张框架图

1. **固定研究对象。** 先选一个够小的样例，让读者知道哪些点、线或方格在随后的分图中保持不变。
2. **给每幅分图一个任务。** 横向排布 a、b、c，依次呈现场景、操作、比较。分支较多时改为上下两行。使用细灰分隔线和共享图例。
3. **固定对照关系。** 使用  `#21272A` 深色主线、`#B9C0C1` 参照线、`#26768A` 青蓝和 `#A2492D` 锈橙。颜色的具体含义由当前研究决定，同一张图内必须一致。另加形状、虚实或文字，保证灰度下也能分辨。
4. **按阅读尺度安排信息。** 样稿宽 1550 单位，分图标题 29、正文约 22、主要连线 5、辅助线 1.6–2。用无衬线字体，文字保留为 SVG 文本。缩到实际栏宽核对图例、符号与线宽。
5. **从数据构图。** 样稿使用 5 × 5 的等长街段示意网络。两图共用起点和终点，右图关闭一条边，广度优先搜索得到 4 段和 6 段两条最短路径。图中柱长随路线计算，不代表实测数据。

## 取用

```js
import {library, scene, asset} from './library.mjs';
const single = library.render('sci-catchment', {style: 'schematic', background: false});
const pair = scene({width: 800, height: 400, style: 'schematic'}).add(
  asset('sci-roads', {x: 20, y: 20, width: 360}),
  asset('sci-trace', {x: 420, y: 20, width: 360, phase: 0.34})
);
const svg = pair.toSVG();
```

`schematic` 专供 36 件科研素材。整张框架图的分组、图例、标注和计算示例在 [framework.mjs](framework.mjs) 内。框架图与素材均可直接在矢量软件里编辑。
