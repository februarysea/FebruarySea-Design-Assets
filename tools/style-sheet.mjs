// Compare like for like: the same camera and pose across each row.
import {join} from 'node:path';
import {runtime,devTool,base} from './source.mjs';
import {createLibrary} from '../foundations/library.mjs';
import {styles} from '../foundations/renderer.mjs';
import {rasterize} from './variants.mjs';
import catalog from '../motions/catalog.json' with {type:'json'};
const lib=createLibrary(catalog,await runtime()),sharp=devTool('sharp');
const ids=process.argv[2]?.split(',')??['box-jump','obj-laptop','env-pavilion','site-cat'];
const cells=[];
const cell=270;
const names=Object.keys(styles).map(s=>s.toUpperCase());
for(const [i,id] of ids.entries()){
 let j=0;
 for(const style of Object.keys(styles)){
  const svg=await lib.renderAsync(id,{width:cell,style},rasterize);
  if(!i){
   const title='<svg width="270" height="48" xmlns="http://www.w3.org/2000/svg"><text x="135" y="31" font-family="Arial" font-size="15" letter-spacing="2" font-weight="bold" text-anchor="middle" fill="#445161">'+names[j]+'</text></svg>';
   cells.push({input:Buffer.from(title),left:j*cell,top:0});
  }
  const img=await sharp(Buffer.from(svg)).png().toBuffer();
  cells.push({input:img,left:j*cell,top:48+i*cell});
  j++;
 }
}
await sharp({create:{width:cell*names.length,height:ids.length*cell+48,channels:3,background:'#ffffff'}})
.composite(cells).png().toFile(process.argv[3]??join(base,'gallery/styles.png'));
