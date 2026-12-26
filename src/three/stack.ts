import { Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, type Texture } from "three";
import { calm, Spring, tone, view, type Spot, type Stage } from "./engine";
import { buildPhone, H, T } from "./phone";
import { texture } from "./picture";
import { slab } from "./shapes";

type Draw = (ctx: CanvasRenderingContext2D) => void;
const [W, TALL] = [500, 1054];

/** What is drawn on each layer, in the order of `expertise`. Lines only, 500 by 1054. */
const box = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = 26) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke(); };
const line = (ctx: CanvasRenderingContext2D, ...p: number[]) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); };
const disc = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill = true) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) ctx.fill(); else ctx.stroke(); };
const arrow = (ctx: CanvasRenderingContext2D, x: number, y: number, to: number) => { line(ctx, x, y, x, to); line(ctx, x - 20, to - 20, x, to, x + 20, to - 20); };
const drawings: Draw[] = [
  // Native interfaces: a screen of views
  (c) => { box(c, 70, 130, 360, 70, 35); box(c, 70, 240, 360, 330); box(c, 70, 610, 170, 170); box(c, 260, 610, 170, 170); box(c, 70, 840, 360, 90, 45); disc(c, 118, 885, 20); disc(c, 250, 885, 20); disc(c, 382, 885, 20); },
  // Architecture: each layer calls only the next
  (c) => { for (let i = 0; i < 4; i++) { box(c, 90, 130 + i * 215, 320, 130); if (i < 3) arrow(c, 250, 130 + i * 215 + 138, 130 + i * 215 + 206); } },
  // Concurrency: tasks side by side
  (c) => { [[130, 420, 560, 820], [240, 600, 700, 930], [120, 300, 380, 760], [320, 880]].forEach((runs, i) => { const x = 110 + i * 94; c.globalAlpha = 0.35; line(c, x, 120, x, 940); c.globalAlpha = 1; c.lineWidth = 34; for (let r = 0; r < runs.length; r += 2) line(c, x, runs[r], x, runs[r + 1]); c.lineWidth = 12; }); },
  // Backends: requests out and answers back
  (c) => { box(c, 100, 130, 300, 150); disc(c, 150, 205, 14); disc(c, 200, 205, 14); arrow(c, 180, 320, 590); c.save(); c.translate(320, 590); c.rotate(Math.PI); arrow(c, 0, 0, 270); c.restore(); box(c, 150, 640, 200, 300, 40); line(c, 215, 890, 285, 890); },
  // On-device storage: a database
  (c) => { const e = (y: number, a = 0, b = Math.PI * 2) => { c.beginPath(); c.ellipse(250, y, 150, 56, 0, a, b); c.stroke(); }; e(260); for (const y of [450, 640, 830]) e(y, 0, Math.PI); line(c, 100, 260, 100, 830); line(c, 400, 260, 400, 830); },
  // Localization: the same line, read both ways
  (c) => { for (const [y, flip] of [[240, 1], [620, -1]] as const) { c.save(); c.translate(250, y); c.scale(flip, 1); disc(c, -130, 60, 46); line(c, -50, 36, 160, 36); line(c, -50, 90, 90, 90); line(c, -170, 200, 170, 200); line(c, 135, 165, 170, 200, 135, 235); c.restore(); } },
  // Debugging and release: a breakpoint, then done
  (c) => { for (let i = 0; i < 5; i++) line(c, 150, 180 + i * 84, i % 2 ? 330 : 410, 180 + i * 84); c.beginPath(); c.moveTo(50, 326); c.lineTo(108, 326); c.lineTo(134, 348); c.lineTo(108, 370); c.lineTo(50, 370); c.fill(); disc(c, 250, 780, 120, false); line(c, 195, 785, 235, 825, 312, 740); },
  // Apple frameworks: six of them
  (c) => { for (let i = 0; i < 6; i++) box(c, 80 + (i % 2) * 185, 170 + Math.floor(i / 2) * 250, 155, 155, 42); [[157, 247], [342, 247], [157, 497], [342, 497], [157, 747], [342, 747]].forEach(([x, y], i) => { if (i === 0) disc(c, x, y, 26); if (i === 1) line(c, x - 30, y + 6, x + 32, y - 32, x + 2, y + 34, x - 2, y + 4, x - 30, y + 6); if (i === 2) { line(c, x - 36, y - 14, x + 36, y - 14); disc(c, x, y + 18, 9); } if (i === 3) line(c, x - 40, y + 26, x - 10, y - 16, x + 12, y + 10, x + 26, y - 4, x + 42, y + 20); if (i === 4) line(c, x - 26, y + 30, x, y - 32, x + 26, y + 30); if (i === 5) disc(c, x, y, 28, false); }); },
  // AI agents: a prompt, and a check at the end
  (c) => { box(c, 70, 170, 360, 260, 40); line(c, 125, 250, 175, 300, 125, 350); line(c, 210, 355, 300, 355); arrow(c, 250, 470, 610); box(c, 70, 660, 360, 230, 40); line(c, 170, 780, 230, 835, 335, 720); },
];
function drawing(draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = TALL;
  const ctx = canvas.getContext("2d")!;
  Object.assign(ctx, { lineWidth: 12, lineCap: "round", lineJoin: "round", strokeStyle: "#fff", fillStyle: "#fff" });
  draw(ctx);
  return texture(canvas);
}

