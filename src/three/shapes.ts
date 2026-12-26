import { ExtrudeGeometry, Path, Shape, type ExtrudeGeometryOptions } from "three";

function trace(path: Path, w: number, h: number, r: number, x = 0, y = 0) {
  const [l, b, t, e] = [x - w / 2, y - h / 2, y + h / 2, x + w / 2];
  path.moveTo(l + r, b).lineTo(e - r, b).absarc(e - r, b + r, r, -Math.PI / 2, 0, false);
  path.lineTo(e, t - r).absarc(e - r, t - r, r, 0, Math.PI / 2, false);
  path.lineTo(l + r, t).absarc(l + r, t - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(l, b + r).absarc(l + r, b + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}

/** A rounded rectangle around its own centre. */
export const roundRect = (w: number, h: number, r: number, x = 0, y = 0) => trace(new Shape(), w, h, Math.min(r, w / 2, h / 2), x, y) as Shape;

/** A slab with softened edges, centred on all three axes. */
export function slab(w: number, h: number, depth: number, radius: number, bevel = 0, options: ExtrudeGeometryOptions = {}) {
  const geometry = new ExtrudeGeometry(roundRect(w - bevel * 2, h - bevel * 2, Math.max(radius - bevel, 0.0001)), {
    depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 20, ...options,
  });
  geometry.translate(0, 0, -depth / 2 + bevel);
  return geometry;
}
