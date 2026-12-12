// The same palette is shared by the editor, stand-alone renders and exports.
export const themes = {
  paper: { name:'纸白', paper:'#faf9f5', ink:'#222421', detail:'#525651', muted:'#90958e', accent:'#e05432' },
  ink: { name:'夜墨', paper:'#191c22', ink:'#f4f2e9', detail:'#c2c6cf', muted:'#828d9e', accent:'#ff9268' },
  cyanotype: { name:'蓝晒', paper:'#133e76', ink:'#eaf6ff', detail:'#b3d8fb', muted:'#76a4d2', accent:'#f8ce72' }
};
export const notice = 'Required Notice: Copyright (c) 2026 februarysea and workout-motion contributors (https://github.com/februarysea/workout-motion); PolyForm-Noncommercial-1.0.0; https://polyformproject.org/licenses/noncommercial/1.0.0; Commercial use outside the license permissions requires separate written permission.';
export function recolor(svg, palette) {
  return svg.replace(/var\(--figure-(ink|paper|detail|muted)\s*,[^)]+\)/g,(_,token)=>palette[token]);
}
export function finish(svg,{id,h2,width,ratio=1,palette,background=false,phase}) {
  const w=Math.round(width),h=Math.round(width/ratio);
  return recolor(svg,palette).replace(/<svg\b[^>]*>/,opening=>{
    const view=opening.match(/viewBox="([^"]+)"/)[1].trim().split(/[ ,]+/).map(Number);
    const [x,y,vw,vh]=view;
    const scale=Math.max(vw/w,vh/h);
    const fill=background ? `<rect x="${x+(vw-w*scale)/2}" y="${y+(vh-h*scale)/2}" width="${w*scale}" height="${h*scale}" fill="${palette.paper}"/>` : '';
    // Preserve the original projection and give non-square viewBoxes a true full-canvas paper layer.
    const header=opening.replace(/\s(?:width|height)="[^"]+"/g,'').replace('>',` width="${w}" height="${h}">`);
    return header+`<metadata>FebruarySea / ${id}${phase!=null?' / phase '+phase:''}${h2?' / '+notice:''}</metadata>`+fill;
  });
}
