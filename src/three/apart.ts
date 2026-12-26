import { EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial, ShapeGeometry, type ExtrudeGeometry } from "three";
import { calm, Spring, type Spot, type Stage } from "./engine";
import { texture } from "./picture";
import { roundRect, slab } from "./shapes";

/** One interface component: its box in percent of the screenshot, corner radius in percent of the width, and height off the screen. */
export interface Piece { name: string; box: [left: number, top: number, width: number, height: number]; round: number; level: number; under: string }

interface Part { group: Group; level: number; name: string; edge: LineBasicMaterial; lift: Spring }

/** A screenshot that comes apart into the components it was built from, like Xcode's view debugger. */
export class Apart {
  readonly all = new Group();
  private spot: Spot = { x: 0, y: 0, width: 1, height: 1 };
  private parts: Part[] = [];
  private open = new Spring(0, 60, 13);
  private leanX = new Spring(0, 60, 12);
  private leanY = new Spring(0, 60, 12);
  private yaw = new Spring(0, 60, 12);
  private still = calm();
  spread = 0;
  chosen = "";
  dragged = 0;

  constructor(private stage: Stage, private slot: HTMLElement, image: HTMLImageElement, pieces: Piece[], accent: string) {
    const [iw, ih] = [image.naturalWidth, image.naturalHeight];
    const H = ih / iw;
    const side = new MeshStandardMaterial({ color: 0x2b2140, roughness: 0.5 });
    const erase = (ctx: CanvasRenderingContext2D, p: Piece, ox: number, oy: number) => {
      ctx.fillStyle = p.under;
      ctx.beginPath();
      ctx.roundRect((p.box[0] / 100) * iw - ox, (p.box[1] / 100) * ih - oy, (p.box[2] / 100) * iw, (p.box[3] / 100) * ih, (p.round / 100) * iw);
      ctx.fill();
    };
    const add = (name: string, [l, t, w, h]: Piece["box"], round: number, level: number, above: Piece[]) => {
      const canvas = document.createElement("canvas");
      const [px, py, pw, ph] = [(l / 100) * iw, (t / 100) * ih, (w / 100) * iw, (h / 100) * ih];
      canvas.width = Math.round(pw);
      canvas.height = Math.round(ph);
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, -px, -py);
      above.forEach((p) => erase(ctx, p, px, py));
      const [sw, sh, r] = [w / 100, (h / 100) * H, round / 100];
      const face = new ShapeGeometry(roundRect(sw, sh, r), 16);
      const { position, uv } = face.attributes;
      for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / sw + 0.5, position.getY(i) / sh + 0.5);
      const front = new Mesh(face, new MeshBasicMaterial({ map: texture(canvas) }));
      const thick = level ? 0.014 : 0.03;
      const body: ExtrudeGeometry = slab(sw, sh, thick, r, 0, { curveSegments: 16 });
      const back = new Mesh(body, side);
      back.position.z = -thick / 2 - 0.0008;
      const edge = new LineBasicMaterial({ color: accent, transparent: true, opacity: 0 });
      const outline = new LineSegments(new EdgesGeometry(face), edge);
      outline.position.z = 0.002;
      const group = new Group();
      group.add(back, front, outline);
      group.position.set((l + w / 2) / 100 - 0.5, H / 2 - ((t + h / 2) / 100) * H, 0);
      this.all.add(group);
      this.parts.push({ group, level, name, edge, lift: new Spring(0, 110, 14) });
    };
    add("", [0, 0, 100, 100], 13.6, 0, pieces);
    pieces.forEach((p) => add(p.name, p.box, p.round, p.level, pieces.filter((q) => q.level > p.level)));
    stage.scene.add(this.all);
    stage.fits.add(this.measure);
    stage.steps.add(this.step);
    this.measure();
  }

  private measure = () => { this.spot = this.stage.place(this.slot); };

  step = (dt: number) => {
    const { stage, still } = this;
    const { x, y, width } = this.spot;
    const go = (spring: Spring, target: number) => { if (still) { spring.jump(target); return false; } return spring.step(target, dt); };
    const [leanY, leanX] = still ? [0, 0] : stage.toPointer(this.spot);
    let moving = go(this.open, this.spread);
    moving = go(this.leanX, leanX * 0.16) || moving;
    moving = go(this.leanY, leanY * 0.25) || moving;
    moving = go(this.yaw, this.dragged) || moving;
    const open = this.open.value;
    this.all.scale.setScalar(width * (1 - open * 0.1));
    // Opening swings it to the right, so it moves left by as much to stay centred.
    this.all.position.set(x - open * width * 0.19, y, 0);
    this.all.rotation.set(0.1 + open * 0.24 + this.leanX.value, -0.12 - open * 0.68 + this.leanY.value + this.yaw.value, open * 0.05, "YXZ");
    for (const part of this.parts) {
      const on = Boolean(this.chosen) && part.name === this.chosen;
      moving = go(part.lift, on ? 0.13 : 0) || moving;
      part.group.position.z = part.level * (0.004 + open * 0.23) + part.lift.value - open * 0.42;
      part.edge.opacity = Math.max(open * 0.45, on ? 1 : 0);
    }
    return moving;
  };

  update(change: Partial<Pick<Apart, "spread" | "chosen" | "dragged">>) { Object.assign(this, change); this.stage.wake(); }

  leave() {
    this.stage.scene.remove(this.all);
    this.stage.fits.delete(this.measure);
    this.stage.steps.delete(this.step);
    this.stage.wake();
  }
}
