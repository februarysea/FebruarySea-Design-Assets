// A live example of one two-column scene next to individual assets.
import {join} from 'node:path';
import {devTool,base} from './source.mjs';
import {scene,library,human,platform,arrow} from '../library.mjs';
const sharp=devTool('sharp');
const size=320, gap=8, stride=size+gap, style='nighttide';
const cells=[];
async function insert(svg,x,y){
  const input=await sharp(Buffer.from(svg)).png().toBuffer();
  cells.push({input,left:gap+x*stride,top:gap+y*stride});
}
const jump=scene({style,width:2*size+gap,height:size}).add(
  human({action:'box-jump',phase:.225}),platform({height:76}),arrow()
);
await insert(jump.toSVG(),1,0);
for(const [id,x,y] of [
  ['site-network',0,0],['pet-tangyuan',3,0],
  ['env-pavilion',0,1],['ui-compass',1,1],['pet-doubao',2,1],['sci-surface',3,1]
])await insert(library.render(id,{width:size,style}),x,y);
await sharp({create:{width:stride*4+gap,height:stride*2+gap,channels:3,background:'#111111'}})
  .composite(cells).png().toFile(join(base,'gallery/nighttide.png'));
