import {
  Color, CubeTexture, DirectionalLight, InstancedMesh, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, Scene,
  ShaderMaterial, SRGBColorSpace, WebGLRenderer, type Object3D, type Texture,
} from "three";
import studio from "./studio.webp";

/**
 * One WebGL renderer draws every 3D scene on the page, then copies each picture into that scene's
 * own <canvas>. The canvases scroll with the page like images do, so nothing lags behind a scroll,
 * and a scene is drawn again only when something in it moved.
 *
 * One unit is one CSS pixel. The plane z = 0 is the page itself, so a 3D object at rest there lies
 * exactly over the HTML it replaces.
 */

/** Lets the browser answer taps and paint before the next piece of work. */
export const breathe = () => new Promise<void>((next) => setTimeout(next));

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A colour from the palette in globals.css, so the 3D always matches the page. `light` dims it: lit
 * surfaces come out brighter than their own colour.
 */
export function tone(name: string, light = 1) {
  let color = tones.get(name);
  if (!color) tones.set(name, (color = new Color(getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim())));
  return color.clone().multiplyScalar(light);
}
const tones = new Map<string, Color>();

/** Moves toward a target and settles, like a SwiftUI spring. */
export class Spring {
  velocity = 0;
  constructor(public value: number, public stiffness = 90, public damping = 15) {}
  /** Returns true while it is still moving. */
  step(target: number, dt: number) {
    for (let left = dt; left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      this.velocity += ((target - this.value) * this.stiffness - this.velocity * this.damping) * h;
      this.value += this.velocity * h;
    }
    if (Math.abs(this.velocity) < 0.0008 * this.scale && Math.abs(target - this.value) < 0.0006 * this.scale) {
      this.value = target;
      this.velocity = 0;
      return false;
    }
    return true;
  }
  /** Settling tolerance: 1 for angles, larger for distances in pixels. */
  scale = 1;
  in(pixels: number) { this.scale = pixels; return this; }
  jump(value: number) { this.value = value; this.velocity = 0; }
}

/** Where the visitor's mouse is. Fingers don't hover, so touch never sets it. */
export const pointer = { x: 0, y: 0, present: false };
/** The window's size, read once per frame. */
export const view = { width: 1, height: 1 };
/** A place on a stage: its centre from the middle of the stage, with y pointing up, and its size. */
export interface Spot { x: number; y: number; width: number; height: number }
const within = (n: number) => Math.max(-1, Math.min(1, n));

/** Each step gets the seconds since the last one, and answers whether it still has moving to do. */
export type Step = (dt: number) => boolean;

let renderer: WebGLRenderer | undefined;
let environment: Texture;
let started: Promise<void> | undefined;
const stages = new Map<HTMLCanvasElement, Stage>();
let frame = 0;
let before = 0;

/** Things with this layer switched on throw a shadow on the page. */
const CASTS = 1;
export const castsShadow = <T extends Mesh>(mesh: T) => { mesh.layers.enable(CASTS); return mesh; };

/**
 * Shadows are the scene's outlines, slid along the light onto the page and blurred in 2D. That needs
 * one tiny shader, where true shadow maps would make every material slower to prepare and to draw.
 */
