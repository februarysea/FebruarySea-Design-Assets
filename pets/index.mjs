import {doubao,tangyuan} from '../site/pets.mjs';
import {siteNotice} from '../site/index.mjs';
import {drawing} from './drawing.mjs';
import {loaf,seated,sleeping,yarn} from './poses.mjs';
import {gait,pounce,stretch} from './gait.mjs';

const poses=[
  ['sit','正坐','Sitting',seated,3600,.23,'前爪并排着地，头部随呼吸轻抬，尾尖在身后摆动。','坐姿 正面 摇尾','坐定 抬头 吸气 眨眼'],
  ['loaf','香箱卧','Loaf',loaf,4600,.21,'前爪收起，胸口贴近地面，露出向上弯的尾尖。','趴卧 香箱 蹲卧','伏下 侧头 抬胸 回头'],
  ['walk','散步','Walking',gait,1250,.025,'侧面四拍步行，前后脚交替承重，尾巴向上弯。','走 走路 步行 侧面','后脚着地 前脚前伸 交替迈步 前脚落地'],
  ['run','奔跑','Running',gait,680,.24,'快速向前跑，背部在前脚和后脚着地时交替伸缩。','跑步 疾跑 侧面','后脚发力 前伸 前脚承重 收腿'],
  ['stretch','伸懒腰','Stretching',stretch,3400,.48,'前爪向前伸展，胸部下沉，臀部高抬，眼睛轻闭。','拉伸 侧面 弓背','站立 压低肩膀 伸展 起身'],
  ['sleep','蜷睡','Asleep',sleeping,5100,.34,'闭眼蜷成一圈，尾巴围住脸颊，背部随呼吸起伏。','闭眼 睡觉 蜷缩 团睡','呼气 吸气 背部抬高 放松'],
  ['wave','抬爪招手','Waving',seated,2200,.26,'坐姿抬起一只前爪，露出肉垫，向左右挥动。','招手 打招呼 坐姿 爪垫','抬爪 向外挥 收拢 向内挥'],
  ['pounce','向前扑跃','Pouncing',pounce,1450,.47,'从伏低的姿势起跳，前爪向前扑，落地屈腿缓冲。','跳跃 扑跳 起跳','伏低 起跳 腾空 落地'],
  ['back','背坐甩尾','Tail swish',seated,2900,.1,'背对镜头坐下，耳朵随头摆动，尾尖在身侧摇摆。','背面 坐姿 尾巴','背坐 向右偏头 尾尖抬起 向左偏头'],
  ['groom','抬爪洗脸','Grooming',seated,2300,.43,'闭着眼坐直，前爪从脸颊擦到耳边。','洗脸 舔爪 清洁','抬爪 擦脸 擦过耳边 收爪'],
  ['yarn','拍毛线球','Yarn ball',yarn,1850,.19,'伏身伸出前爪，拍动滚来滚去的毛线球。','毛球 游戏 玩耍 扑球','拍球 滚动 抬爪 伸爪'],
  ['yawn','打哈欠','Yawning',loaf,3200,.5,'趴卧时仰起头，眼睛眯起，嘴巴张开又合拢。','困倦 张嘴 趴卧 表情','睁眼 仰头 张嘴 合嘴']
];
export const assets=[doubao,tangyuan].flatMap(cat=>poses.map(([key,cn,en,draw,durationMs,poster,description,tags,frames])=>{
  const id='pet-'+cat.en.toLowerCase()+'-'+key;
  const name=cat.name+' · '+cn;
  return {id,name,en:cat.en+' / '+en,kind:'宠物',description,
    tags:['猫','猫咪','cat','pet','全身',cat.name,cat.en,...cat.tags,...tags.split(' ')],
    pixelColors:Object.values(cat.palette).map(hex=>hex.slice(1)),durationMs,poster,
    frames:frames.split(' ').map((label,i)=>({label,phase:i/4})),
    render(palette,style,phase=poster){
      const r=drawing(cat,palette,style);
      const art=draw(r,phase%1,key);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" role="img" aria-label="${name}" stroke-linejoin="round" stroke-linecap="round"><metadata>${siteNotice}</metadata><title>${name}</title>${r.mask(art,id+'-mask')}</svg>`;
    }};
}));
