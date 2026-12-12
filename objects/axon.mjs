// Parallel projection. +x is right, +y points towards the viewer, +z is up.
export function axon(palette, { rise = .23, depth = .63, pitch = .35, span = 280 } = {}) {
  const { ink, paper, detail, muted, accent } = palette;
  const geometry = [];
  let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;

  function project([x, y, z]) {
    const u = x - y * depth, v = x * rise + y * pitch - z;
    xmin = Math.min(xmin, u);
    xmax = Math.max(xmax, u);
    ymin = Math.min(ymin, v);
    ymax = Math.max(ymax, v);
    return [u, v];
  }
  const face = (points, fill = paper, width = 1.85, stroke = ink) =>
    geometry.push({ points: points.map(project), fill, stroke, width, close: true });
  const line = (points, stroke = detail, width = 1.2) =>
    geometry.push({ points: points.map(project), fill: 'none', stroke, width });
  const dot = (point, radius = 1.9, fill = ink, stroke = 'none', width = 1) =>
    geometry.push({ point: project(point), radius, fill, stroke, width });

  // Slight shifts in value separate intersecting planes without a shadow or gradient.
  const tint = ratio => {
    const rgb = color => color.slice(1).match(/../g).map(c => parseInt(c, 16));
    const base = rgb(paper), target = rgb(ink);
    return '#' + base.map((v, i) =>
      Math.round(v + (target[i] - v) * ratio).toString(16).padStart(2, '0')
    ).join('');
  };
  const front = tint(.032), side = tint(.102);

  function block(x, y, z, w, d, h, surfaces = {}) {
    const { top = paper, right = side, near = front, width = 1.85, shift = [0, 0] } = surfaces;
    const a = [x, y, z], b = [x+w, y, z], c = [x+w, y+d, z], f = [x, y+d, z];
    const [A, B, C, F] = [a,b,c,f].map(([u,v]) => [u+shift[0], v+shift[1], z+h]);
    face([b,c,C,B], right, width);
    face([c,f,F,C], near, width);
    face([A,B,C,F], top, width);
  }
  function rod(a, b, width = 7, fill = paper) {
    line([a,b], ink, width + 3.2);
    line([a,b], fill, width);
  }

  function svg(name) {
    const scale = span / Math.max(xmax-xmin, ymax-ymin);
    const fmt = n => Math.round(n * 100) / 100;
    const fitted = ([x,y]) => [fmt(180 + scale * (x - (xmin+xmax)/2)), fmt(180 + scale * (y - (ymin+ymax)/2))];
    const paths = geometry.map(shape => {
      const style = ' fill="' + shape.fill + '" stroke="' + shape.stroke + '" stroke-width="' + shape.width + '"';
      if (shape.point) {
        const [x,y] = fitted(shape.point);
        return '<circle cx="' + x + '" cy="' + y + '" r="' + shape.radius + '"' + style + '/>';
      }
      const d = 'M' + shape.points.map(p => fitted(p).join(' ')).join('L') + (shape.close ? 'Z' : '');
      return '<path d="' + d + '"' + style + '/>';
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360" role="img" aria-label="' + name + '" stroke-linecap="round" stroke-linejoin="round">' + paths.join('') + '</svg>';
  }
  return { face, line, dot, block, rod, svg, tint, paper, ink, detail, muted, accent, front, side };
}
