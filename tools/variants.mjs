import {writeFile,mkdir} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {base,devTool} from './source.mjs';
import {size,sampleSize,pixelate} from '../foundations/pixel.mjs';
import {styles} from '../foundations/renderer.mjs';
import {notice} from '../foundations/themes.mjs';
import {siteNotice} from '../site/index.mjs';

const sharp=devTool('sharp');
export const rasterize=(svg,w=sampleSize,h=sampleSize)=>sharp(Buffer.from(svg)).resize(w,h,{fit:"fill"}).ensureAlpha().raw().toBuffer();
export function paths(file){
  return Object.fromEntries(Object.keys(styles).map(mode=>[
    mode,file.replace('assets/','styles/'+mode+'/').replace(/\.svg$/,mode==='pixel'?'.png':'.svg')
  ]));
}
export async function emitVariants(lib, row) {
  const {id}=row, item=lib.index.get(id);
  const files=paths(row.file);
  let flat;
  for(const [style,name] of Object.entries(files)){
    const dest=join(base,name);
    await mkdir(dirname(dest),{recursive:true});
    if(style==='pixel'){
      const raw=pixelate(await rasterize(flat),size,size,item.pixelColors);
      const img=sharp(Buffer.from(raw),{raw:{width:size,height:size,channels:4}});
      const rights=item.h2?notice:item.site||item.kind==='宠物'?siteNotice:'FebruarySea';
      await img.withExif({IFD0:{Copyright: rights,ImageDescription:id+' / Pixel'}}).png({palette:true,colours:64,dither:0}).toFile(dest);
    } else {
      const svg=lib.render(id,{style});
      if(/NaN|Infinity|undefined|var\(--figure/.test(svg)||!svg.startsWith('<svg'))throw Error('无效 SVG '+id+' '+style);
      if(style==='flat')flat=svg;
      await writeFile(dest,svg+'\n');
    }
  }
  row.styles=files;
  if(item.kind==='科研'){
    row.schematic=row.file.replace('assets/','styles/schematic/');
    const dest=join(base,row.schematic);
    await mkdir(dirname(dest),{recursive:true});
    await writeFile(dest,lib.render(id,{style:'schematic'})+'\n');
  }
}
