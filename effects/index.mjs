// Transparent, stationary overlays. Use a named part or the entire illustration.
function effect(id, name, en, description, tags, draw) {
  return {
    id: 'fx-' + id, name, en, description, tags,
    render(palette) {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360" role="img" aria-label="${name}"><g fill="none" stroke="${palette.ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${draw(palette)}</g></svg>`;
    }
  };
}

function sound({ink, detail, accent}) {
  const rings = [40,68,96,124].map(radius => {
    const x = +(radius * .643).toFixed(2), y = +(radius * .766).toFixed(2);
    return `<path d="M${x} -${y}A${radius} ${radius} 0 0 1 ${x} ${y}"/>`;
  }).join('');
  return `
    <g transform="translate(180 180)">
      <g data-part="right">${rings}</g>
      <g data-part="left" transform="scale(-1 1)">${rings}</g>
      <circle r="20" stroke="${detail}" stroke-width="1.1"/>
      <circle r="10" fill="${accent}" stroke="none"/>
      <path d="M-138 -25Q-143 0 -138 25M138 -25Q143 0 138 25" stroke="${ink}" stroke-width="1.2"/>
    </g>`;
}

function glint(x,y,rx,ry,fill,stroke,width) {
  return `<path transform="translate(${x} ${y})" d="M0 -${ry}
    C4 -12 9 -6 ${rx} 0 C9 6 4 12 0 ${ry}
    C-4 12 -9 6 -${rx} 0 C-9 -6 -4 -12 0 -${ry}Z"
    fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
}

export const assets = [
  effect('sound', '声波', 'Sound waves', '两组圆弧从中央圆点向左右展开。',
    ['声音','音波','波纹','圆弧','左右','扩散'], sound),

  effect('ripple', '扩散水纹', 'Water ripples', '水滴下方有四圈向外扩散的椭圆水纹，外圈留有断口。',
    ['涟漪','水滴','波纹','水面','水波','椭圆'], ({accent,detail,muted}) => `
    <g data-part="drop">
      <path d="M180 63C180 63 159 97 159 111A21 21 0 0 0 201 111C201 97 180 63 180 63Z"/>
      <path d="M166 110Q166 120 176 124" stroke="${detail}" stroke-width="1.4"/>
    </g>
    <g data-part="ripples">
      <ellipse cx="180" cy="218" rx="36" ry="13" stroke="${accent}" stroke-width="3"/>
      <path d="M145 194A73 27 0 1 0 215 194"/>
      <path d="M91 241A110 40 0 1 1 269 241M111 249Q175 269 249 249" stroke="${detail}" stroke-width="1.8"/>
      <path d="M49 243A147 54 0 0 1 125 168M234 168A147 54 0 0 1 311 243M69 253A147 54 0 0 0 291 253" stroke="${muted}" stroke-width="1.45"/>
      <path d="M180 198V172M159 201L146 182M201 201L214 182" stroke="${accent}" stroke-width="1.9"/>
    </g>`),

  effect('speed', '速度线', 'Speed streaks', '多组平行线从左下向右上延伸，长短交错，左端逐渐变细。',
    ['斜线','平行线','运动','拖尾','向右','向上'], ({ink,accent,detail}) => `
    <g transform="rotate(-18 180 180)">
      <g data-part="streaks" fill="${ink}" stroke="none">
        <path d="M97 105L292 102L275 107Z"/>
        <path d="M34 137L328 132L309 140Z"/>
        <path d="M62 178L284 174L264 180Z"/>
        <path d="M24 220L308 216L285 222Z"/>
        <path d="M73 242L272 239L243 244Z"/>
      </g>
      <path d="M80 119H187M250 119H304M146 154H242M23 187H112M199 207H320M119 259H196M254 259H285" stroke="${detail}" stroke-width="1.3"/>
      <path d="M50 165L200 160L174 166ZM151 192L335 188L308 195Z" fill="${accent}" stroke="none"/>
    </g>`),

  effect('flash', '闪光', 'Star glint', '中心的四角星沿竖向拉长，旁边散布小星芒和短射线。',
    ['星芒','四角星','亮光','射线','光点'], ({paper,ink,accent,detail}) => `
    <g data-part="rays" stroke="${detail}" stroke-width="1.4">
      <path d="M85 91L125 143M217 243L257 287M227 137L244 119M132 226L114 247"/>
      <path d="M78 110L94 130M250 263L266 279"/>
    </g>
    <g data-part="stars">
      ${glint(171,191,112,126,paper,ink,2.4)}
      ${glint(171,191,44,60,accent,'none',0)}
      ${glint(271,78,33,44,accent,'none',0)}
      ${glint(82,272,26,34,paper,ink,2.2)}
      <circle cx="114" cy="74" r="4" fill="${ink}" stroke="none"/>
      <circle cx="288" cy="233" r="5" fill="${accent}" stroke="none"/>
      <circle cx="58" cy="226" r="3" fill="${ink}" stroke="none"/>
    </g>`),
];
