import { Color, InstancedMesh, Matrix4, MeshPhysicalMaterial, Quaternion, SphereGeometry, Vector3 } from "three";
import { calm, castsShadow, type Stage } from "./engine";

const COUNT = 90;
interface Drop { at: Vector3; speed: Vector3; size: number; life: number }

/** Drops that fly out from behind the phone when a visitor pours a drink, then fall off the page. */
export class Splash {
  private mesh: InstancedMesh;
  private drops: Drop[] = Array.from({ length: COUNT }, () => ({ at: new Vector3(), speed: new Vector3(), size: 0, life: 0 }));
  private next = 0;
  private matrix = new Matrix4();
  private stretch = new Vector3();
  private turn = new Quaternion();
  private up = new Vector3(0, 1, 0);

  constructor(private stage: Stage) {
    const material = new MeshPhysicalMaterial({ roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02 });
    this.mesh = new InstancedMesh(new SphereGeometry(1, 20, 14), material, COUNT);
    castsShadow(this.mesh);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    for (let i = 0; i < COUNT; i++) this.mesh.setColorAt(i, new Color(0xffffff));
    stage.scene.add(this.mesh);
    stage.steps.add(this.step);
  }

  /** Bursts from an element's edges, in the colour of the drink. */
  burst(el: Element, color: string, amount: number) {
    if (calm()) return;
    const { x, y, width: w, height: h } = this.stage.place(el);
    const tone = new Color(color);
    for (let n = 0; n < amount; n++) {
      const i = this.next++ % COUNT;
      const angle = Math.PI * (-0.12 + 1.24 * Math.random());
      const force = w * (1.7 + Math.random() * 2.1);
      const drop = this.drops[i];
      drop.at.set(x + Math.cos(angle) * w * 0.4, y + Math.sin(angle) * h * 0.24, -w * 0.05);
      drop.speed.set(Math.cos(angle) * force, Math.sin(angle) * force * 0.75 + w * 1.1, (Math.random() - 0.1) * w * 0.9);
      drop.size = w * (0.012 + Math.random() ** 2 * 0.06);
      drop.life = 2.4;
      this.mesh.setColorAt(i, tone.clone().offsetHSL(0, 0, (Math.random() - 0.5) * 0.08));
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.mesh.visible = true;
    this.stage.wake();
  }

  private step = (dt: number) => {
    if (!this.mesh.visible) return false;
    let alive = false;
    const floor = -this.stage.height / 2 - 120;
    this.drops.forEach((drop, i) => {
      if (drop.life > 0) {
        drop.life -= dt;
        drop.speed.y -= 2100 * dt;
        drop.at.addScaledVector(drop.speed, dt);
        if (drop.at.y < floor) drop.life = 0;
        alive = true;
      }
      const size = drop.life > 0 ? drop.size : 0;
      const speed = drop.speed.length();
      const long = 1 + Math.min(0.7, speed / 2600);
      if (speed) this.turn.setFromUnitVectors(this.up, this.stretch.copy(drop.speed).divideScalar(speed));
      this.mesh.setMatrixAt(i, this.matrix.compose(drop.at, this.turn, this.stretch.set(size / Math.sqrt(long), size * long, size / Math.sqrt(long))));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    if (!alive) { this.mesh.visible = false; this.stage.wake(); }
    return alive;
  };

  leave() {
    this.stage.scene.remove(this.mesh);
    this.stage.steps.delete(this.step);
    this.mesh.dispose();
  }
}
