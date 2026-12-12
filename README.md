# FebruarySea Design Assets

[中文](README.zh-CN.md) · [Browse all 791 assets](https://jichunhou.me/FebruarySea-Design-Assets/) · [Download the offline library](https://jichunhou.me/FebruarySea-Design-Assets/exports/FebruarySea-Design-Assets.zip) · [Download the 244-asset expansion](https://jichunhou.me/FebruarySea-Design-Assets/exports/FebruarySea-244.zip)

A personal library of illustrations, diagrams and game sprites for drawings, slides and games. Pick an asset in the gallery, compare styles, then export a transparent PNG or an editable SVG. For animations, scrub to a frame or export a sprite sheet.

![Selections from the 244-asset expansion](gallery/expansion.png)

## Explore the collection

| Collection | Contents |
| --- | --- |
| [Workout Motion](https://jichunhou.me/FebruarySea-Design-Assets/#motions) | 475 animated exercises and 25 static holds. [Open a squat](https://jichunhou.me/FebruarySea-Design-Assets/?motion=squat) |
| [Illustrations](https://jichunhou.me/FebruarySea-Design-Assets/#new) | 33 character views and poses, 50 objects, 34 nature illustrations and 34 buildings and structures |
| [Pets](https://jichunhou.me/FebruarySea-Design-Assets/#pets) | Doubao and Tangyuan, each with a portrait and 12 actions |
| [Science and diagrams](https://jichunhou.me/FebruarySea-Design-Assets/#schematic) | 36 scientific illustrations and 7 diagram elements. [Download an editable example](https://jichunhou.me/FebruarySea-Design-Assets/examples/framework.svg) |
| [Games and graphics](https://jichunhou.me/FebruarySea-Design-Assets/#games) | 30 game assets, 6 interface elements, 5 effects and 30 decorations |

The gallery includes **552 playable assets**. Search by exercise ID, equipment or pose. Of the 500 motions, 43 are confirmed, 93 have revisions awaiting review and 364 await initial review. Use these as visual references. Scientific examples use synthetic data.

Choose **Line**, **Flat**, **Silhouette**, **Pixel**, **Blueprint** or [**Nighttide**](https://jichunhou.me/FebruarySea-Design-Assets/#nighttide). The 36 scientific illustrations also have a dedicated schematic style.

![A comparison of the six styles](gallery/styles.png)

## Use the files

- **Slides and drawings** — [Browse the asset index](https://jichunhou.me/FebruarySea-Design-Assets/assets/index.json). Use SVG for editable paths or PNG when your slide editor has trouble displaying masks.
- **Games** — [Browse the sprite index](https://jichunhou.me/FebruarySea-Design-Assets/sprites/index.json). The expansion includes 72 animated sheets with 16 frames each. Slice into a 4 × 4 grid of 96 × 96 px cells and read left to right, starting at the top. The eight seamless terrain tiles are 64 × 64 px.
- **Code** — [Try the composition demo](https://jichunhou.me/FebruarySea-Design-Assets/examples/demo.html) or download the generated module below. Save the JavaScript as `render.mjs` beside the module and run `node render.mjs` to write a single frame.

```sh
curl -fLO https://jichunhou.me/FebruarySea-Design-Assets/library.mjs
```

```js
import { writeFile } from 'node:fs/promises'
import { library } from './library.mjs'

const frame = library.render('box-jump', { phase: 0.225, style: 'flat' })
await writeFile('jump.svg', frame)
```

## Build locally

Use Node.js 22+, Python 3 and pnpm 10. The main repository pins [Workout Motion](modules/workout-motion) as a Git submodule from the [workout-motion branch](https://github.com/februarysea/FebruarySea-Design-Assets/tree/workout-motion) of this repository.

```sh
git clone --recurse-submodules https://github.com/februarysea/FebruarySea-Design-Assets.git
cd FebruarySea-Design-Assets
pnpm install --frozen-lockfile
pnpm check
pnpm build:site
pnpm test
pnpm dev
```

Open [localhost:8080](http://localhost:8080/). If you already cloned without submodules, run `git submodule update --init --recursive` before building. The published downloads, indexes, JavaScript module and examples linked above are generated during the site build.

## Credits and license

See [PolyForm Noncommercial 1.0.0](LICENSE) and [NOTICE](NOTICE). Keep the license and required notice when redistributing. Uses outside the permitted purposes require [separate written permission](COMMERCIAL-LICENSE.md).

The H2 character and exercise illustrations come from [Workout Motion](https://github.com/februarysea/FebruarySea-Design-Assets/tree/workout-motion) under its [original notice](licenses/NOTICE). [Website adaptations and pet portraits](site/SOURCES.md) retain the [website license](licenses/februarysea-site.txt). [Lucide icons](licenses/lucide.txt) retain their own license.
