# 个人网站素材来源

来源为 [februarysea.github.io 的 4725bab 版本](https://github.com/februarysea/februarysea.github.io/tree/4725bab5da7e1c1fa8893ebc854089be7978954f)。以下路径均相对于该仓库。网站以 Bento Portfolio 为基础，保留[原仓库许可全文](../licenses/februarysea-site.txt)及其版权声明。每幅独立 SVG 的 `metadata` 也包含这份许可。

| ID | 上游文件与行号 | 改编范围 |
| --- | --- | --- |
| `site-cat` | `src/components/CatPlaceholder.astro` 2–5、11–13 | 保留头部、五官、胡须的路径，去掉外围占位框。 |
| `site-cards` | `src/components/LinkOutbound.astro` 9–30、63–71、80–91 | 双人头像卡、三点气泡和右上箭头。沿用 5.5 秒周期，调整气泡高度以留出间距。 |
| `site-offices` | `src/components/LinkOutbound.astro` 34–56、72–79、92–99 | 保留三栋楼、两组窗灯、门和箭头，窗灯错开半个周期。 |
| `site-network` | `src/components/IntroCard.astro` 8–99 | 保留 8 个主节点、13 条边、3 个散点和 5 条信号路线。重新居中以显示完整圆环，统一信号周期，使首尾衔接。 |
| `site-life` | `src/components/GameOfLife.astro` 2–9、18–23、60–78 | 取滑翔机和闪烁器两种种子及环绕边界的邻格规则。在 20×20 方格中固定各 4 组种子，80 代后回到起点。 |
| `site-pulse` | `src/components/Pulse.astro` 1–6 | 取实心圆点和向外消散的波纹，改为两道错开半周期的圆环。 |

动态图片由 `render(palette, style, phase)` 生成一帧。相位 0 和 1 的图形相同。导出的 SVG 仅包含图形与来源信息，不依赖网站框架或外部脚本。剪影的五官、头像和窗户均使用透明镂空。

## 两只猫的头像

`src/components/PetsCard.astro` 第 3–4、30、46 行引用了以下两张 1254 × 1254 透明 PNG。原图逐字节保存在 [originals](originals/) 中。网页使用的体重、年龄等数据未导入。

| ID | 网站源文件 | 头像特征 |
| --- | --- | --- |
| `pet-doubao` | [src/assets/pets/doubao-pixel.png](originals/doubao-pixel.png) | 豆包，虎斑，黄绿眼睛、尖耳、额头深色斑纹 |
| `pet-tangyuan` | [src/assets/pets/tangyuan-pixel.png](originals/tangyuan-pixel.png) | 汤圆，布偶，蓝眼睛、奶白色长毛与粉耳 |

[两套矢量头像](pets.mjs)以各自的外形特征为依据绘制，SVG 内可独立调整眼睛、毛色、花纹和胡须。两份 96 × 96 游戏像素图从彩色矢量版采样，单独保留每只猫的毛色与虹膜色。
