import { typologyA, type TourPoint } from "@/concept/model";
import { ROOMS, T, roomSpan, seg } from "../story/timeline";
import { easeInOut, type Controller, type Stage } from "./stage";
import { TowerController } from "./towerController";
import { UnitController, type Pose } from "./unitController";

const EYE = 1.52;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;

/**
 * Relato de portada: una sola escena WebGL que pasa de la torre (atardecer)
 * a la maqueta de una unidad, le da materiales y desciende a los ambientes.
 * El progreso (0..1) llega desde el scroll; las cámaras se amortiguan.
 */
export class StoryController implements Controller {
  readonly tower: TowerController;
  readonly unit: UnitController;
  private active: Controller;
  private p = 0;
  private aspect = 1;
  private time = 0;
  private drift: boolean;

  constructor(private stage: Stage) {
    this.tower = new TowerController(stage, { preset: "dusk" });
    this.unit = new UnitController(stage, typologyA);
    this.unit.setClay(1);
    this.active = this.tower;
    this.drift = stage.quality === "high";
    this.apply(true);
  }

  get scene() {
    return this.active.scene;
  }
  get camera() {
    return this.active.camera;
  }
  get exposure() {
    return this.active.exposure;
  }

  setProgress(p: number) {
    if (p === this.p) return;
    this.p = p;
    this.apply(false);
    this.stage.invalidate();
  }

  resize(w: number, h: number) {
    this.aspect = w / h;
    this.tower.resize(w, h);
    this.unit.resize(w, h);
    this.apply(true);
  }

  private portrait() {
    return this.aspect < 0.9;
  }

  private shot(point: TourPoint, t: number, fov: number): Pose {
    const yaw = ((point.look - 9 + 18 * t) * Math.PI) / 180;
    const fwd = 0.35 * t;
    const px = point.x + Math.sin(yaw) * fwd;
    const pz = point.y - Math.cos(yaw) * fwd;
    return { px, py: EYE, pz, lx: px + Math.sin(yaw) * 4, ly: EYE - 0.12, lz: pz - Math.cos(yaw) * 4, fov };
  }

  private interiorFov() {
    return this.portrait() ? 78 : 60;
  }

  private apply(instant: boolean) {
    const p = this.p;
    const portrait = this.portrait();
    if (p < T.switchAt) {
      this.active = this.tower;
      const fit = this.tower.fitDistance(portrait ? 1.5 : 1.25);
      const a = easeInOut(seg(p, T.approach));
      const heroYaw = 0.58;
      const o = {
        yaw: lerp(heroYaw, 0.22, a),
        pitch: lerp(-0.05, 0.05, a),
        dist: lerp(fit, portrait ? 58 : 52, a),
        tx: 0,
        ty: lerp(portrait ? 24 : 34, 58, a),
        tz: 0,
      };
      if (instant) this.tower.jump(o);
      else this.tower.aim(o);
      this.tower.setOffset(portrait ? 0 : lerp(0.17, -0.16, a), instant);
      return;
    }
    this.active = this.unit;
    const u = this.unit;
    const fitM = u.fitDistance(portrait ? 1.25 : 1.05);
    if (p < T.descent[0]) {
      const m = seg(p, [T.maquette[0], T.materials[1]]);
      u.setMode("model");
      u.setBackdrop("studio");
      u.setCeiling(false);
      u.setClay(1 - easeInOut(seg(p, T.materials)));
      const o = { yaw: lerp(-1.75, -0.35, m), pitch: lerp(1.02, 0.78, m), dist: fitM * lerp(1.12, 0.98, m) };
      Object.assign(u.orbitTarget, o);
      if (instant || p - T.switchAt < 0.03) Object.assign(u.orbit, o);
      return;
    }
    u.setClay(0);
    u.setMode("pose");
    const fov = this.interiorFov();
    const points = new Map(typologyA.tour.map((tp) => [tp.id, tp]));
    if (p < T.rooms[0]) {
      // Descenso desde la maqueta hasta el living (horizontal primero, vertical después)
      const t = seg(p, T.descent);
      const yaw = -0.35;
      const pitch = 0.78;
      const cp = Math.cos(pitch);
      const c = u.center;
      const from = { px: c.x + Math.sin(yaw) * cp * fitM * 0.98, py: c.y + Math.sin(pitch) * fitM * 0.98, pz: c.z + Math.cos(yaw) * cp * fitM * 0.98, lx: c.x, ly: c.y, lz: c.z, fov: 32 };
      const to = this.shot(points.get("living")!, 0, fov);
      const h = easeOut(t);
      const v = easeIn(t);
      const pose: Pose = {
        px: lerp(from.px, to.px, h),
        py: lerp(from.py, to.py, v),
        pz: lerp(from.pz, to.pz, h),
        lx: lerp(from.lx, to.lx, easeInOut(t)),
        ly: lerp(from.ly, to.ly, easeInOut(t)),
        lz: lerp(from.lz, to.lz, easeInOut(t)),
        fov: lerp(from.fov, to.fov, easeInOut(t)),
      };
      const inside = pose.py < 2.7;
      u.setCeiling(inside);
      u.setBackdrop(inside ? "sky" : "studio");
      Object.assign(u.poseTarget, pose);
      if (instant || t < 0.02) Object.assign(u.pose, pose);
      return;
    }
    u.setCeiling(true);
    u.setBackdrop("sky");
    let pose: Pose;
    if (p >= T.end[0]) {
      pose = this.shot(points.get("balcony")!, seg(p, T.end), fov);
    } else {
      const i = Math.min(ROOMS.length - 1, Math.floor(((p - T.rooms[0]) / (T.rooms[1] - T.rooms[0])) * ROOMS.length));
      pose = this.shot(points.get(ROOMS[i]!)!, seg(p, roomSpan(i)), fov);
    }
    Object.assign(u.poseTarget, pose);
    // Al cambiar de ambiente (con fundido), la cámara salta sin atravesar muros.
    const jump = Math.hypot(u.pose.px - pose.px, u.pose.pz - pose.pz) > 1.2;
    if (instant || jump) Object.assign(u.pose, pose);
  }

  update(dt: number, now: number): boolean {
    let again = false;
    if (this.active === this.tower && this.drift && this.p < T.hero[1]) {
      // Leve deriva de cámara en la portada (solo equipos potentes)
      this.time += dt;
      this.tower.target.yaw = 0.58 + Math.sin(this.time * 0.12) * 0.06;
      again = true;
    }
    const moving = this.active.update(dt, now);
    return moving || again;
  }

  dispose() {
    this.tower.dispose();
    this.unit.dispose();
  }
}

