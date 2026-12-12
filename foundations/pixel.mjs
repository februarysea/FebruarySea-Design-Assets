// Build a new sprite on a fixed grid from a supersampled, flat-color pose.
// Four samples per axis keep narrow strokes connected. A single pixel is
// assigned one palette index. There are no semi-transparent edge pixels.
export const size=96;
export const sampleSize=4*size;
const hexes=['000000','1b2338','3e4964','718198','a4b6c8','dae5e5','fff7e4',
  '8c422f','ca684a','f5a36e','ffce9d','ffe0bf','943653','ee5345','fc8764',
  'c78b38','f5bd4c','f9dc82','235963','388d8d','62c4ae','aae0bc','527454',
  '89ad60','304f87','4c82c1','87c3e4','604b8d','a88ace','ba6351','825741','b28262','22717c'];
const rgb=h=>[0,2,4].map(n=>parseInt(h.slice(n,n+2),16));
const baseColors=hexes.map(rgb);
const shadows=[0,1,1,2,3,4,5,1,7,8,9,10,1,12,13,7,15,16,1,18,19,20,18,22,1,24,25,1,27,7,7,30,18];
const baseLut=new Uint8Array(32768);
function nearest(r,g,b,colors,lut){
  const key=(r>>3)<<10|(g>>3)<<5|(b>>3);
  if(lut[key])return lut[key];
  // Use the centre of a colour bin, so that sample order cannot affect the palette.
  r=(r&248)+4;g=(g&248)+4;b=(b&248)+4;
  let best=1,d=1e9;
  for(let i=1;i<colors.length;i++){
    const [x,y,z]=colors[i];
    const w=2*(r-x)**2+3*(g-y)**2+2*(b-z)**2;
    if(w<d){d=w;best=i}
  }
  return lut[key]=best;
}
export function pixelate(data,w=size,h=size,extraColors){
  if(data.length!==w*h*64)throw Error('像素采样画布尺寸错误');
  // A portrait may need an exact coat or iris color. Keep its lookups local
  // so rendering a pet can never alter the color quantization of other assets.
  const colors=extraColors?baseColors.concat(extraColors.map(rgb)):baseColors;
  const lut=extraColors?new Uint8Array(32768):baseLut;
  const raw=new Uint8Array(w*h),counts=new Uint16Array(colors.length);
  const at=(x,y)=>x>=0&&x<w&&y>=0&&y<h?raw[y*w+x]:0;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    counts.fill(0);
    let alpha=0,low=0;
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){
      const a=((4*j+y)*4*w+i*4+x)*4;
      const opacity=data[a+3];
      if(opacity<35)continue;
      alpha+=opacity;
      const c=nearest(data[a],data[a+1],data[a+2],colors,lut);
      counts[c]+=opacity;
      if(c===1||c===2)low+=opacity;
    }
    if(alpha<410)continue;
    let best=1;
    for(let k=2;k<counts.length;k++)if(counts[k]>counts[best])best=k;
    if(low>1220)best=1;
    raw[j*w+i]=best;
  }
  const out=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let c=at(x,y);
    const up=at(x,y-1),left=at(x-1,y),right=at(x+1,y),down=at(x,y+1);
    if(!c){
      if(!(up||left||right||down))continue;
      // Outline broad shapes, leave one-pixel technical lines thin.
      if(!((up&&at(x,y-2))||(left&&at(x-2,y))||(down&&at(x,y+2))||(right&&at(x+2,y))))continue;
      c=1;
    }else if(c>2&&up===c&&left===c&&(right!==c||down!==c)){
      c=shadows[c]??c;
    }
    const off=(y*w+x)*4;
    out.set(colors[c],off);out[off+3]=255;
  }
  return out;
}
// A pixel-preserving vector export. Pixel runs are editable path geometry.
export function pixelSVG(data,width=384,background='',metadata='',cols=size,rows=size){
  const paths=new Map();
  for(let y=0;y<rows;y++)for(let x=0;x<cols;){
    const offset=4*(y*cols+x);
    if(!data[offset+3]){x++;continue}
    const rgb=(data[offset]<<16)+(data[offset+1]<<8)+data[offset+2];
    let end=x+1;
    while(end<cols){
      const k=4*(y*cols+end);
      if(!data[k+3]||(data[k]<<16)+(data[k+1]<<8)+data[k+2]!==rgb)break;
      end++;
    }
    paths.set(rgb,(paths.get(rgb)||'')+'M'+x+' '+y+'h'+(end-x)+'v1h-'+(end-x)+'Z');
    x=end;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width*rows/cols}" viewBox="0 0 ${cols} ${rows}" shape-rendering="crispEdges">${metadata}${background?'<rect width="100%" height="100%" fill="'+background+'"/>':''}`+
  Array.from(paths,([col,d])=>'<path fill="#'+col.toString(16).padStart(6,'0')+'" d="'+d+'"/>').join('')+'</svg>';
}
export async function fromFlat(svg,rasterize,width,bg,extraColors){
  const data=pixelate(await rasterize(svg),size,size,extraColors);
  const metadata=svg.match(/<(metadata|desc)\b[^>]*>[\s\S]*?<\/\1>/g)?.join('')||'';
  return pixelSVG(data,width,bg,metadata);
}

// Sample after composition so the object's outline follows the true occlusion.
export async function pixelScene(scene,rasterize,cols=160){
  if(!Number.isInteger(cols)||cols<24||cols>512)throw Error('像素画宽度应为 24–512 的整数');
  const svg=scene.toSVG();
  const [,w,h]=svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const rows=Math.round(cols*Number(h)/Number(w));
  if(!rows||rows>1024)throw Error('像素画纵横比超出范围');
  const data=pixelate(await rasterize(svg,4*cols,4*rows),cols,rows);
  return pixelSVG(data,Number(w),'',svg.match(/<metadata\b[^>]*>[\s\S]*?<\/metadata>/g)?.join('')||'',cols,rows);
}
