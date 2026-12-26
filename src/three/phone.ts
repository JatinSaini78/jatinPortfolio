import {
  CanvasTexture, CapsuleGeometry, CylinderGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PlaneGeometry, ShapeGeometry, SphereGeometry, SRGBColorSpace, Vector3, type BufferGeometry, type Material, type Texture,
} from "three";
import { calm, castsShadow, Spring, tone, view, type Spot, type Stage } from "./engine";
import { roundRect, slab } from "./shapes";
import { Splash } from "./splash";

/** Real proportions, with the phone's width as 1. The outline matches the CSS iPhone in globals.css. */
export const H = 898 / 426;
export const T = 0.118;
const R = 0.164;

export type Finish = "silver" | "ink" | "orange" | "brand";
/** The app's own phones have fixed colours. The one in the site's colour follows the palette. */
const finishes: Record<Exclude<Finish, "brand">, { frame: number; back: number; print: string }> = {
  silver: { frame: 0xdadbdd, back: 0xe4e5e7, print: "#17181b" },
  ink: { frame: 0x3e4046, back: 0x1d1f24, print: "#d9dbe2" },
  orange: { frame: 0xdc6a34, back: 0xd9662f, print: "#2a0e02" },
};

const kept = new Map<string, BufferGeometry>();
const shape = (key: string, make: () => BufferGeometry) => { let g = kept.get(key); if (!g) kept.set(key, (g = make())); return g; };
// Black at every angle, as on a real phone. A full shine turns the thin rim round the screen white.
const glass = new MeshPhysicalMaterial({ color: 0x040605, roughness: 0.12, specularIntensity: 0.12 });
const lens = new MeshPhysicalMaterial({ color: 0x05070c, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0 });
const iris = new MeshPhysicalMaterial({ color: 0x1a2f55, roughness: 0.1, metalness: 0.5, clearcoat: 1 });
const flash = new MeshStandardMaterial({ color: 0xfff4d8, roughness: 0.35, emissive: 0xfff0c8, emissiveIntensity: 0.25 });
const hole = new MeshStandardMaterial({ color: 0x0a0d0b, roughness: 0.7 });
const metals = new Map<Finish, { frame: Material; back: Material; ring: Material }>();
function metal(finish: Finish) {
  let set = metals.get(finish);
  if (!set) {
    const { frame, back } = finish === "brand" ? { frame: tone("brand", 0.9), back: tone("brand") } : finishes[finish];
    set = {
      frame: new MeshStandardMaterial({ color: frame, metalness: 0.92, roughness: 0.27 }),
      back: new MeshStandardMaterial({ color: back, metalness: 0.35, roughness: 0.46 }),
      ring: new MeshStandardMaterial({ color: frame, metalness: 1, roughness: 0.18 }),
    };
    metals.set(finish, set);
  }
  return set;
}

