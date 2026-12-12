// Build only the new, independent artwork. No workout-motion runtime required.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createLibrary} from '../foundations/library.mjs';
import {size} from '../foundations/pixel.mjs';
import {siteNotice} from '../site/index.mjs';
import {base,devTool} from './source.mjs';
import {rasterize} from './variants.mjs';

const sharp=devTool('sharp');
const library=createLibrary([],{});
const expanded=library.all.filter(item=>item.expanded);
const animations=expanded.filter(item=>item.durationMs&&!item.isometric);
const tiles=expanded.filter(item=>item.kind==='游戏'&&item.tile);
const output=join(base,'sprites');
const licenseFile='licenses/februarysea-site.txt';
const columns=4,rows=4,count=columns*rows;
const phases=Array.from({length:count},(_,i)=>i/count);
const sheetWidth=columns*size,sheetHeight=rows*size;
const digest=buffer=>createHash('sha256').update(buffer).digest('hex');

for(const subdir of ['sheets','tiles','licenses'])await mkdir(join(output,subdir),{recursive:true});
await writeFile(join(output,licenseFile),siteNotice);
assert.equal(await readFile(join(output,licenseFile),'utf8'),siteNotice);

// The library performs quantization once, exactly as in the offline gallery.
// Rendering the pixel-run SVG at its native resolution never interpolates it.
async function pixels(item,phase){
  const svg=await library.renderAsync(item.id,{width:size,style:'pixel',phase,background:false},rasterize);
  const rgba=await rasterize(svg,size,size);
  assert.equal(rgba.length,size*size*4,item.id);
  assert.ok(rgba.some((v,i)=>i%4===3&&v===255),item.id+' 空白帧');
  assert.ok(rgba.some((v,i)=>i%4===3&&v===0),item.id+' 缺少透明背景');
  assert.ok(rgba.every((v,i)=>i%4!==3||v===0||v===255),item.id+' 像素边缘半透明');
  return rgba;
}

async function save(item,file,data,width,height){
  const pet=item.kind==='宠物';
  const dest=join(output,file);
  const png=sharp(data,{raw:{width,height,channels:4}});
  await png.withExif({IFD0:{Copyright:pet?siteNotice:'FebruarySea',ImageDescription:item.id+' / Pixel'}})
    .png({palette:false,compressionLevel:9}).toFile(dest);
  const stored=sharp(dest);
  const m=await stored.metadata();
  assert.ok(m.format==='png'&&m.width===width&&m.height===height&&m.channels===4&&m.hasAlpha,item.id);
  if(pet)assert.ok(m.exif?.includes(Buffer.from(siteNotice)),item.id+' 缺少网站许可');
  const decoded=await stored.raw().toBuffer();
  assert.ok(decoded.equals(data),item.id+' 写出后像素改变');
  return {id:item.id,name:item.name,en:item.en,kind:item.kind,file,width,height,
    ...(pet?{sourceNotice:licenseFile}:{})};
}

async function sheet(item){
  const image=Buffer.alloc(sheetWidth*sheetHeight*4);
  const hashes=[];
  for(const [i,phase] of phases.entries()){
    const frame=await pixels(item,phase);
    const x=(i%columns)*size,y=Math.floor(i/columns)*size;
    for(let row=0;row<size;row++){
      frame.copy(image,((row+y)*sheetWidth+x)*4,row*size*4,(row+1)*size*4);
    }
    hashes.push(digest(frame));
  }
  const unique=new Set(hashes).size;
  assert.ok(unique>1,item.id+' 所有相位相同');
  const info=await save(item,'sheets/'+item.id+'.png',image,sheetWidth,sheetHeight);
  return {...info,columns,rows,frameWidth:size,frameHeight:size,frameCount:count,order:'row-major',
    durationMs:item.durationMs,frameDurationMs:item.durationMs/count,phases,keyframes:item.frames,
    uniqueFrameCount:unique};
}

async function tile(item){
  const frame=await pixels(item,0);
  const {x,y,size:side,exits}=item.tile;
  const scale=size/360;
  const left=x*scale,top=y*scale,width=side*scale;
  assert.ok([top,left,width].every(Number.isInteger)&&left>=0&&top>=0&&top+width<=size&&left+width<=size,item.id);
  assert.equal(width,64);
  const data=await sharp(frame,{raw:{width:size,height:size,channels:4}})
    .extract({left,top,width,height:width}).raw().toBuffer();
  assert.ok(data.every((v,i)=>i%4!==3||v===255),item.id+' 地块有透明缝隙');
  assert.match(exits,/^[NESW]*$/);
  const info=await save(item,'tiles/'+item.id+'.png',data,width,width);
  return {...info,exits,sourceCrop:{left,top,width,height:width,sourceWidth:size,sourceHeight:size}};
}

const index={format:'PNG',channels:'RGBA8',origin:'top-left',units:'px',style:'pixel',
  directions:{N:'上',E:'右',S:'下',W:'左'},sheets:[],tiles:[]};
for(const item of animations)index.sheets.push(await sheet(item));
for(const item of tiles)index.tiles.push(await tile(item));
for(const [items,out] of [[animations,index.sheets],[tiles,index.tiles]]){
  assert.deepEqual(items.map(a=>a.id),out.map(a=>a.id));
  assert.equal(new Set(out.map(a=>a.file)).size,items.length);
}
await writeFile(join(output,'index.json'),JSON.stringify(index,null,2)+'\n');
console.log(index.sheets.length,'张精灵图，共',index.sheets.length*count,'帧，另有',index.tiles.length,'个地块');
const repeats=index.sheets.filter(a=>a.uniqueFrameCount<count);
if(repeats.length)console.log('有重复相位的循环',repeats.map(a=>[a.id,a.uniqueFrameCount]));