interface Plate { group: Group; body: MeshPhysicalMaterial; art: MeshBasicMaterial; at: Spring; glow: Spring }

/** An iPhone taken apart: glass on top, cameras at the bottom, and one layer for each skill in between. */
export class SkillStack {
  readonly all = new Group();
  private front: Group;
  private rear: Group;
  private frontAt = new Spring(0, 60, 13);
  private plates: Plate[];
  private leanX = new Spring(0, 50, 11);
  private leanY = new Spring(0, 50, 11);
  private still = calm();
  private body = [tone("brand", 0.16), tone("brand", 0.66)];
  private art = [tone("brand-light"), tone("on-brand")];
  private spot: Spot = { x: 0, y: 0, width: 1, height: 1 };
  active = 0;

  constructor(private stage: Stage, private slot: HTMLElement, screen: Texture, count: number) {
    // The glass and frame go on top; the cameras stay at the bottom of the stack.
    this.front = buildPhone("ink", { screen, cameras: false });
    this.front.scale.z = 0.3;
    this.rear = buildPhone("ink", { glazed: false });
    const plate = slab(0.955, H - 0.045, 0.022, 0.142, 0.006);
    const face = new PlaneGeometry(0.86, (0.86 * TALL) / W);
    this.plates = Array.from({ length: count }, (_, i) => {
      const body = new MeshPhysicalMaterial({ color: this.body[0], roughness: 0.6, specularIntensity: 0.25 });
      const art = new MeshBasicMaterial({ map: drawing(drawings[i % drawings.length]), transparent: true, depthWrite: false });
      const group = new Group();
      const slabMesh = new Mesh(plate, body);
      const artMesh = new Mesh(face, art);
      artMesh.position.z = 0.0125;
      group.add(slabMesh, artMesh);
      this.all.add(group);
      return { group, body, art, at: new Spring(0, 60, 13), glow: new Spring(0, 70, 14) };
    });
    this.all.add(this.front, this.rear);
    stage.scene.add(this.all);
    stage.fits.add(this.measure);
    stage.steps.add(this.step);
    this.measure();
  }

  private measure = () => { this.spot = this.stage.place(this.slot); };

  /** 0 while the section is still below, 1 once it is well on screen. */
  private opened() {
    const { spot, stage } = this;
    return this.still ? 1 : Math.max(0, Math.min(1, (view.height * 0.92 - stage.inView(spot).y + spot.height * 0.2) / (view.height * 0.42)));
  }

  step = (dt: number) => {
    const { stage, still, plates } = this;
    const { x, y, width, height } = this.spot;
    const go = (spring: Spring, target: number) => { if (still) { spring.jump(target); return false; } return spring.step(target, dt); };
    const [leanY, leanX] = still ? [0, 0] : stage.toPointer(this.spot);
    let moving = go(this.leanX, leanX * 0.09);
    moving = go(this.leanY, leanY * 0.22) || moving;

    const open = this.opened();
    const n = plates.length;
    const gap = 0.026 + open * 0.1;
    const room = open * 0.62;
    // Everything above the chosen layer lifts away from it, so its face can be seen.
    const total = (n + 1) * gap + room;
    let z = -total / 2;
    this.rear.position.z = z + T / 2 - 0.05;
    for (let i = n - 1; i >= 0; i--) {
      const plate = plates[i];
      z += gap;
      moving = go(plate.at, z) || moving;
      moving = go(plate.glow, i === this.active ? open : 0) || moving;
      plate.group.position.z = plate.at.value;
      plate.body.color.copy(this.body[0]).lerp(this.body[1], plate.glow.value);
      plate.art.color.copy(this.art[0]).lerp(this.art[1], plate.glow.value);
      plate.art.opacity = 0.75 + plate.glow.value * 0.25;
      if (i === this.active) z += room;
    }
    moving = go(this.frontAt, z + gap) || moving;
    this.front.position.z = this.frontAt.value;

    const size = Math.min(width * 0.43, height * 0.31);
    this.all.scale.setScalar(size);
    this.all.position.set(x, y, 0);
    this.all.rotation.set(-1.02 + this.leanX.value, 0, 0.62 + this.leanY.value + (1 - open) * 0.5, "XYZ");
    return moving;
  };

  choose(index: number) { if (index !== this.active) { this.active = index; this.stage.wake(); } }

  leave() {
    this.stage.scene.remove(this.all);
    this.stage.fits.delete(this.measure);
    this.stage.steps.delete(this.step);
    this.stage.wake();
  }
}
