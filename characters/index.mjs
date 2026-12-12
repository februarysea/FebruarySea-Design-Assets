// A drawing is complete only after occlusion. Silhouettes fill actual shapes,
// omitting the construction lines around the feet.
export function characters(renderCharacter) {
  const views = [['front','正面','Front'],['three-quarter','四分之三侧面','Three-quarter'],['side','侧面','Side']];
  return views.map(([view,title,en]) => ({
    id:'h2-'+view, name:'H2 人物 · '+title, en:'H2 / '+en, h2:true, kind:'人物',
    description:'站姿比例与结构参考。可切换到简线或剪影，用于小图与构图草稿。',
    tags:['人像','站姿','比例','身体','人体','结构',title],view,
    render(palette,style='line') {
      let svg=renderCharacter({view,size:720});
      if(style==='line')return svg;
      return svg.replace(/<path\b[^>]*\/>/g,p=>{
        if(/data-part="floor"/.test(p))return '';
        if(style==='silhouette')return p.includes('fill="none"')?'':p.replace(/fill="[^"]*"/,'fill="'+palette.ink+'"').replace(/stroke="[^"]*"/,'stroke="none"');
        return /data-part="(?:anatomy-|[^"]*(?:quadriceps|shin|biceps|triceps|deltoid|calf|tendon|laces|crease|finger|shorts-hem|yoke))/.test(p)?'':p;
      });
    }
  }));
}
