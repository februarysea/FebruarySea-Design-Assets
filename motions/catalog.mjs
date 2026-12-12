import { readFile, writeFile } from 'node:fs/promises';
import {source} from '../tools/source.mjs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const defaultRoot = source;

// Stable numbers and publication status come from a small registry. Poses,
// names and timing are always loaded from the pinned motion engine.
async function registry() {
  const entries=JSON.parse(await readFile(new URL('./registry.json',import.meta.url),'utf8'));
  const seen=new Set();
  for(const [id,{number,status}] of Object.entries(entries)){
    if (!Number.isSafeInteger(number)||number<1||number===115||seen.has(number))throw Error('Invalid or reserved motion number '+id);
    if (!['confirmed','revised','pending'].includes(status))throw Error('Missing motion status '+id);
    seen.add(number);
  }
  return entries;
}

const range = (from, to) => Array.from({length: to - from + 1}, (_, i) => from + i);
const groups = [
  ['跳跃与腾空', [20,21,22,...range(145,167),214,233,...range(302,313),...range(322,327),...range(362,375),382,383,499]],
  ['奔跑与变向', [102,215,228,229,234,235,...range(314,321),...range(328,341),419,...range(470,485)]],
  ['行走与登阶', [51,123,127,141,142,143,188,211,212,231,232,267,284,400,405,439,459,461,469,498]],
  ['支撑与平衡', [4,5,8,76,99,100,101,105,106,107,108,109,110,122,185,242,246,247,248,249,250,251,286,287,288,289,291,293,421,422,423,424,426,429,431,433,434,437,438,440,441,444,446,448,449,454,466]],
  ['推举与伸展', [1,10,11,19,23,25,30,31,34,35,36,37,60,62,67,68,69,75,85,86,90,92,93,94,95,128,131,136,137,181,182,195,200,240,241,253,254,257,263,290,345,350,351,356,358,391,394,401,402,416,428,435,436,453,467]],
  ['牵拉与悬垂', [7,9,13,14,15,16,26,27,33,42,43,44,49,50,63,65,80,81,87,96,118,124,125,126,130,172,178,179,196,199,245,252,255,259,292,342,343,354,355,360,386,387,395,396,404,409,412,430,442]],
  ['下蹲与起身', [2,3,18,24,46,47,48,55,66,97,98,144,192,193,243,258,282,283,285,352,353,388,390,398,410,413,420,432,445,451,458,463,465]],
  ['弯曲与旋转', [12,17,38,39,40,57,71,72,74,77,84,91,111,112,113,114,116,117,119,120,121,129,133,139,140,171,174,175,176,180,183,184,190,191,198,201,244,256,260,264,346,347,349,357,359,361,399,403,407,408,411,415,417,425,427,443,455,456,464]],
  ['搬运与投掷', [28,29,134,135,138,197,238,239,...range(376,381),384,385,389,392,450,452,457,460,462,468]],
  ['拉伸与活动', [173,...range(202,210),213,...range(216,227),...range(268,281),...range(294,301),447]],
  ['节奏与有氧', [230,236,237,...range(486,497),500,501]],
  ['力量训练', [6,32,41,45,52,53,54,56,58,59,61,64,70,73,78,79,82,83,88,89,103,104,132,168,169,170,177,186,187,189,194,261,262,265,266,344,348,393,397,406,414,418]],
];

const byNumber = new Map();
for (const [category, numbers] of groups) {
  for (const number of numbers) {
    if (byNumber.has(number)) throw Error('动作主分类重复 #' + number);
    byNumber.set(number, category);
  }
}