/** What is printed on the back, where the maker's mark would be. */
export interface Print { title: string; lines: string[]; font: string; body: string }
function printed({ title, lines, font, body }: Print, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 720;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  const [first, ...rest] = title.split(" ");
  ctx.font = `188px ${font}`;
  ctx.letterSpacing = "-7px";
  ctx.fillText(first, 512, 190);
  ctx.fillText(rest.join(" "), 512, 364);
  ctx.letterSpacing = "0px";
  ctx.font = `600 52px ${body}`;
  lines.forEach((line, i) => ctx.fillText(line, 512, 488 + i * 72));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function buildPhone(finish: Finish, { screen, print, glazed = true, cameras = true }: { screen?: Texture; print?: Print; glazed?: boolean; cameras?: boolean } = {}) {
  const phone = new Group();
  const { frame, back, ring } = metal(finish);
  const add = (geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0, turn?: [number, number, number], shadow = false) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    if (turn) mesh.rotation.set(...turn);
    if (shadow) castsShadow(mesh);
    phone.add(mesh);
    return mesh;
  };

  add(shape("body", () => slab(1, H, T - 0.004, R, 0.026)), frame, 0, 0, -0.002, undefined, true);
  // The front glass ends flush with the page plane that the app's own HTML is drawn on.
  if (glazed) add(shape("front", () => slab(0.982, H - 0.018, 0.008, R - 0.009, 0.0035)), glass, 0, 0, T / 2 - 0.0042);
  add(shape("back", () => slab(0.955, H - 0.045, 0.006, R - 0.022, 0.002)), back, 0, 0, -T / 2 + 0.001);

  if (screen) {
    const face = shape("face", () => {
      const [w, h] = [0.944, H - 0.056];
      const geometry = new ShapeGeometry(roundRect(w, h, R - 0.028), 18);
      const { position, uv } = geometry.attributes;
      for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
      return geometry;
    });
    add(face, new MeshBasicMaterial({ map: screen }), 0, 0, T / 2 + 0.0006);
  }

  // Keys, on the same marks as the flat phone
  const key = (h: number) => shape(`key${h}`, () => slab(0.034, h, 0.012, 0.015, 0.003));
  const side = (x: number, top: number, h: number) => add(key(h * H), frame, x, H / 2 - (top + h / 2) * H, 0, [0, Math.PI / 2, 0]);
  side(-0.5025, 0.22, 0.065);
  side(-0.5025, 0.305, 0.065);
  side(0.5025, 0.26, 0.1);

  if (!cameras) return phone;
  // Camera plateau, three lenses, flash
  const back0 = -T / 2;
  const top = H / 2 - 0.255;
  add(shape("plateau", () => slab(0.9, 0.4, 0.034, 0.115, 0.014)), frame, 0, top, back0 - 0.012, undefined, true);
  const round = shape("ring", () => new CylinderGeometry(0.094, 0.1, 0.03, 40));
  const inner = shape("lens", () => new CylinderGeometry(0.078, 0.078, 0.004, 36));
  const eye = shape("iris", () => new SphereGeometry(0.036, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2));
  for (const [x, y] of [[0.31, 0.088], [0.31, -0.1], [0.115, -0.006]]) {
    const upright: [number, number, number] = [-Math.PI / 2, 0, 0];
    add(round, ring, x, top + y, back0 - 0.04, upright, true);
    add(inner, lens, x, top + y, back0 - 0.0555, upright);
    add(eye, iris, x, top + y, back0 - 0.052, upright).scale.set(1, 0.28, 1);
  }
  const small = shape("flash", () => new CylinderGeometry(0.03, 0.03, 0.006, 24));
  add(small, flash, -0.32, top + 0.09, back0 - 0.031, [-Math.PI / 2, 0, 0]);
  add(small, lens, -0.32, top - 0.1, back0 - 0.031, [-Math.PI / 2, 0, 0]);

  // Port and speaker
  add(shape("port", () => new CapsuleGeometry(0.018, 0.085, 4, 12)), hole, 0, -H / 2 + 0.0135, 0, [0, 0, Math.PI / 2]);
  const dot = shape("dot", () => new CylinderGeometry(0.0085, 0.0085, 0.004, 10));
  for (const x of [-0.3, -0.265, -0.23, -0.195, 0.195, 0.23, 0.265, 0.3]) add(dot, hole, x, -H / 2 - 0.0005, 0);

  if (print) {
    const ink = new MeshStandardMaterial({ map: printed(print, finish === "brand" ? `#${tone("on-brand").getHexString()}` : finishes[finish].print), transparent: true, roughness: 0.5, metalness: 0.1 });
    add(shape("print", () => new PlaneGeometry(0.8, 0.5625)), ink, 0, -0.18, back0 - 0.0035, [0, Math.PI, 0]);
  }
  return phone;
}

export interface Pose { x: number; y: number; z: number; lift: number }
export interface HeldOptions { finish: Finish; pose: Pose; print?: Print; screen?: HTMLElement | null; texture?: Texture; splashes?: boolean }

const flipY = new Matrix4().makeScale(1, -1, 1);
const [move, world, local, css] = [new Matrix4(), new Matrix4(), new Matrix4(), new Matrix4()];
const [normal, toEye] = [new Vector3(), new Vector3()];

/**
 * A phone that stands where a flat one was. It leans toward the mouse and the scroll, gives when it
 * is tapped, turns when it is dragged, and faces the visitor when they reach for its screen.
 * The app on the screen stays ordinary, working HTML, moved by the same matrix as the phone.
 */
export class HeldPhone {
  readonly group: Group;
  pose: Pose;
  private x = new Spring(0, 70, 11);
  private y = new Spring(0, 70, 11);
  private z = new Spring(0, 60, 12);
  private lift = new Spring(0, 70, 13).in(40);
  private turn = new Spring(0, 46, 10);
  private near = new Spring(0, 60, 15);
  private turnTo = 0;
  private spot: Spot = { x: 0, y: 0, width: 1, height: 1 };
  private inset = { x: 0, y: 0 };
  private still = calm();
  /** On a touch screen nothing hovers, so the middle of the screen counts as reaching. */
  private fingers = window.matchMedia("(hover: none)").matches;
  private held = false;
  private reaching = false;
  onTurned?: (back: boolean) => void;
  private back = false;

  constructor(private stage: Stage, private slot: HTMLElement, private options: HeldOptions) {
    this.pose = options.pose;
    this.group = buildPhone(options.finish, { print: options.print, screen: options.texture });
    stage.scene.add(this.group);
    // Made now, so the first drink poured doesn’t wait for it.
    if (options.splashes) this.drops = new Splash(stage);
    stage.fits.add(this.measure);
    stage.steps.add(this.step);
    this.measure();
  }

