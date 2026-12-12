import {join} from 'node:path';
import {devTool,base} from './source.mjs';
import {library} from '../library.mjs';
import {rasterize} from './variants.mjs';
const sharp=devTool('sharp');
const groups=[
  ['宠物','PETS','pet-doubao-wave','pet-tangyuan-sleep','pet-doubao-run'],
  ['人物','DAILY LIFE','daily-read','daily-lecture','daily-bike'],
  ['建筑','ARCHITECTURE','arch-library','arch-cafe','arch-windmill'],
  ['自然','NATURE','nature-sakura','nature-breaker','nature-falls'],
  ['物件','OBJECTS','obj-camera','obj-backpack','obj-coffee'],
  ['科研','RESEARCH','sci-catchment','sci-observation','sci-loop'],
  ['游戏','GAME ART','game-chest','game-lantern','game-portal-pad'],
  ['装饰','DECORATION','deco-frame-laurel','deco-label-ticket','deco-tile-quilt']
];
const cells=[],width=1440,height=1060;
for(const [i,[kind,en,...ids]] of groups.entries()){
  const left=30+(i%2)*700,top=24+Math.floor(i/2)*256;
  const n=library.recent.filter(a=>a.kind===kind).length;
  const title='<svg xmlns="http://www.w3.org/2000/svg" width="680" height="245"><rect width="680" height="245" rx="14" fill="#ffffff"/><text x="24" y="37" font-family="PingFang SC, sans-serif" font-weight="600" font-size="23" fill="#1b2940">'+kind+'</text><text x="94" y="36" fill="#58747a" font-family="Menlo, monospace" font-size="16" letter-spacing="2">'+en+'</text><text text-anchor="end" x="652" y="36" fill="#26768a" font-family="Menlo, monospace" font-size="20">'+n+'</text></svg>';
  cells.push({input:Buffer.from(title),left,top});
  for(const [j,id] of ids.entries()){
    const style=kind==='科研'?'schematic':'flat';
    const svg=await library.renderAsync(id,{style,width:190},rasterize);
    cells.push({input:await sharp(Buffer.from(svg)).png().toBuffer(),left:left+30+215*j,top:top+47});
  }
}
await sharp({create:{width,height,channels:3,background:'#eeefec'}}).composite(cells).png().toFile(join(base,'gallery/expansion.png'));
