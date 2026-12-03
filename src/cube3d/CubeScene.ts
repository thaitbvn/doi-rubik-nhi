import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { STICKERS, type Color, type CubeState, type Move, type Vec3 } from '../engine';
import { arrowShape, moveRotation, type ArrowShape } from './geometry';
import { ARROW_EDGE_HEX, ARROW_HEX, CUBE_BODY_HEX, HIGHLIGHT_HEX, STICKER_HEX } from './palette';

const CUBIE = 0.96;
const STICKER = 0.8;
const CAMERA_DIR = new THREE.Vector3(4.2, 4.0, 5.6).normalize();

function roundedRect(size: number, radius: number): THREE.Shape {
  const h = size / 2;
  const s = new THREE.Shape();
  s.moveTo(-h + radius, -h);
  s.lineTo(h - radius, -h);
  s.quadraticCurveTo(h, -h, h, -h + radius);
  s.lineTo(h, h - radius);
  s.quadraticCurveTo(h, h, h - radius, h);
  s.lineTo(-h + radius, h);
  s.quadraticCurveTo(-h, h, -h, h - radius);
  s.lineTo(-h, -h + radius);
  s.quadraticCurveTo(-h, -h, -h + radius, -h);
  return s;
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const v3 = (v: Vec3) => new THREE.Vector3(v[0], v[1], v[2]);

/** Imperative Three.js scene: 27 cubies, coloured from a CubeState; turns are purely visual. */
export class CubeScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  private root = new THREE.Group();
  private cubies = new Map<string, THREE.Group>();
  private stickerMats: THREE.MeshBasicMaterial[] = [];
  private arrow = new THREE.Group();
  private glow: THREE.Mesh[] = [];
  private disposables: { dispose(): void }[] = [];
  private dirty = true;
  private anim: { pivot: THREE.Group; axis: THREE.Vector3; angle: number; start: number; dur: number; done: () => void } | null = null;
  private peek = { active: false, x: 0, y: 0, returnStart: 0 };
  private reduceMotion: boolean;

  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.camera.position.copy(CAMERA_DIR.clone().multiplyScalar(9.6));
    this.camera.lookAt(0, 0, 0);
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(5, 8, 6);
    this.scene.add(sun);
    this.scene.add(this.root);
    this.buildCubies();
    this.root.add(this.arrow);
    this.bindPointer();
    this.renderer.setAnimationLoop(t => this.tick(t));
  }

  private buildCubies() {
    const bodyGeo = new RoundedBoxGeometry(CUBIE, CUBIE, CUBIE, 3, 0.1);
    const bodyMat = new THREE.MeshStandardMaterial({ color: CUBE_BODY_HEX, roughness: 0.6 });
    const stickerGeo = new THREE.ShapeGeometry(roundedRect(STICKER, 0.12), 6);
    this.disposables.push(bodyGeo, bodyMat, stickerGeo);
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.userData.home = new THREE.Vector3(x, y, z);
      g.add(new THREE.Mesh(bodyGeo, bodyMat));
      this.root.add(g);
      this.cubies.set(`${x},${y},${z}`, g);
    }
    for (const s of STICKERS) {
      const mat = new THREE.MeshBasicMaterial({ color: STICKER_HEX[0] });
      const mesh = new THREE.Mesh(stickerGeo, mat);
      const n = v3(s.normal);
      mesh.position.copy(n.clone().multiplyScalar(CUBIE / 2 + 0.006));
      mesh.lookAt(n.clone().multiplyScalar(2));
      this.cubies.get(s.pos.join(','))!.add(mesh);
      this.stickerMats[s.index] = mat;
      this.disposables.push(mat);
    }
  }

  setState(state: CubeState) {
    state.forEach((c, i) => this.stickerMats[i].color.set(STICKER_HEX[c as Color]));
    this.dirty = true;
  }

  /** Animate one move; resolves when the layer is back home (caller then recolours). */
  play(move: Move, durationMs: number): Promise<void> {
    this.finishAnim();
    const rot = moveRotation(move);
    const pivot = new THREE.Group();
    this.root.add(pivot);
    for (const g of this.cubies.values()) {
      const p = g.userData.home as THREE.Vector3;
      if (rot.inLayer([p.x, p.y, p.z])) pivot.attach(g);
    }
    const dur = this.reduceMotion ? Math.min(durationMs, 150) : durationMs;
    return new Promise(done => {
      this.anim = { pivot, axis: v3(rot.axis), angle: rot.angle, start: performance.now(), dur, done };
    });
  }

  private finishAnim() {
    if (!this.anim) return;
    const { pivot, done } = this.anim;
    this.anim = null;
    for (const g of [...pivot.children]) {
      this.root.attach(g);
      g.position.copy(g.userData.home as THREE.Vector3);
      g.quaternion.identity();
    }
    this.root.remove(pivot);
    this.dirty = true;
    done();
  }

  setArrow(move: Move | null) {
    this.clearGroup(this.arrow);
    if (move) {
      this.addArrowLayer(arrowShape(move, 0.07), ARROW_EDGE_HEX);
      this.addArrowLayer(arrowShape(move), ARROW_HEX);
    }
    this.dirty = true;
  }

  private addArrowLayer(shape: ArrowShape | null, color: string) {
    if (!shape) return;
    const points = [...shape.body.flat(), ...shape.head];
    const index: number[] = [];
    for (let i = 0; i + 1 < shape.body.length; i++) {
      const k = i * 2;
      index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    const h = shape.body.length * 2;
    index.push(h, h + 1, h + 2);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
    geo.setIndex(index);
    this.arrow.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })));
  }

  /** Ring these stickers; each ring belongs to its cubie, so it turns with the layer. */
  setHighlight(indices: number[]) {
    this.clearGlow();
    const frame = roundedRect(0.95, 0.18);
    frame.holes.push(roundedRect(0.66, 0.08));
    for (const i of indices) {
      const s = STICKERS[i];
      const mat = new THREE.MeshBasicMaterial({ color: HIGHLIGHT_HEX, transparent: true, opacity: 0.9 });
      const ring = new THREE.Mesh(new THREE.ShapeGeometry(frame, 6), mat);
      const n = v3(s.normal);
      ring.position.copy(n.clone().multiplyScalar(CUBIE / 2 + 0.012));
      ring.lookAt(n.clone().multiplyScalar(2));
      this.cubies.get(s.pos.join(','))!.add(ring);
      this.glow.push(ring);
    }
    this.dirty = true;
  }

  private clearGlow() {
    for (const ring of this.glow) {
      ring.removeFromParent();
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
    }
    this.glow = [];
  }

  private clearGroup(g: THREE.Group) {
    for (const child of [...g.children]) {
      g.remove(child);
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
      (mesh.material as THREE.Material | undefined)?.dispose?.();
    }
  }

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // Keep the whole cube in view whatever the aspect ratio.
    this.camera.fov = width >= height ? 30 : 30 * Math.min(1.6, height / width);
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  private bindPointer() {
    const c = this.canvas;
    c.style.touchAction = 'none';
    c.addEventListener('pointerdown', this.onDown);
    c.addEventListener('pointermove', this.onMove);
    c.addEventListener('pointerup', this.onUp);
    c.addEventListener('pointercancel', this.onUp);
  }
  private onDown = (e: PointerEvent) => {
    this.peek = { active: true, x: e.clientX, y: e.clientY, returnStart: 0 };
    this.canvas.setPointerCapture?.(e.pointerId);
  };
  private onMove = (e: PointerEvent) => {
    if (!this.peek.active) return;
    this.root.rotation.y = THREE.MathUtils.clamp(this.root.rotation.y + (e.clientX - this.peek.x) * 0.01, -1.6, 1.6);
    this.root.rotation.x = THREE.MathUtils.clamp(this.root.rotation.x + (e.clientY - this.peek.y) * 0.01, -1.0, 1.0);
    this.peek.x = e.clientX;
    this.peek.y = e.clientY;
    this.dirty = true;
  };
  private onUp = () => {
    if (!this.peek.active) return;
    this.peek.active = false;
    this.peek.returnStart = performance.now();
  };

  private tick(now: number) {
    if (this.anim) {
      const t = Math.min(1, (now - this.anim.start) / this.anim.dur);
      this.anim.pivot.quaternion.setFromAxisAngle(this.anim.axis, this.anim.angle * easeInOut(t));
      this.dirty = true;
      if (t >= 1) this.finishAnim();
    }
    if (!this.peek.active && this.peek.returnStart && (this.root.rotation.x || this.root.rotation.y)) {
      const k = this.reduceMotion ? 1 : 0.15;
      this.root.rotation.x *= 1 - k;
      this.root.rotation.y *= 1 - k;
      if (Math.abs(this.root.rotation.x) < 0.002 && Math.abs(this.root.rotation.y) < 0.002) {
        this.root.rotation.set(0, 0, 0);
        this.peek.returnStart = 0;
      }
      this.dirty = true;
    }
    if (this.glow.length && !this.reduceMotion) {
      const o = 0.8 + 0.2 * Math.sin(now / 260);
      for (const ring of this.glow) (ring.material as THREE.MeshBasicMaterial).opacity = o;
      this.dirty = true;
    }
    if (this.dirty) {
      this.renderer.render(this.scene, this.camera);
      this.dirty = false;
    }
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    this.finishAnim();
    this.clearGroup(this.arrow);
    this.clearGlow();
    const c = this.canvas;
    c.removeEventListener('pointerdown', this.onDown);
    c.removeEventListener('pointermove', this.onMove);
    c.removeEventListener('pointerup', this.onUp);
    c.removeEventListener('pointercancel', this.onUp);
    this.disposables.forEach(d => d.dispose());
    this.renderer.dispose();
  }
}