const shade = new ShaderMaterial({
  uniforms: { depth: { value: 0 } },
  vertexShader: `uniform float depth;
void main() {
  vec4 p = vec4(position, 1.0);
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
  #endif
  p = modelMatrix * p;
  p.xy += vec2(0.37, -0.68) * max(0.0, p.z + depth);
  gl_Position = projectionMatrix * viewMatrix * vec4(p.xy, -depth, 1.0);
}`,
  fragmentShader: "void main() { gl_FragColor = vec4(1.0); }",
});
/** How soft a shadow is in its own small picture. The picture is sized so that this comes out right on the page. */
const SOFT = 3;
/** The weights of a soft edge: how much of its neighbours each point takes on. */
const weights = Array.from({ length: 11 }, (_, i) => Math.exp(-(((i - 5) * 0.55) ** 2) / 2));
const sum = weights.reduce((a, b) => a + b);
const pads = [0, 1].map(() => (typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d"))) as CanvasRenderingContext2D[];

/** Blurs the top left `w` by `h` of one canvas into another. Safari has no blur filter, and skips shadows cast from off the canvas. */
function smear(into: CanvasRenderingContext2D, from: HTMLCanvasElement, y: number, w: number, h: number, across: boolean) {
  into.globalCompositeOperation = "copy";
  weights.forEach((weight, i) => {
    const shift = (i - 5) * 0.55 * SOFT;
    into.globalAlpha = weight / sum;
    into.drawImage(from, 0, y, w, h, across ? shift : 0, across ? 0 : shift, w, h);
    into.globalCompositeOperation = "lighter";
  });
  into.globalAlpha = 1;
}

/** What the metal and glass reflect: a small studio, rendered ahead of time by tools/bake-studio.js. */
async function loadStudio() {
  const image = new Image();
  image.src = studio.src;
  await image.decode();
  // Rows of six faces, each row half the size of the one above and blurrier. Rough surfaces use the small ones.
  const rows: { width: number; image: HTMLCanvasElement[] }[] = [];
  for (let y = 0, size = image.width / 6; y < image.height; y += size, size /= 2) {
    rows.push({ width: size, image: Array.from({ length: 6 }, (_, face) => {
      const cut = Object.assign(document.createElement("canvas"), { width: size, height: size });
      cut.getContext("2d")!.drawImage(image, face * size, y, size, size, 0, 0, size, size);
      return cut;
    }) });
  }
  const [sharp, ...rest] = rows;
  const last = rest[rest.length - 1];
  // three takes the roughest level to be `mipmaps.length - 1`, but doesn't count the sharp one here.
  // One spare level at the end, which nothing reads, makes the two agree.
  const spare = { width: last.width / 2, image: last.image.map((from) => {
    const half = Object.assign(document.createElement("canvas"), { width: last.width / 2, height: last.width / 2 });
    half.getContext("2d")!.drawImage(from, 0, 0, half.width, half.height);
    return half;
  }) };
  const cube = new CubeTexture(sharp.image);
  return Object.assign(cube, {
    mipmaps: [...rest, spare], isPMREMTexture: true, colorSpace: SRGBColorSpace,
    minFilter: LinearMipmapLinearFilter, generateMipmaps: false, needsUpdate: true,
  });
}

async function start() {
  // Asked for here rather than by three, which logs errors when a browser says no. Saying no is fine.
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true, depth: true, stencil: false, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
  if (!context) throw new Error("No 3D here");
  environment = await loadStudio();
  renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true, stencil: false });
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.setSize(1, 1, false);

  const dot = new PlaneGeometry(1, 1);
  const warm = new Scene().add(new Mesh(dot, shade), new InstancedMesh(dot, shade, 1));
  const compiled = renderer.compileAsync(warm, new PerspectiveCamera());

  const wake = () => run();
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.present = true;
    run();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer.present = false; run(); });

  // A lost context means no 3D for now: every scene shows its flat HTML until the browser gives it back.
  renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stages.forEach((s) => s.show(false)); });
  renderer.domElement.addEventListener("webglcontextrestored", () => stages.forEach((s) => s.show(true)));
  await compiled;
}
/** Resolves once 3D can run. Rejects, once and for all, where it can't. */
export const begin = () => (started ??= start());

function run() {
  if (!frame) { before = 0; frame = requestAnimationFrame(tick); }
}

function tick(now: number) {
  const dt = before ? Math.min((now - before) / 1000, 1 / 24) : 1 / 60;
  before = now;
  const live = [...stages.values()].filter((stage) => stage.visible && stage.shown && stage.ready);
  // Every position is read before anything is written, so the browser works out the layout once at most.
  view.width = window.innerWidth;
  view.height = window.innerHeight;
  live.forEach((stage) => stage.look());
  let moving = false;
  for (const stage of live) if (stage.advance(dt)) moving = true;
  frame = moving ? requestAnimationFrame(tick) : 0;
}

interface Shadow { tone: string; strength: number; depth: number }

export interface StageOptions {
  /** How far the eye is from the page, in pixels. Nearer means stronger perspective. */
  distance?: number;
  /** A shadow falling on the page: its colour in the palette, how dark it is, and how far behind z = 0 it lands. */
  shadow?: Shadow | null;
}

export class Stage {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera();
  readonly distance: number;
  readonly steps = new Set<Step>();
  /** Runs after the canvas changes size, so objects can find their HTML again. */
  readonly fits = new Set<() => void>();
  private readonly shows = new Set<(on: boolean) => void>();
  private left = 0;
  private top = 0;
  width = 0;
  height = 0;
  visible = false;
  shown = true;
  ready = false;
  dirty = true;
  users = 0;
  private context: CanvasRenderingContext2D;
  private shadow: Shadow | null;
  private sizes: ResizeObserver;
  private sight: IntersectionObserver;

