import {writeFile} from 'node:fs/promises';
import {scene, human, platform, arrow, asset} from '../library.mjs';

const jump=scene({width:960,height:540,style:'flat'});
jump.add(
  human({action:'box-jump',phase:0.225}),
  platform({type:'bar-chart',height:120}),
  arrow({type:'trajectory'})
);
await writeFile(new URL('./jump.svg',import.meta.url),jump.toSVG());

// Place independent illustrations in reading order. All coordinates are in scene units.
const shelf=scene({width:1000,height:360,style:'flat'});
shelf.add(
  asset('env-oak',{x:0,y:20,width:320}),
  asset('env-house',{x:274,y:0,width:370}),
  asset('env-pine',{x:570,y:70,width:240}),
  asset('env-pine',{x:730,y:20,width:300})
);
await writeFile(new URL('./objects.svg',import.meta.url),shelf.toSVG());
