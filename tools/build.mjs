import {writeFile,readFile,copyFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {base,source,runtime,devTool} from './source.mjs';
import {createLibrary} from '../foundations/library.mjs';
import {readCatalog} from '../motions/catalog.mjs';
import {notice} from '../foundations/themes.mjs';
import {emitVariants} from './variants.mjs';
import {siteNotice} from '../site/index.mjs';
import {styles} from '../foundations/renderer.mjs';

const engine=devTool('esbuild');
const catalog=await readCatalog(source);
const lib=createLibrary(catalog,await runtime());
// Local file URLs have opaque origins in browsers. Embed download data in
// the offline gallery only, so the exact PNG bytes can be saved from file://.
const originals={};
for(const {originalPng} of lib.all){
  if(originalPng)originals[originalPng]='data:image/png;base64,'+await readFile(join(base,originalPng),'base64');
}
await mkdir(join(base,'licenses'),{recursive:true});
for (const name of ['LICENSE','NOTICE','COMMERCIAL-LICENSE.md']){
  await copyFile(join(source,name),join(base,'licenses',name));
}
const iconNames=['Search','Play','Pause','Download','ArrowDownToLine','X','ChevronLeft','ChevronRight','Sun','Moon','Check','ArrowUpRight','SlidersHorizontal','ArrowLeft','ArrowRight','Copy'];
const lucide=devTool('lucide');
const icons=Object.fromEntries(iconNames.map(name=>[name,lucide[name]]));
const require=createRequire(import.meta.url);
const iconLicense=await readFile(require.resolve('lucide/LICENSE'),'utf8');
await writeFile(join(base,'licenses/lucide.txt'),iconLicense);
const bundle=async(entry,format,embedded={})=>engine.build({
  entryPoints:[join(base,entry)],format,platform:'browser',
  alias:{'h2-source':join(source,'dist/h2.js'),'character-source':join(source,'dist/review.js')},
  define:{__CATALOG__:JSON.stringify(catalog),__ICONS__:JSON.stringify(icons),
    __ORIGINALS__:JSON.stringify(embedded)},
  bundle:true,minify:true,charset:'utf8',write:false,target:'es2022',banner:{js:'/*! '+notice+' • See licenses/LICENSE and licenses/NOTICE. Icons: licenses/lucide.txt • Site components: '+siteNotice+' */'}
});
const [compiled,sdk,web]=await Promise.all([
  bundle('gallery/app.mjs','iife',originals),
  bundle('gallery/sdk.mjs','esm'),
  bundle('gallery/app.mjs','iife')
]);
await writeFile(join(base,'gallery/web.js'),web.outputFiles[0].contents);
await writeFile(join(base,'gallery/library.js'),compiled.outputFiles[0].contents);
await writeFile(join(base,'library.mjs'),sdk.outputFiles[0].contents);
if(process.argv.includes('--code-only')){console.log('离线预览和接口已更新');process.exit(0)}
const manifest=[];
for(const a of lib.all){
  const filename='assets/'+a.kind+'/'+(a.number?String(a.number).padStart(3,'0')+'-':'')+a.name.replace(/[\\/:*?"<>|]/g,'_')+'.svg';
  await mkdir(join(base,'assets',a.kind),{recursive:true});
  const svg=lib.render(a.id);
  if(/NaN|Infinity|undefined|var\(--figure/.test(svg)||!svg.startsWith('<svg'))throw Error('无效 SVG '+a.id);
  await writeFile(join(base,filename),svg+'\n');
  manifest.push({id:a.id,kind:a.kind,name:a.name,en:a.en,tags:a.tags,number:a.number,status:a.status,poster:a.poster,file:filename,originalPng:a.originalPng,source:a.h2?'workout-motion':a.site?'februarysea.github.io':'FebruarySea',...(a.h2?{notice}: {})});
  const row=manifest.at(-1);
  if(a.expanded)Object.assign(row,{expanded:true,description:a.description,tile:a.tile,tileable:a.tileable});
  if(a.durationMs&&!a.isometric)Object.assign(row,{durationMs:a.durationMs,frames:a.frames});
  await emitVariants(lib,row);
  if(manifest.length%100===0)console.log(manifest.length,lib.all.length);
}
if(new Set(manifest.map(a=>a.file)).size!==manifest.length)throw Error('输出文件名重复');
await writeFile(join(base,'assets/index.json'),JSON.stringify(manifest,null,2)+'\n');
await writeFile(join(base,'motions/catalog.json'),JSON.stringify(catalog,null,2)+'\n');
console.log('已生成',manifest.length,'个原稿、',manifest.length*Object.keys(styles).length,'个通用风格版本和',manifest.filter(a=>a.schematic).length,'份科研图解。');