  measure = () => {
    this.spot = this.stage.place(this.slot);
    const { screen } = this.options;
    if (screen) this.inset = { x: screen.offsetLeft, y: screen.offsetTop };
  };

  step = (dt: number) => {
    const { pose, still, stage, spot } = this;
    if (!this.group.visible) return false;
    // 0 when the phone is mid-screen, 1 when it is a screen-height lower, -1 when higher
    const p = still ? 0 : Math.max(-1, Math.min(1, stage.inView(spot).y / view.height - 0.5));
    const [leanY, leanX] = still ? [0, 0] : stage.toPointer(spot);
    // Reaching for the screen brings it round to face you, so buttons are easy to hit.
    const reached = this.reaching || (this.fingers && Math.abs(p) < 0.24);
    let moving = this.near.step(reached ? 1 : 0, dt);
    const near = this.near.value;
    const rest = 1 - near * 0.82;
    const sway = 1 - near * 0.7;
    const go = (spring: Spring, target: number) => {
      if (still && !this.held) spring.jump(target);
      else moving = spring.step(target, dt) || moving;
    };
    go(this.x, pose.x * rest + leanX * 0.22 * sway - p * 0.42);
    go(this.y, pose.y * rest + leanY * 0.42 * sway + p * 0.16 * Math.sign(pose.y || 1));
    go(this.z, pose.z * rest);
    go(this.lift, pose.lift);
    if (!this.held) go(this.turn, this.turnTo);
    this.apply();
    return moving || this.held;
  };

  private apply() {
    const { group, spot, stage } = this;
    const w = spot.width;
    group.scale.setScalar(w);
    group.position.set(spot.x, spot.y, (-T / 2) * w + this.lift.value);
    group.rotation.set(this.x.value, this.y.value + this.turn.value, this.z.value, "YXZ");
    group.updateMatrixWorld(true);

    normal.set(0, 0, 1).transformDirection(group.matrixWorld);
    toEye.set(-group.position.x, -group.position.y, stage.distance - group.position.z).normalize();
    const back = normal.dot(toEye) < 0.02;
    if (back !== this.back) { this.back = back; this.onTurned?.(back); }

    const { screen } = this.options;
    if (!screen) return;
    const { x: sx, y: sy } = this.inset;
    // Page position of the element inside the canvas, then: into the eye's space, out to the phone, and back.
    const [left, top] = [stage.width / 2 + spot.x - spot.width / 2 + sx, stage.height / 2 - spot.y - spot.height / 2 + sy];
    world.copy(group.matrixWorld)
      .multiply(local.makeScale(1 / w, 1 / w, 1 / w))
      .multiply(move.makeTranslation(sx - spot.width / 2, spot.height / 2 - sy, (T / 2) * w))
      .multiply(flipY);
    css.makeTranslation(stage.width / 2 - left, stage.height / 2 - top, 0);
    local.identity().elements[11] = -1 / stage.distance;
    css.multiply(local).multiply(flipY).multiply(world);
    screen.style.transform = `matrix3d(${css.elements.map((n) => n.toFixed(6)).join(",")})`;
    screen.style.setProperty("--glare", (this.y.value + this.x.value * 0.5).toFixed(3));
  }

  settle(pose: Pose) { this.pose = pose; this.stage.wake(); }

  reach(on: boolean) { if (this.reaching !== on) { this.reaching = on; this.stage.wake(); } }

  /** A tap at (u, v), each from -1 to 1 across the screen, pushes that corner back. */
  tap(u: number, v: number) {
    if (this.still) return;
    this.y.velocity += u * 1.5;
    this.x.velocity += v * 1.1;
    this.lift.velocity -= 190;
    this.stage.wake();
  }

  private drops?: Splash;
  /** Throws drops of a drink out from behind the phone. */
  splash(color: string, amount: number) { this.drops?.burst(this.slot, color, amount); }

  drag(dx: number) { this.held = true; this.turn.value += dx; this.stage.wake(); }
  /** Let go: carry on with the throw, and settle on whichever side is nearest. */
  drop(speed: number) {
    this.held = false;
    this.turn.velocity = Math.max(-8, Math.min(8, speed));
    this.turnTo = Math.round((this.turn.value + this.turn.velocity * 0.14) / Math.PI) * Math.PI;
    this.stage.wake();
  }
  flip() { this.turnTo += Math.PI; this.stage.wake(); }
  get showsBack() { return Math.round(this.turnTo / Math.PI) % 2 !== 0; }

  leave() {
    this.drops?.leave();
    this.stage.scene.remove(this.group);
    this.stage.steps.delete(this.step);
    this.stage.fits.delete(this.measure);
    if (this.options.screen) this.options.screen.style.transform = "";
    this.stage.wake();
  }
}
