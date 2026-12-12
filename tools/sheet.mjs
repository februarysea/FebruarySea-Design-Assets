import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {base,devTool} from './source.mjs';
import {themes} from '../foundations/themes.mjs';
const sharp=devTool('sharp');
const data=JSON.parse(await readFile(join(base,'assets/index.json'),'utf8'));
const items=new Map(data.map(a=>[a.id,join(base,a.file)]));
const ids=['h2-three-quarter','obj-laptop','env-oak','env-pavilion','box-jump','sci-surface','dia-trajectory','ui-compass','fx-ripple','obj-crate'];
const images=await Promise.all(ids.map(async(id,i)=>({
  input:await sharp(items.get(id)).resize(310,310).png().toBuffer(),
  top:Math.floor(i/5)*328+12,left:Math.floor(i%5)*328+9
})));
await sharp({create:{width:1640,height:660,channels:3,background:themes.paper.paper}})
.composite(images).png().toFile(join(base,'gallery/preview.png'));
