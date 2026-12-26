import { Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, ShapeGeometry } from "three";
import { calm, castsShadow, pointer, Spring, tone, view, type Stage } from "./engine";
import { letterShapes } from "./lettering";
import { slab } from "./shapes";

interface Key { group: Group; x: number; y: number; w: number; h: number; press: Spring; rise: Spring }

/** The months as a row of keys, standing over their HTML blocks. They come up in order, and give under the mouse. */
export class MonthKeys {
  readonly row = new Group();
  private keys: Key[] = [];
  private still = calm();

  constructor(private stage: Stage, private blocks: HTMLElement[]) {
    stage.scene.add(this.row);
    stage.fits.add(this.build);
    stage.steps.add(this.step);
    this.build();
  }

  build = () => {
    const seen = this.keys.map((k) => k.rise.value);
    this.row.clear();
    const middle = this.stage.place(this.blocks[0].parentElement!);
    this.row.position.set(middle.x, middle.y, 0);
    this.row.rotation.x = -0.62;
    this.keys = this.blocks.map((block, i) => {
      const { x, y, width: w, height: h } = this.stage.place(block);
      const now = block.dataset.kind === "now";
      const depth = Math.min(w, h) * 0.8;
      const bevel = Math.min(w, h) * 0.09;
      const cap = new Mesh(
        slab(w, h, depth, Math.min(w, h) * 0.24, bevel, { curveSegments: 8, bevelSegments: 4 }),
        new MeshPhysicalMaterial({ color: now ? tone("brand", 0.62) : tone("ink", 0.7), roughness: 0.42, specularIntensity: 0.4, clearcoat: 0.12, clearcoatRoughness: 0.3 }),
      );
      castsShadow(cap);
      const group = new Group();
      group.add(cap);
      const size = Math.min(w * 0.72, h * 0.5);
      const face = new Mesh(new ShapeGeometry(letterShapes(block.dataset.letter ?? "M"), 6), new MeshBasicMaterial({ color: now ? tone("on-brand") : tone("brand-light") }));
      face.scale.setScalar(size);
      face.geometry.computeBoundingBox();
      const box = face.geometry.boundingBox!;
      face.position.set((-(box.max.x + box.min.x) / 2) * size, (-(box.max.y + box.min.y) / 2) * size, depth / 2 + 0.6);
      group.add(face);
      this.row.add(group);
      return { group, x: x - middle.x, y: y - middle.y, w, h: depth, press: new Spring(0, 240, 15).in(30), rise: new Spring(seen[i] ?? (this.still ? 1 : 0), 60, 9.5) };
    });
    this.stage.wake();
  };

  step = (dt: number) => {
    const { stage } = this;
    const middle = stage.inView({ x: 0, y: 0, width: 0, height: 0 });
    // The newest month is first, and the row fills in from there as it scrolls up the screen.
    const arrived = this.still ? 1 : Math.min(1, Math.max(0, (view.height * 0.96 - middle.y) / (view.height * 0.4)));
    const over = pointer.present && !this.still && pointer.y > middle.y - stage.height * 0.3 && pointer.y < middle.y + stage.height * 0.35;
    const px = pointer.x - middle.x - this.row.position.x;
    let moving = false;
    this.keys.forEach((key, i) => {
      moving = key.rise.step(arrived * this.keys.length > i + 0.2 || arrived === 1 ? 1 : 0, dt) || moving;
      const near = over ? Math.exp(-(((px - key.x) / (key.w * 0.75)) ** 2)) : 0;
      moving = key.press.step(near * -key.h * 0.55, dt) || moving;
      const rise = key.rise.value;
      key.group.position.set(key.x, key.y, key.h / 2 + key.press.value - (1 - rise) * key.h * 1.05);
      key.group.scale.setScalar(Math.max(0.001, 0.4 + rise * 0.6));
      key.group.visible = rise > 0.02;
    });
    return moving;
  };

  leave() {
    this.stage.scene.remove(this.row);
    this.stage.fits.delete(this.build);
    this.stage.steps.delete(this.step);
    this.stage.wake();
  }
}
