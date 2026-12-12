// Construction marks use native SVG paths so every element stays editable.
function diagram(id, name, en, description, tags, draw) {
  return {
    id: 'dia-' + id, name, en, description, tags,
    render(palette) {
      const { ink } = palette;
      return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360" role="img" aria-label="${name}"><g fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${draw(palette)}</g></svg>`;
    }
  };
}

export const assets = [
  diagram('arrow', '直箭头', 'Direction arrow', '水平向右，起点与指向用两种形状区分。', ['向右','水平','指向','单向','连接','方向'],
    ({paper,accent}) => `
      <path d="M43 180H299"/>
      <circle cx="43" cy="180" r="6" fill="${paper}" />
      <path d="M286 167L325 180L286 193L294 180Z" fill="${accent}" stroke="${accent}" stroke-width="1.4"/>`),

  diagram('arc', '弧形箭头', 'Curved arrow', '上半弧从左侧出发，箭头顺时针向下。', ['转向','方向','旋转','顺时针','圆弧','连接'],
    ({paper,accent}) => `
      <path d="M46 244A134 134 0 0 1 312 221"/>
      <circle cx="46" cy="244" r="6" fill="${paper}"/>
      <path d="M296 207L314 245L322 204L311 214Z" fill="${accent}" stroke="${accent}" stroke-width="1.4"/>`),

  diagram('dash', '虚线', 'Dashed connector', '等距线段连接两端的空心和实心节点。', ['节点','路径','两端','水平','连接','辅助线'],
    ({paper,accent}) => `
      <path d="M59 180H301" stroke-dasharray="14 11"/>
      <circle cx="43" cy="180" r="7" fill="${paper}"/>
      <circle cx="317" cy="180" r="7" fill="${accent}" stroke="${accent}"/>`),

  diagram('trajectory', '轨迹', 'Jump trajectory', '起跳、顶点与落点沿抛物线排布，辅助虚线标示最高位置。', ['抛物线','跳跃','上升','落地','运动','顶点','落点'],
    ({paper,accent,muted}) => `
      <path d="M29 259H331M180 250V110" stroke="${muted}" stroke-width="1.4" stroke-dasharray="6 6"/>
      <path d="M45 259Q180 -57 315 259" stroke-dasharray="11 8"/>
      <g fill="${paper}"><circle cx="45" cy="259" r="6"/><circle cx="315" cy="259" r="6"/></g>
      <circle cx="180" cy="101" r="7" fill="${accent}" stroke="${accent}"/>`),

  diagram('axes', '坐标轴', 'Cartesian axes', '二维直角坐标系，带等距刻度和一点向两轴的投影。', ['数学','几何','数据','图表','科研','投影'],
    ({accent,muted}) => `
      <path d="M36 298H322M62 324V36"/>
      <path d="M55 52L62 36L69 52M306 291L322 298L306 305"/>
      <path d="M102 290V298M142 290V298M182 290V298M222 290V298M262 290V298M302 290V298M62 258H70M62 218H70M62 178H70M62 138H70M62 98H70M62 58H70" stroke-width="1.65"/>
      <path d="M62 98H222V298" stroke="${muted}" stroke-width="1.95" stroke-dasharray="6 6"/>
      <circle cx="222" cy="98" r="6.5" fill="${accent}" stroke="${accent}"/>`),

  diagram('callout', '标注框', 'Point callout', '带定位点的折线引注，框内留白可排一至两行文字。', ['说明','注释','标记','强调','指向','定位'],
    ({paper,accent}) => `
      <path d="M47 267L140 174H176" stroke-width="2.1"/>
      <rect x="105" y="88" width="220" height="86" rx="6" fill="${paper}" stroke-width="2.3"/>
      <circle cx="47" cy="267" r="13" fill="${paper}" stroke-width="1.8"/>
      <circle cx="47" cy="267" r="6" fill="${accent}" stroke="none"/>`)
];
