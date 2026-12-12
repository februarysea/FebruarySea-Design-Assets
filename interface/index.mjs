// Standalone controls with named subparts for editing in an SVG editor.
function control(id, name, en, description, tags, draw) {
  return {
    id: 'ui-' + id, name, en, description, tags,
    render(palette) {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360" role="img" aria-label="${name}"><g stroke="${palette.ink}" fill="none" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${draw(palette)}</g></svg>`;
    }
  };
}

function dial({ink, detail, muted, paper, accent}) {
  const ticks = Array.from({length:72}, (_, i) => {
    const major = i % 9 === 0;
    const mid = i % 3 === 0;
    return `<path transform="rotate(${5 * i})" d="M0 -110V${major ? -96 : mid ? -101 : -105}" stroke="${major ? ink : detail}" stroke-width="${major ? 2.1 : mid ? 1.4 : 1}"/>`;
  }).join('');
  const cardinals = [0,90,180,270].map(a =>
    `<g transform="rotate(${a})">
       <path d="M-6 -133L0 -141L6 -133" stroke="${a ? ink : accent}"/>
       <path d="M-5 -77L0 -88L5 -77Z" fill="${a ? ink : accent}" stroke="none"/>
       <path d="M0 -68V-46" stroke="${muted}" stroke-width="1.1"/>
     </g>`).join('');
  return `
    <g data-part="dial" transform="translate(180 180)">
      <circle r="126" fill="${paper}"/>
      <circle r="118" stroke-width="1.1"/>
      ${ticks}${cardinals}
      <circle r="40" stroke="${muted}" stroke-width="1" stroke-dasharray="3 5"/>
    </g>
    <g data-part="needle" transform="rotate(31 180 180)">
      <path d="M180 88L199 180H161Z" fill="${accent}" stroke="${accent}"/>
      <path d="M180 272L199 180H161Z" fill="${paper}"/>
      <path d="M180 272L199 180H180Z" fill="${ink}"/>
      <path d="M180 105V163" stroke="${paper}" stroke-width="1.5"/>
      <circle cx="180" cy="180" r="12" fill="${paper}"/>
      <circle cx="180" cy="180" r="4" fill="${ink}" stroke="none"/>
    </g>`;
}

export const assets = [
  control('dialogue', '空白对话框', 'Dialogue box', '左下方有气泡尖角，右下方有翻页三角，中央可放对白。',
    ['对话','气泡','对白','文字框','翻页','三角形'], ({paper,accent,detail}) => `
    <path data-part="frame" d="M42 85H318L334 101V224L318 240H131L81 276L89 240H42L26 224V101Z" fill="${paper}"/>
    <path data-part="inset" d="M46 94H314L325 105V220L314 231H128L95 255L100 231H46L35 220V105Z" stroke-width="1.15" stroke="${detail}"/>
    <path d="M49 95H94" stroke="${accent}" stroke-width="4"/>
    <path data-part="continue" d="M282 204H305L293.5 215Z" fill="${accent}" stroke="none"/>`),

  control('health', '分段生命槽', 'Segmented health bar', '心形图标右侧有八段刻度，前五段填实。每段可单独改色。',
    ['生命值','血条','心形','分段','进度条','横向'], ({paper,ink,accent,muted}) => `
    <path d="M60 156H318L333 171V189L318 204H60Z" fill="${paper}"/>
    <g data-part="segments" stroke-width="1.2">
      ${Array.from({length:8}, (_,i) => {
        const x = 99 + i * 27;
        return `<path data-part="segment-${i+1}" d="M${x} 165h21l-6 30h-21Z" fill="${i<5 ? ink : paper}" stroke="${i<5 ? ink : muted}"/>`;
      }).join('')}
    </g>
    <g data-part="heart">
      <path d="M45 145H73L91 163V197L73 215H45L27 197V163Z" fill="${paper}"/>
      <path d="M59 168C53 155 37 160 37 173C37 182 49 191 59 200C69 191 81 182 81 173C81 160 65 155 59 168Z" fill="${accent}" stroke="none"/>
      <path d="M44 174Q44 169 49 168" stroke="${paper}" stroke-width="2.4"/>
    </g>`),

  control('compass', '指针罗盘', 'Compass dial', '圆盘外圈有四个方位标，双色指针可绕中心单独旋转。',
    ['罗盘','指南针','指针','方向','方位','圆盘','刻度'], dial),

  control('item-slot', '药水道具格', 'Potion slot', '方形道具栏内放一瓶药水，瓶身和边框分组，可替换物品。',
    ['背包','物品栏','格子','药水瓶','道具','瓶塞','玻璃瓶'], ({paper,ink,detail,muted,accent}) => `
    <g data-part="slot">
      <path d="M84 62H276L298 84V276L276 298H84L62 276V84Z" fill="${paper}"/>
      <path d="M88 72H272L288 88V272L272 288H88L72 272V88Z" stroke="${detail}" stroke-width="1.1"/>
      <path d="M86 111V86H111M249 86H274V111M274 249V274H249M111 274H86V249" stroke="${ink}" stroke-width="3"/>
      <path d="M63 154V206M297 154V206" stroke="${accent}" stroke-width="4.5"/>
    </g>
    <g data-part="item">
      <path d="M162 101H198L195 122H165Z" fill="${paper}"/>
      <path d="M165 116L174 102M174 116L183 102M183 116L192 102M192 116L197 108" stroke="${detail}" stroke-width="1.2"/>
      <path d="M161 128V146A60 60 0 1 0 199 146V128Z" fill="${paper}"/>
      <path d="M128 200C156 177 186 217 232 193A52.5 52.5 0 1 1 128 200Z" fill="${accent}" stroke="none"/>
      <rect x="155" y="117" width="50" height="14" rx="4" fill="${paper}"/>
      <path d="M168 135V151Q142 160 134 183" stroke="${muted}" stroke-width="1.5"/>
      <path d="M142 204Q142 225 164 237" stroke="${paper}" stroke-width="3.5"/>
      <circle cx="187" cy="217" r="4" stroke="${paper}" stroke-width="1.5"/>
      <circle cx="201" cy="206" r="2.4" fill="${paper}" stroke="none"/>
    </g>`),
];
