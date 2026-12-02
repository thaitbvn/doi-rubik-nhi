import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { STICKERS, type Color, type CubeState, type Move, type Vec3 } from '../engine';
import { arrowPath, moveRotation } from './geometry';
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
  private glow = new THREE.Group();
  private disposables: { dispose(): void }[] = [];
  private dirty = true;
  private anim: { pivot: THREE.Group; axis: THREE.Vector3; angle: number; start: number; dur: number; done: () => void } | null = null;
  private peek = { active: false, x: 0, y: 0, returnStart: 0 };
  private reduceMotion: boolean;
  private highlightOn = false;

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
    this.root.add(this.arrow, this.glow);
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
    const pts = move ? arrowPath(move) : [];
    if (pts.length) {
      const curve = new THREE.CatmullRomCurve3(pts.map(v3), false, 'catmullrom', 0.1);
      const edge = new THREE.MeshBasicMaterial({ color: ARROW_EDGE_HEX, side: THREE.BackSide });
      const fill = new THREE.MeshBasicMaterial({ color: ARROW_HEX });
      const outer = new THREE.TubeGeometry(curve, 48, 0.14, 12, false);
      const inner = new THREE.TubeGeometry(curve, 48, 0.085, 12, false);
      const end = v3(pts[pts.length - 1]);
      const dir = end.clone().sub(curve.getPointAt(0.96)).normalize();
      const headOuter = new THREE.ConeGeometry(0.32, 0.54, 20);
      const headInner = new THREE.ConeGeometry(0.25, 0.44, 20);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, pos?: THREE.Vector3) => {
        const m = new THREE.Mesh(geo, mat);
        if (pos) {
          m.position.copy(pos);
          m.quaternion.copy(q);
        }
        this.arrow.add(m);
      };
      mk(outer, edge);
      mk(inner, fill);
      mk(headOuter, edge, end.clone().add(dir.clone().multiplyScalar(0.18)));
      mk(headInner, fill, end.clone().add(dir.clone().multiplyScalar(0.2)));
    }
    this.dirty = true;
  }

  setHighlight(indices: number[]) {
    this.clearGroup(this.glow);
    this.highlightOn = indices.length > 0;
    const geo = new THREE.ShapeGeometry(roundedRect(STICKER + 0.14, 0.16), 6);
    for (const i of indices) {
      const s = STICKERS[i];
      const mat = new THREE.MeshBasicMaterial({ color: HIGHLIGHT_HEX, transparent: true, opacity: 0.9 });
      const ring = new THREE.Mesh(geo, mat);
      const n = v3(s.normal);
      ring.position.copy(v3(s.pos).add(n.clone().multiplyScalar(CUBIE / 2 + 0.002)));
      ring.lookAt(v3(s.pos).add(n.clone().multiplyScalar(2)));
      this.glow.add(ring);
    }
    this.dirty = true;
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
    if (this.highlightOn && !this.reduceMotion) {
      const o = 0.55 + 0.45 * Math.sin(now / 260);
      for (const child of this.glow.children) ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = o;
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
    this.clearGroup(this.glow);
    const c = this.canvas;
    c.removeEventListener('pointerdown', this.onDown);
    c.removeEventListener('pointermove', this.onMove);
    c.removeEventListener('pointerup', this.onUp);
    c.removeEventListener('pointercancel', this.onUp);
    this.disposables.forEach(d => d.dispose());
    this.renderer.dispose();
  }
}
