// Adapted from februarysea.github.io @ 4725bab. See SOURCES.md for the six
// components. Embed the original license so a standalone export carries it.
export const siteNotice = "Copyright (c) 2024 Gianmarco Cavallo and others\n\nPermission is hereby granted, free of charge, to any person obtaining\na copy of this software and associated documentation files (the\n\"Software\"), to deal in the Software without restriction, including\nwithout limitation the rights to use, copy, modify, merge, publish,\ndistribute, sublicense, and/or sell copies of the Software, and to\npermit persons to whom the Software is furnished to do so, subject to\nthe following conditions:\n\nThe above copyright notice and this permission notice shall be\nincluded in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND\nNONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE\nLIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION\nOF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION\nWITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.";
const round = x => +x.toFixed(3);
const cycle = t => t - Math.floor(t);
const ease = t => .5 - .5 * Math.cos(Math.PI * t);
function envelope(t, start, peak, end) {
  if (t <= start) return 0;
  if (t < peak) return ease((t - start) / (peak - start));
  if (t <= end) return 1;
  return ease((1 - t) / (1 - end));
}

function asset(id, kind, name, en, description, tags, draw, durationMs, poster, poses) {
  return {
    id: 'site-' + id, kind, name, en, description, tags, site: true,
    ...(durationMs ? {durationMs, poster, frames:poses.map(([phase,label]) => ({phase,label}))} : {}),
    render(palette, style = 'line', phase = poster ?? 0) {
      if (!Number.isFinite(phase)) throw Error('相位必须是有限数值');
      const mono = style === 'silhouette', flat = style === 'flat';
      const ink = mono ? '#17232e' : palette.ink;
      const colors = { ...palette, mono, flat, ink, accent: mono ? ink : palette.accent };
      const content = draw(colors, cycle(phase));
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" width="360" height="360" role="img" aria-label="${name}"><metadata>${siteNotice}</metadata><g fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5">${content}</g></svg>`;
    }
  };
}

// Cut-outs use even-odd contours so transparent exports need no paper backing.
function cat({mono, flat, ink, accent, detail, paper}) {
  const outline = 'M16 25V12L28 20H36L48 12V25C52 30 52 37 49 42C46 48 40 52 32 52S18 48 15 42C12 37 12 30 16 25Z';
  const eyes = 'M23 33H25M39 33H41';
  const face = 'M29 39L32 41L35 39M32 41V44M25 44Q28 47 32 44Q36 47 39 44';
  const holes = 'M22 32H26V34H22ZM38 32H42V34H38ZM29 38H35L33 41V43Q36 45 39 43L40 45Q36 48 32 45Q28 48 24 45L25 43Q28 45 31 43V41Z';
  return `<g transform="translate(4 4) scale(5.5)" stroke-width="1">
    <path fill="${mono ? ink : flat ? '#f1c18c' : paper}" stroke="${mono ? 'none' : ink}" fill-rule="evenodd" d="${outline}${mono ? holes : ''}"/>
    ${flat ? `<path d="M18 16V24L24 20ZM46 16V24L40 20Z" stroke="none" fill="${accent}"/>
      <ellipse cx="32" cy="42" rx="10" ry="7" fill="${paper}" stroke="none"/>` : ''}
    ${mono ? '' : `<path d="${eyes}" stroke-width="1.6"/><path d="${face}"/>
      <path d="M29 39L32 41L35 39Z" fill="${accent}" stroke="${accent}" stroke-width=".75"/>`}
    <path d="M8 36L19 38M7 42H19M45 38L56 36M45 42H57" stroke="${mono ? ink : detail}" stroke-width=".9"/>
  </g>`;
}

function cards({mono, flat, ink, paper, accent}, t) {
  const reach = envelope(t, .15, .4, .65);
  function card(sign) {
    const x = 82 + sign * (34 - 9 * reach), y = 58 - reach;
    const angle = sign * (7 - 5 * reach);
    const border = 'M-11 -41H11Q19 -41 19 -33V0Q19 8 11 8H-11Q-19 8 -19 0V-33Q-19 -41 -11 -41Z';
    const person = 'M-6 -25A6 6 0 1 1 6 -25A6 6 0 1 1 -6 -25ZM-11 -6C-11 -19 11 -19 11 -6ZM-6 -1H6V1H-6Z';
    const color = sign < 0 ? '#a9d8cd' : '#f5c59a';
    return `<g transform="translate(${round(x)} ${round(y)}) rotate(${round(angle)})">
      <path d="${border}${mono ? person : ''}" fill="${mono ? ink : flat ? color : paper}" fill-rule="evenodd" stroke="${mono ? 'none' : ink}"/>
      ${mono ? '' : `<circle cx="0" cy="-25" r="6" fill="${flat ? ink : 'none'}"/>
        <path d="M-11 -6C-11 -19 11 -19 11 -6" fill="${flat ? ink : 'none'}"/>
        <path d="M-6 0H6"/>`}
    </g>`;
  }
  const bubble = 'M-9 -17H9Q14 -17 14 -12V-5Q14 0 9 0H2L-4 5V0H-9Q-14 0 -14 -5V-12Q-14 -17 -9 -17Z';
  const dots = [-6,0,6].map(x => `M${x-1.5} -8.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z`).join('');
  return `<g transform="translate(-25 105) scale(2.5)" stroke-width="1.25">
    ${card(-1)}${card(1)}
    <g transform="translate(82 ${round(24 - 13*reach)}) scale(${round(.85 + .15*reach)})">
      <path d="${bubble}${mono ? dots : ''}" fill="${mono ? ink : flat ? accent : paper}" fill-rule="evenodd" stroke="${mono ? 'none' : ink}"/>
      ${mono ? '' : `<path d="${dots}" fill="${flat ? paper : accent}" stroke="none"/>`}
    </g>
    <path d="M138 12L146 4M139 4H146V11" stroke="${accent}" stroke-width="1.7"/>
  </g>`;
}

function offices({mono, flat, ink, accent, paper}, t) {
  const move = envelope(t, .2, .45, .65);
  const first = envelope(t, 0, .4, .65), second = envelope(cycle(t+.5), 0, .4, .65);
  const sides = 'M37 66V35Q37 32 40 32H62V66ZM100 66V38H121Q124 38 124 41V66Z';
  const main = 'M62 66V16Q62 13 65 13H97Q100 13 100 16V66Z';
  const door = 'M76 66V55H86V66Z';
  const panes = [[70,22],[87,22],[70,42],[87,42],[45,41],[110,55],[70,32],[87,32],[45,53],[110,45]];
  let windows = '', holes = '';
  panes.forEach(([x,y], i) => {
    const light = i < 6 ? first : second;
    const h = round(2 + 3*light);
    holes += `M${x} ${y+5}h5v-${h}h-5Z`;
    windows += `<rect x="${x}" y="${y}" width="5" height="5" rx=".7" fill="${accent}" fill-opacity="${round(.1+.9*light)}" stroke-width=".55"/>`;
  });
  const blocks = mono
    ? `<path d="${sides}${main}${door}${holes}" fill-rule="evenodd" fill="${ink}" stroke="none"/>`
    : `<path d="${sides}" fill="${flat ? '#a9d8cd' : paper}"/>
       <path d="${main}" fill="${flat ? '#f8d296' : paper}"/>
       <path d="${door}" fill="${flat ? ink : paper}"/>${windows}`;
  return `<g transform="translate(-31 81) scale(2.6)" stroke-width="1.1">
    ${blocks}<path d="M28 67H136"/>
    <path transform="translate(${round(5*move)} ${round(-4*move)})" d="M111 28L130 9M116 9H130V23" stroke="${accent}" stroke-width="1.9"/>
  </g>`;
}

// The site's eight main points and five signal routes share exact endpoints.
// Integer route counts give a periodic sample, without animation markup.
const nodes = [[300,300],[220,250],[350,200],[180,320],[260,380],[380,320],[150,200],[320,150]];
const links = [[0,1],[0,2],[0,3],[0,4],[0,5],[1,6],[1,3],[1,2],[2,7],[2,5],[3,4],[4,5],[6,7]];
const routes = [[0,1,6],[3,0,2],[2,7],[6,7],[0,4,5]];
function network({mono, flat, ink, accent, muted, paper}, t) {
  const shape = (x,y,r,fill,stroke='none') => `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${fill}" stroke="${stroke}"/>`;
  const edges = links.map(([a,b],i) => `<path d="M${nodes[a]}L${nodes[b]}"${i===12 ? ' stroke-dasharray="6 6"' : ''}/>`).join('');
  const dots = nodes.map(([x,y], i) => {
    const base = i===0 ? 13 : i<6 ? 8 : 6;
    const pulse = Math.cos(Math.PI*2*(t*(2+i%2) + i*.2));
    const fill = mono ? ink : i===0 ? accent : flat ? i%2 ? '#70bdb5' : '#efb966' : paper;
    return shape(x,y,base*(1+.15*pulse),fill,ink);
  }).join('');
  const signals = routes.map((route,i) => {
    const f = cycle((2 + i%2) * t + (i+1)*.13) * (route.length-1);
    const j = Math.floor(f), p = f-j;
    const [x,y] = nodes[route[j]], [u,v] = nodes[route[j+1]];
    return shape(x+(u-x)*p,y+(v-y)*p,(mono?5:4.5)*Math.sin(p*Math.PI)**.4,accent);
  }).join('');
  return `<g transform="translate(-54 -54) scale(.9)">
    <circle cx="300" cy="300" r="120" stroke="${mono ? ink : muted}" stroke-width="1.9" stroke-dasharray="2 10" transform="rotate(${round(360*t)} 300 300)"/>
    ${edges}
    ${[[100,280],[360,100],[200,380]].map(([x,y])=>shape(x,y,3,mono ? ink : muted)).join('')}
    ${signals}${dots}
  </g>`;
}

// Four gliders and four blinkers, alternating on two parallel diagonals.
// On this torus a glider advances by (1,1) in four generations.
const side = 20;
const index = (x,y) => ((y+side)%side)*side + (x+side)%side;
function lifeCycle() {
  const glider = [[1,0],[2,1],[0,2],[1,2],[2,2]];
  const blinker = [[0,0],[1,0],[2,0]];
  let grid = new Uint8Array(side*side);
  for (const i of [1,7,11,16]) {
    for (const [x,y] of glider) grid[index(i+x,i+y)] = 1;
    for (const [x,y] of blinker) grid[index(i+x+10,i+y+1)] = 1;
  }
  const frames = [];
  for (let g=0; g<side*4; g++) {
    frames.push(grid);
    grid = grid.map((cell,k) => {
      const x = k%side, y = Math.floor(k/side);
      let total = 0;
      for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) {
        if (dx || dy) total += grid[index(x+dx,y+dy)];
      }
      return Number(total === 3 || (cell && total === 2));
    });
  }
  if (grid.some((v,i)=> v!==frames[0][i])) throw Error('细胞周期未闭合');
  return frames;
}
const generations = lifeCycle();
function life({ink, mono, flat, muted, accent}, t) {
  const g = Math.floor(t*generations.length);
  const previous = generations[(g+generations.length-1)%generations.length];
  let cells = '', lines = '';
  for(let i=0;i<=side;i++) lines += `M${i*15} 0V300M0 ${i*15}H300`;
  generations[g].forEach((alive,k) => {
    if (!alive) return;
    const x = k%side, y = Math.floor(k/side);
    const color = mono ? ink : !previous[k] ? accent : flat ? (x+y)%2 ? '#1a8781' : '#3c6994' : ink;
    cells += `<rect x="${15*x+1}" y="${15*y+1}" width="13" height="13" fill="${color}" stroke="none"/>`;
  });
  return `<g transform="translate(30 30)">
    ${mono ? '' : `<path d="${lines}" stroke="${muted}" stroke-width=".7" opacity=".43"/>`}
    ${cells}
  </g>`;
}

function pulse({mono,flat,ink,accent,detail}, t) {
  const ripple = (phase, secondary) => {
    const part = cycle(phase);
    const r = round(43 + 96*part);
    const alpha = round(Math.sin(Math.PI*part));
    const color = flat ? (secondary ? '#19877f' : '#3c6994') : mono || !secondary ? ink : detail;
    const width = mono ? round((secondary ? 5 : 9)*alpha) : 3;
    return `<circle cx="180" cy="180" r="${r}" fill="${flat ? color : 'none'}" stroke="${color}" stroke-width="${width}" opacity="${mono ? 1 : alpha}" fill-opacity=".18"/>`;
  };
  return `${ripple(t, false)}${ripple(t+.5, true)}
    <circle cx="180" cy="180" r="42" fill="${accent}" stroke="none"/>`;
}

export const assets = [
  asset('cat','界面','猫脸','Cat face','正面猫头轮廓，两侧各有两根胡须。',['猫','头像','胡须','耳朵'],cat),
  asset('cards','界面','双人名片','Contact cards','两张头像卡相向移动，三点气泡上浮。',['头像','名片','气泡','对话'],cards,5500,.42,[[0,'分开'],[.28,'靠近'],[.45,'气泡升起'],[.82,'退回']]),
  asset('offices','图解','办公楼群','Office buildings','三栋楼的窗灯交替变化，箭头移向右上方。',['建筑','办公楼','窗户','灯光','箭头'],offices,6000,.48,[[0,'侧窗亮起'],[.3,'箭头上移'],[.5,'顶窗亮起'],[.8,'箭头回落']]),
  asset('network','科研','节点网络','Signal network','八个节点通过实线和虚线相连，光点沿连线移动。',['网络','节点','神经元','连线','信号','圆环'],network,6000,.125,[[0,'初始位置'],[.25,'圆环转过四分之一圈'],[.5,'圆环转过半圈'],[.75,'圆环转过四分之三圈']]),
  asset('life','科研','细胞自动机','Cellular automaton','四个滑翔机沿斜线移动，四个闪烁器在横向和纵向间交替。',['生命游戏','滑翔机','闪烁器','方格','细胞','网格'],life,8000,0,[[0,'初始排列'],[1/80,'第 1 代'],[4/80,'第 4 代'],[20/80,'第 20 代']]),
  asset('pulse','特效','脉冲圆点','Pulse indicator','实心圆点外围有两道交替向外扩散的圆环。',['圆点','脉冲','圆环','扩散','指示灯'],pulse,1600,.28,[[0,'单圈'],[.15,'内圈出现'],[.3,'双圈扩散'],[.45,'外圈淡出']]),
];