  constructor(readonly canvas: HTMLCanvasElement, { distance = 1500, shadow = { tone: "ink", strength: 0.22, depth: 110 } }: StageOptions) {
    this.distance = distance;
    this.shadow = shadow && { ...shadow };
    this.context = canvas.getContext("2d")!;
    this.scene.environment = environment;
    this.scene.environmentIntensity = 9;
    const light = new DirectionalLight(0xffffff, 1.9);
    light.position.set(-0.29, 0.54, 0.79);
    this.scene.add(light);
    this.sizes = new ResizeObserver(() => this.fit());
    this.sizes.observe(canvas);
    this.sight = new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; if (this.visible) run(); }, { rootMargin: "8% 0px" });
    this.sight.observe(canvas);
    this.fit();
  }

  /** How far behind the page plane shadows land. */
  floorAt(depth: number) { if (this.shadow) this.shadow.depth = depth; }

  /**
   * Prepares new objects in the background, then stands them on the stage and calls `show(true)` so
   * their owner can hide the flat HTML in the same frame. `show` is called again if the browser takes
   * 3D away, or gives it back.
   */
  async reveal(objects: Object3D[], show: (on: boolean) => void) {
    this.shows.add(show);
    objects.forEach((o) => { o.visible = false; });
    await breathe();
    await renderer!.compileAsync(this.scene, this.camera);
    if (!this.shows.has(show)) return;
    objects.forEach((o) => { o.visible = true; });
    this.ready = true;
    show(this.shown);
    this.wake();
  }
  forget(show: (on: boolean) => void) { this.shows.delete(show); show(false); }

  wake() { this.dirty = true; run(); }
  show(on: boolean) { this.shown = on; if (this.ready) this.shows.forEach((tell) => tell(on)); if (on) this.wake(); }

  fit() {
    const { offsetWidth: w, offsetHeight: h } = this.canvas;
    if (!w || !h) return;
    this.width = w;
    this.height = h;
    // Sharp on small canvases, and never more than about five million pixels on huge ones.
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5e6 / (w * h)));
    this.canvas.width = Math.round(w * ratio);
    this.canvas.height = Math.round(h * ratio);
    this.camera.aspect = w / h;
    this.camera.fov = (Math.atan(h / 2 / this.distance) * 360) / Math.PI;
    this.camera.near = this.distance * 0.1;
    this.camera.far = this.distance * 3;
    this.camera.position.z = this.distance;
    this.camera.updateProjectionMatrix();
    this.fits.forEach((f) => f());
    this.wake();
  }

  /** Notes where the canvas is in the window. Runs once per frame, before anything moves. */
  look() { ({ left: this.left, top: this.top } = this.canvas.getBoundingClientRect()); }
  /** The centre of a spot in the window, in this frame. */
  inView(spot: Spot) { return { x: this.left + this.width / 2 + spot.x, y: this.top + this.height / 2 - spot.y }; }
  /** How far the mouse is from a spot: -1 to 1 each way, and 0 without a mouse. */
  toPointer(spot: Spot) {
    if (!pointer.present) return [0, 0];
    const { x, y } = this.inView(spot);
    return [within((pointer.x - x) / view.width), within((pointer.y - y) / view.height)];
  }

  /** Where an element sits on this stage. It asks the browser, so call it from `fits`, not every frame. */
  place(el: Element): Spot {
    const a = this.canvas.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    return { x: b.left + b.width / 2 - a.left - a.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, width: b.width, height: b.height };
  }

  advance(dt: number) {
    let moving = false;
    for (const step of this.steps) if (step(dt)) moving = true;
    if (moving || this.dirty) this.draw();
    this.dirty = false;
    return moving;
  }

  private draw() {
    const { canvas, context, scene, camera, shadow } = this;
    const { width: w, height: h } = canvas;
    const gl = renderer!;
    const el = gl.domElement;
    if (el.width < w || el.height < h) gl.setSize(Math.max(el.width, w), Math.max(el.height, h), false);
    const shoot = (vw: number, vh: number) => {
      gl.setViewport(0, 0, vw, vh);
      gl.setScissor(0, 0, vw, vh);
      gl.setScissorTest(true);
      gl.render(scene, camera);
    };
    context.clearRect(0, 0, w, h);

    if (shadow) {
      const blur = (Math.min(34, 5 + shadow.depth * 0.32) / 2) * (w / this.width);
      const [sw, sh] = [w, h].map((n) => Math.max(1, Math.round((n * SOFT) / blur)));
      shade.uniforms.depth.value = shadow.depth;
      scene.overrideMaterial = shade;
      camera.layers.set(CASTS);
      shoot(sw, sh);
      camera.layers.set(0);
      scene.overrideMaterial = null;
      const [first, second] = pads;
      for (const { canvas: pad } of pads) if (pad.width < sw || pad.height < sh) { pad.width = Math.max(pad.width, sw); pad.height = Math.max(pad.height, sh); }
      smear(first, el, el.height - sh, sw, sh, true);
      smear(second, first.canvas, 0, sw, sh, false);
      second.globalCompositeOperation = "source-in";
      second.globalAlpha = shadow.strength;
      second.fillStyle = `#${tone(shadow.tone).getHexString()}`;
      second.fillRect(0, 0, second.canvas.width, second.canvas.height);
      context.drawImage(second.canvas, 0, 0, sw, sh, 0, 0, w, h);
    }
    shoot(w, h);
    context.drawImage(el, 0, el.height - h, w, h, 0, 0, w, h);
  }

  dispose() {
    this.sizes.disconnect();
    this.sight.disconnect();
    stages.delete(this.canvas);
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

/** The stage for a canvas, shared by everything that stands on it. Call the returned `leave` when done. */
export function join(canvas: HTMLCanvasElement, options: StageOptions = {}) {
  let stage = stages.get(canvas);
  if (!stage) stages.set(canvas, (stage = new Stage(canvas, options)));
  const joined = stage;
  joined.users++;
  let left = false;
  return { stage: joined, leave() { if (!left) { left = true; if (--joined.users === 0) joined.dispose(); } } };
}
