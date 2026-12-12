import {characters} from '../characters/index.mjs';
import {assets as objects} from '../objects/index.mjs';
import {assets as environments} from '../environments/index.mjs';
import {assets as diagrams} from '../diagrams/index.mjs';
import {assets as science} from '../science/index.mjs';
import {assets as ui} from '../interface/index.mjs';
import {assets as effects} from '../effects/index.mjs';
import {renderer} from './renderer.mjs';
import {assets as website} from '../site/index.mjs';
import {pets} from '../site/pets.mjs';
import {assets as daily} from '../characters/daily.mjs';
import {assets as petActions} from '../pets/index.mjs';
import {assets as everyday} from '../objects/everyday.mjs';
import {assets as places} from '../environments/expansion.mjs';
import {assets as spatial} from '../science/spatial.mjs';
import {assets as games} from '../game/index.mjs';
import {assets as decoration} from '../decoration/index.mjs';

export const kinds=['人物','动作','物件','自然','建筑','科研','图解','界面','特效','宠物','游戏','装饰'];
const pairs=petActions.slice(0,petActions.length/2).flatMap((a,i)=>[a,petActions[i+petActions.length/2]]);
const additions=[...pairs,...daily,...everyday,...places,...spatial,...games,...decoration]
  .map(a=>({...a,expanded:true}));
function interleave(lists){
  const result=[];
  for(let i=0;i<Math.max(...lists.map(l=>l.length));i++)
    for(const list of lists)if(list[i])result.push(list[i]);
  return [...new Set(result)];
}
export function createLibrary(catalog,{renderSvg,renderCharacter}) {
  const typed=(kind,assets)=>assets.map(a=>({...a,kind}));
  const all=[
    ...characters(renderCharacter),
    ...catalog.map(m=>({...m,kind:'动作',h2:true})),
    ...typed('物件',objects),...environments,...typed('科研',science),
    ...typed('图解',diagrams),...typed('界面',ui),...typed('特效',effects),...website,...pets,...additions
  ];
  const index=new Map(all.map(a=>[a.id,a]));
  if(index.size!==all.length)throw Error('资产 ID 重复');
  for(const a of all)if(!kinds.includes(a.kind)||!/^[a-z0-9-]+$/.test(a.id))throw Error('资产标识或类别有误 '+a.id);
  // The overview alternates categories, while each tab preserves the original sequence.
  const lists=kinds.map(k=>all.filter(a=>a.kind===k));
  lists[1]=['box-jump','step-up','pull-up','squat'].map(k=>index.get(k)).filter(Boolean).concat(lists[1]);
  lists[2]=['obj-chair','obj-laptop','obj-stairs'].map(k=>index.get(k)).concat(lists[2]);
  const overview=interleave(lists);
  const recent=interleave(['宠物','人物','建筑','物件','自然','科研','游戏','装饰'].map(k=>additions.filter(a=>a.kind===k)));
  return {all,index,overview,recent,...renderer(index,renderSvg)};
}
export function matches(a,q) {
  return q.toLowerCase().trim().split(/\s+/).every(word=>{
    if(/^#?\d+$/.test(word))return a.number===Number(word.replace('#',''));
    return [a.id,a.kind,a.name,a.en,a.category,a.site ? '网站 februarysea.github.io' : '',a.expanded?'新增':'',a.durationMs&&!a.isometric?'动态 动画 可播放 精灵图':'',...a.tags].filter(Boolean).join(' ').toLowerCase().includes(word);
  });
}