// Use only concrete terms that occur in the source's own labels, captions
// or keyframe descriptions. Categories are filters, never tag generators.
const literalTerms = [
  '杠铃 哑铃 六角杠 壶铃 地雷杆 双杠 单杠 杆身 横杆 杠片 握把 滑轮 手柄 绳索 绳把 弹力带 沙袋 瑞士球 药球 墙球 悬吊带 悬挂带',
  '器械 史密斯 蝴蝶机 划船机 跑步机 登阶机 椭圆机 滑雪机 单车 战绳 跳绳 雪橇 健腹轮 敏捷梯 锥桶 低栏 微栏 起跑器 滑盘 滑垫',
  '台面 箱顶 跳箱 台阶 高台 低台 椅子 长凳 平凳 墙面 地面 门框 踏板 坐垫 靠垫 腕力卷轴 卷轴',
  '双脚 单脚 双腿 单腿 左脚 右脚 前脚掌 脚后跟 肩胛 躯干 膝盖 骨盆 胸前 头顶 双手 单手 左手 右手 双臂 单臂 手掌 前臂 手腕',
  '站姿 坐姿 跪姿 半跪 俯卧 仰卧 侧卧 站立 并腿 分腿 反握 正握 交替 交叉 侧向 前后 向上 向下 向前 向后 向左 向右',
  '行走 步行 踏步 滑步 跑步 起跑 变向 冲刺 前冲 后退 制动 折返 转身 转向 加速 急停 起跳 腾空 落地 蹬地 收腿 跨步 登阶 越栏 预摆 摆臂',
  '空心体 前后摇 平板支撑 反向',
  '蹲下 下蹲 深蹲 弓步 站起 起身 坐下 俯身 爬行 旋转 转体 屈膝 伸膝 屈髋 伸髋 抬膝 外展 内收 屈肘 伸肘 抬腿 侧屈',
  '握持 悬垂 支撑 卧推 硬拉 弯举 平举 推举 抓举 下压 下拉 划船 引体 俯卧撑 臀桥 卷腹 倒立 提踵 伸展 外旋 内旋 屈伸 换手 交接 传球 抛接 砸地',
].join(' ').split(' ');

function literalTags(name, description, frames) {
  const source = [name, description, ...frames.map(frame => frame.label)].join(' ');
  return literalTerms.filter(term => source.includes(term));
}

// Prefer a distinctive source keyframe. Five original studies have no named
// keyframes. A thumbnail sample for these must not create new review metadata.
function posterPhase({number, frames, isometric}) {
  if (isometric) return 0;
  if (!frames.length) return .44;
  const landmark = frames.find(frame => /腾空|侧向收腿|空中|越线|越栏|过脚|放球|伸臂释放/.test(frame.label));
  if (landmark) return landmark.phase;
  if ([51,101,105,109,116,117,120,188,193,209,210,211,215,234,235,238,239,245,267,273,276,277,278,280,296,328,335,385,405,426,429,436,446,458,490].includes(number)) return frames[1].phase;
  if ([474,475,476,477].includes(number)) return frames[0].phase;
  return frames[Math.floor(frames.length / 2)].phase;
}

export async function readCatalog(root = defaultRoot) {
  const records = await registry();
  const { exerciseIds, getExercise } = await import(pathToFileURL(resolve(root, 'dist', 'h2.js')).href);
  const live = new Set(exerciseIds);
  if (live.size !== Object.keys(records).length || Object.keys(records).some(id=>!live.has(id)))
    throw Error('Motion IDs differ between modules/workout-motion and motions/registry.json');
  if (live.size !== exerciseIds.length) throw Error('运行库包含重复动作 ID。');
  const rows = exerciseIds.map(id => {
    const number = records[id].number;
    if (!Number.isInteger(number)) throw Error('动作缺少工作台固定编号 ' + id);
    const {chinese:name, label:en, subtitle:description, durationMs, isometric = false, keyframes:frames = []} = getExercise(id);
    return {
      id, number, name, en, description, durationMs, isometric, frames,
      status: records[id].status,
      category: byNumber.get(number) ?? '其他动作',
      tags: literalTags(name, description, frames),
      poster: posterPhase({number, frames, isometric}),
    };
  });
  return rows.sort((a,b) => a.number - b.number);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = await readCatalog();
  await writeFile(new URL('./catalog.json', import.meta.url), JSON.stringify(rows, null, 2) + '\n');
  console.log('动作目录已更新，共 ' + rows.length + ' 项。');
}
