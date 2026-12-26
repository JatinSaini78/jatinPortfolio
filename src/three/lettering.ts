import { ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, ShapePath, type BufferGeometry } from "three";
import { breathe, calm, castsShadow, pointer, Spring, tone, type Stage } from "./engine";
import letters from "./letters.json";

const em = letters.unitsPerEm;
const outlines = letters.glyphs as Record<string, string>;
const DEPTH = 0.2;
const geometries = new Map<string, BufferGeometry>();

/** A letter one em tall with its baseline at y = 0 and its face at z = 0. */
export function letterShapes(char: string) {
  const path = new ShapePath();
  for (const [, type, args] of outlines[char].matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = args.trim().split(" ").map((v) => Number(v) / em);
    if (type === "M") path.moveTo(n[0], n[1]);
    else if (type === "L") path.lineTo(n[0], n[1]);
    else if (type === "Q") path.quadraticCurveTo(n[0], n[1], n[2], n[3]);
    else if (type === "C") path.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]);
  }
  return path.toShapes();
}

function letter(char: string) {
  let geometry = geometries.get(char);
  if (!geometry) {
    const bevel = 0.008;
    geometry = new ExtrudeGeometry(letterShapes(char), { depth: DEPTH, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 7 });
    geometry.translate(0, 0, -DEPTH - bevel);
    geometries.set(char, geometry);
  }
  return geometry;
}

/** Cuts the letters of a text ahead of time, one by one. Throws if the font has no outline for one of them. */
export async function cutLetters(text: string) {
  for (const char of new Set(text.replace(/\s/g, "").replace(/'/g, "’"))) {
    if (geometries.has(char)) continue;
    letter(char);
    await breathe();
  }
}

interface Key { mesh: Mesh; size: number; x: number; y: number; press: Spring; tilt: Spring; wait: number; push: number }

/**
 * A headline as thick letters you can push in, like buttons. Each stands exactly where the browser
 * set the same letter in HTML, so size, kerning and line breaks always match. The HTML stays in
 * place, see-through, for screen readers, search and selection.
 */
export class Lettering {
  readonly group = new Group();
  private keys: Key[] = [];
  private middle = { x: 0, y: 0 };
  private rise = new Spring(0, 42, 9);
  private leanX = new Spring(0, 40, 11);
  private leanY = new Spring(0, 40, 11);
  private still = calm();
  private touch = 0;
  private touchAt = { x: 0, y: 0 };
  private face: MeshPhysicalMaterial;
  private side: MeshStandardMaterial;

  constructor(private stage: Stage, private heading: HTMLElement) {
    this.face = new MeshPhysicalMaterial({ color: tone("letter"), roughness: 0.5, specularIntensity: 0.14 });
    this.side = new MeshStandardMaterial({ color: tone("letter-side"), emissive: tone("letter-side", 0.42), roughness: 0.9 });
    this.measure();
    if (this.still) this.rise.jump(1);
    stage.scene.add(this.group);
    stage.fits.add(this.measure);
    stage.steps.add(this.step);
    heading.addEventListener("pointerdown", this.poke);
  }

  measure = () => {
    const { heading, stage } = this;
    this.middle = stage.place(heading);
    const canvas = stage.canvas.getBoundingClientRect();
    const fontSize = parseFloat(getComputedStyle(heading).fontSize);
    const ascent = letters.ascender / (letters.ascender - letters.descender);
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let count = 0;
    stage.floorAt(fontSize * DEPTH * 1.2);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? "";
      for (let i = 0; i < text.length; i++) {
        const char = text[i] === "'" ? "’" : text[i];
        if (!char.trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const box = range.getBoundingClientRect();
        let key = this.keys[count++];
        if (!key) {
          const mesh = new Mesh(letter(char), [this.face, this.side]);
          castsShadow(mesh);
          this.group.add(mesh);
          this.keys.push((key = { mesh, size: 1, x: 0, y: 0, press: new Spring(0, 210, 15).in(20), tilt: new Spring(0, 160, 13), wait: -1, push: 0 }));
        }
        key.size = fontSize;
        key.x = box.left - canvas.left - stage.width / 2;
        key.y = stage.height / 2 - (box.top - canvas.top + box.height * ascent);
      }
    }
  };

  private poke = (e: PointerEvent) => {
    if (e.pointerType === "mouse") { this.ripple(e.clientX, e.clientY, 0.5); return; }
    this.touch = 0.28;
    this.touchAt = { x: e.clientX, y: e.clientY };
    this.stage.wake();
  };

  /** A push that travels outward from a point on the screen. */
  ripple(clientX: number, clientY: number, strength = 1) {
    if (this.still) return;
    const box = this.stage.canvas.getBoundingClientRect();
    const [x, y] = [clientX - box.left - box.width / 2, box.height / 2 - (clientY - box.top)];
    for (const key of this.keys) {
      key.wait = Math.hypot(key.x + key.size * 0.35 - x, key.y + key.size * 0.35 - y) / 1500;
      key.push = strength;
    }
    this.stage.wake();
  }

  step = (dt: number) => {
    const { still, stage } = this;
    if (!this.group.visible) return false;
    let moving = still ? false : this.rise.step(1, dt);
    const rise = this.rise.value;
    const middle = stage.inView({ x: 0, y: 0, width: 0, height: 0 });
    this.touch = Math.max(0, this.touch - dt);
    const at = this.touch > 0 ? this.touchAt : pointer.present && !still ? pointer : null;
    const px = at ? at.x - middle.x : 0;
    const py = at ? middle.y - at.y : 0;

    // The whole line leans a little away from the mouse, which shows the sides of the letters.
    const leaning = pointer.present && !still;
    moving = this.leanX.step(leaning ? ((py - this.middle.y) / stage.height) * -0.07 : 0, dt) || moving;
    moving = this.leanY.step(leaning ? ((px - this.middle.x) / stage.width) * 0.09 : 0, dt) || moving;
    this.group.position.set(this.middle.x, this.middle.y, 0);
    this.group.rotation.set(this.leanX.value * rise, this.leanY.value * rise, 0);

    for (const key of this.keys) {
      let press = 0;
      let tilt = 0;
      if (at) {
        const [dx, dy] = [px - key.x - key.size * 0.36, py - key.y - key.size * 0.33];
        const near = Math.exp(-((dx * dx) / (key.size * key.size * 0.13) + (dy * dy) / (key.size * key.size * 0.2)));
        press = -near * key.size * DEPTH * 0.78;
        tilt = near * Math.max(-1, Math.min(1, dx / (key.size * 0.4))) * 0.16;
      }
      if (key.wait >= 0) {
        key.wait -= dt;
        if (key.wait < 0) key.press.velocity -= key.size * 1.9 * key.push;
        else moving = true;
      }
      moving = key.press.step(press, dt) || moving;
      moving = key.tilt.step(tilt, dt) || moving;
      key.mesh.position.set(key.x - this.middle.x, key.y - this.middle.y, key.press.value + (1 - rise) * -key.size * DEPTH * 0.2);
      key.mesh.rotation.y = key.tilt.value;
      key.mesh.scale.set(key.size, key.size, key.size * Math.max(0.01, rise));
    }
    return moving || this.touch > 0;
  };

  leave() {
    this.heading.removeEventListener("pointerdown", this.poke);
    this.stage.scene.remove(this.group);
    this.stage.steps.delete(this.step);
    this.stage.fits.delete(this.measure);
    this.face.dispose();
    this.side.dispose();
    this.stage.wake();
  }
}
