import * as THREE from "three";
import {
  createBarbellMesh,
  createBucketWeightMesh,
  createDumbbellMesh,
} from "./scene.js";

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (t) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

export class Mannequin {
  constructor(scene) {
    this.root = new THREE.Group();
    this.pelvis = new THREE.Group();
    this.torso = new THREE.Group();
    this.head = new THREE.Group();

    this.shoulderL = new THREE.Group();
    this.elbowL = new THREE.Group();
    this.shoulderR = new THREE.Group();
    this.elbowR = new THREE.Group();

    this.hipL = new THREE.Group();
    this.kneeL = new THREE.Group();
    this.ankleL = new THREE.Group();
    this.hipR = new THREE.Group();
    this.kneeR = new THREE.Group();
    this.ankleR = new THREE.Group();

    this._buildBody();
    this._buildProps();

    this.joints = [
      this.root,
      this.pelvis,
      this.torso,
      this.head,
      this.shoulderL,
      this.elbowL,
      this.shoulderR,
      this.elbowR,
      this.hipL,
      this.kneeL,
      this.ankleL,
      this.hipR,
      this.kneeR,
      this.ankleR,
    ];

    this.resetPose();
    scene.add(this.root);
  }

  _buildBody() {
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.45,
      metalness: 0.15,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.4,
      metalness: 0.25,
    });
    const jointMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.5,
      metalness: 0.35,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });

    const addShadow = (m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    // Pelvis
    this.pelvis.position.set(0, 0.91, 0);
    this.root.add(this.pelvis);

    const pelvisMesh = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.18), accentMat)
    );
    this.pelvis.add(pelvisMesh);

    // Torso (pivoted just above pelvis)
    this.torso.position.set(0, 0.05, 0);
    this.pelvis.add(this.torso);

    const waist = addShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.18, 12), bodyMat)
    );
    waist.position.y = 0.1;
    this.torso.add(waist);

    const chest = addShadow(
      new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.2), accentMat)
    );
    chest.position.y = 0.31;
    this.torso.add(chest);

    // Head & Neck
    this.head.position.set(0, 0.48, 0);
    this.torso.add(this.head);

    const neck = addShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.08, 10), jointMat)
    );
    neck.position.y = 0.03;
    this.head.add(neck);

    const skull = addShadow(
      new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), bodyMat)
    );
    skull.position.y = 0.14;
    this.head.add(skull);

    // Visor indicating forward (+Z) facing direction
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.05), visorMat);
    visor.position.set(0, 0.15, 0.09);
    this.head.add(visor);

    // Arm builder
    const buildArm = (shoulder, elbow, sideX) => {
      shoulder.position.set(sideX, 0.41, 0);
      this.torso.add(shoulder);

      const sSphere = addShadow(
        new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), jointMat)
      );
      shoulder.add(sSphere);

      const upperArm = addShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.27, 10), bodyMat)
      );
      upperArm.position.y = -0.135;
      shoulder.add(upperArm);

      elbow.position.set(0, -0.27, 0);
      shoulder.add(elbow);

      const eSphere = addShadow(
        new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), jointMat)
      );
      elbow.add(eSphere);

      const forearm = addShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.25, 10), bodyMat)
      );
      forearm.position.y = -0.125;
      elbow.add(forearm);

      const hand = addShadow(
        new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), jointMat)
      );
      hand.position.y = -0.25;
      elbow.add(hand);
    };

    buildArm(this.shoulderL, this.elbowL, 0.21);
    buildArm(this.shoulderR, this.elbowR, -0.21);

    // Leg builder
    const buildLeg = (hip, knee, ankle, sideX) => {
      hip.position.set(sideX, -0.02, 0);
      this.pelvis.add(hip);

      const hSphere = addShadow(
        new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), jointMat)
      );
      hip.add(hSphere);

      const thigh = addShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.046, 0.42, 10), bodyMat)
      );
      thigh.position.y = -0.21;
      hip.add(thigh);

      knee.position.set(0, -0.42, 0);
      hip.add(knee);

      const kSphere = addShadow(
        new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), jointMat)
      );
      knee.add(kSphere);

      const shin = addShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.034, 0.42, 10), bodyMat)
      );
      shin.position.y = -0.21;
      knee.add(shin);

      ankle.position.set(0, -0.42, 0);
      knee.add(ankle);

      const foot = addShadow(
        new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.21), jointMat)
      );
      foot.position.set(0, -0.025, 0.055);
      ankle.add(foot);
    };

    buildLeg(this.hipL, this.kneeL, this.ankleL, 0.1);
    buildLeg(this.hipR, this.kneeR, this.ankleR, -0.1);
  }

  _buildProps() {
    // Barbell variants attached to mannequin.root so bar remains horizontal & synced
    this.barbellProps = {
      red_yellow: createBarbellMesh("red_yellow", 1.5, 0.28),
      white_jug: createBarbellMesh("white_jug", 1.5, 0.28),
      yellow_chain: createBarbellMesh("yellow_chain", 1.5, 0.28),
      blue: createBarbellMesh("blue", 1.5, 0.28),
      grey: createBarbellMesh("grey", 1.5, 0.28),
    };
    Object.values(this.barbellProps).forEach((bb) => {
      // Shift down by plate radius (0.14) so prop origin sits at shaft center
      bb.children.forEach((c) => {
        c.position.y -= 0.14;
      });
      bb.visible = false;
      this.root.add(bb);
    });

    // Dumbbell props attached directly to hands
    this.dumbbellL = createDumbbellMesh(0.42, 0.16);
    this.dumbbellL.children.forEach((c) => (c.position.y -= 0.08));
    this.dumbbellL.rotation.y = Math.PI / 2;
    this.dumbbellL.position.set(0, -0.25, 0);
    this.dumbbellL.visible = false;
    this.elbowL.add(this.dumbbellL);

    this.dumbbellR = createDumbbellMesh(0.42, 0.16);
    this.dumbbellR.children.forEach((c) => (c.position.y -= 0.08));
    this.dumbbellR.rotation.y = Math.PI / 2;
    this.dumbbellR.position.set(0, -0.25, 0);
    this.dumbbellR.visible = false;
    this.elbowR.add(this.dumbbellR);

    // Concrete bucket T-handle prop attached to root for goblet squats
    this.bucketProp = createBucketWeightMesh();
    this.bucketProp.visible = false;
    this.root.add(this.bucketProp);
  }

  /**
   * Explicitly zeroes every joint rotation and resets local positions/props
   * so switching exercises or looping never accumulates limb drift or twist.
   */
  resetPose() {
    for (const j of this.joints) {
      j.rotation.order = "XYZ";
      j.rotation.set(0, 0, 0);
    }
    this.pelvis.position.set(0, 0.91, 0);
    this.torso.position.set(0, 0.05, 0);
    this.head.position.set(0, 0.48, 0);
    this.shoulderL.position.set(0.21, 0.41, 0);
    this.shoulderR.position.set(-0.21, 0.41, 0);
    this.hipL.position.set(0.1, -0.02, 0);
    this.hipR.position.set(-0.1, -0.02, 0);

    this.hideAllProps();
  }

  hideAllProps() {
    Object.values(this.barbellProps).forEach((bb) => {
      bb.visible = false;
      bb.position.set(0, 0, 0);
      bb.rotation.set(0, 0, 0);
    });
    this.dumbbellL.visible = false;
    this.dumbbellR.visible = false;
    this.bucketProp.visible = false;
    this.bucketProp.position.set(0, 0, 0);
    this.bucketProp.rotation.set(0, 0, 0);
  }

  setSymmetricArms(sx, ex, sz = 0) {
    this.shoulderL.rotation.set(sx, 0, sz);
    this.shoulderR.rotation.set(sx, 0, -sz);
    this.elbowL.rotation.set(ex, 0, 0);
    this.elbowR.rotation.set(ex, 0, 0);
  }

  setSymmetricLegs(hx, kx, ax = 0, hz = 0) {
    this.hipL.rotation.set(hx, 0, hz);
    this.hipR.rotation.set(hx, 0, -hz);
    this.kneeL.rotation.set(kx, 0, 0);
    this.kneeR.rotation.set(kx, 0, 0);
    this.ankleL.rotation.set(ax, 0, 0);
    this.ankleR.rotation.set(ax, 0, 0);
  }
}

/**
 * Evaluates the mannequin pose and any synchronized equipment motion for a given exercise.
 * Always resets all joints first so poses are stateless functions of `phase`.
 */
export function evaluateExerciseAnimation(
  exercise,
  phase,
  mannequin,
  sceneContext
) {
  mannequin.resetPose();
  sceneContext.resetEquipmentStates();

  if (!exercise) return;

  const { position, rotationY } = exercise.mannequinPose;
  mannequin.root.position.set(...position);
  mannequin.root.rotation.set(0, rotationY, 0);

  const cycle = 0.5 - 0.5 * Math.cos(phase); // smooth 0 -> 1 -> 0
  const t = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2);
  const { dynamicParts } = sceneContext;

  switch (exercise.animType) {
    case "bench_press": {
      if (dynamicParts.barbellUnits[4]) dynamicParts.barbellUnits[4].visible = false;
      const bb = mannequin.barbellProps.grey;
      bb.visible = true;

      // Supine on East tower bench (-X = head toward tower, +X = feet)
      mannequin.pelvis.position.set(0, 0.56, 0.28);
      mannequin.pelvis.rotation.x = -Math.PI / 2;
      mannequin.hipL.rotation.set(-0.1, 0, 0.1);
      mannequin.hipR.rotation.set(-0.1, 0, -0.1);
      mannequin.kneeL.rotation.x = 1.48;
      mannequin.kneeR.rotation.x = 1.48;

      mannequin.shoulderL.rotation.set(lerp(-0.78, -1.57, cycle), 0, lerp(0.32, 0.1, cycle));
      mannequin.shoulderR.rotation.set(lerp(-0.78, -1.57, cycle), 0, -lerp(0.32, 0.1, cycle));
      mannequin.elbowL.rotation.x = lerp(-1.62, -0.08, cycle);
      mannequin.elbowR.rotation.x = lerp(-1.62, -0.08, cycle);

      bb.position.set(0, lerp(0.78, 1.12, cycle), -0.12);
      break;
    }

    case "skullcrushers": {
      if (dynamicParts.barbellUnits[4]) dynamicParts.barbellUnits[4].visible = false;
      const bb = mannequin.barbellProps.grey;
      bb.visible = true;

      mannequin.pelvis.position.set(0, 0.56, 0.28);
      mannequin.pelvis.rotation.x = -Math.PI / 2;
      mannequin.hipL.rotation.set(-0.1, 0, 0.1);
      mannequin.hipR.rotation.set(-0.1, 0, -0.1);
      mannequin.kneeL.rotation.x = 1.48;
      mannequin.kneeR.rotation.x = 1.48;

      // Upper arms angled slightly back overhead; elbows flex/extend
      mannequin.setSymmetricArms(-1.92, lerp(-0.12, -1.65, cycle), 0.1);
      bb.position.set(0, lerp(1.08, 0.72, cycle), lerp(-0.26, -0.38, cycle));
      break;
    }

    case "decline_pushups": {
      // Feet propped on high floor bar (y=0.46 at z=0), hands on concrete pad at z≈+1.30
      const pitch = lerp(1.60, 1.81, cycle);
      const legLen = 0.89;
      mannequin.pelvis.position.set(
        0,
        0.46 + legLen * Math.cos(pitch),
        legLen * Math.sin(pitch)
      );
      mannequin.pelvis.rotation.x = pitch;
      mannequin.head.rotation.x = -0.85;
      mannequin.setSymmetricArms(
        lerp(-1.55, -0.75, cycle),
        lerp(-0.10, -1.52, cycle),
        0.16
      );
      mannequin.ankleL.rotation.x = -1.2;
      mannequin.ankleR.rotation.x = -1.2;
      break;
    }

    case "dips": {
      // Suspended between dip bars (bar top y = 1.28 above slab)
      mannequin.pelvis.position.set(0, lerp(1.30, 1.04, cycle), 0);
      mannequin.torso.rotation.x = lerp(0.1, 0.24, cycle);
      mannequin.shoulderL.rotation.set(lerp(0.12, 1.05, cycle), 0, 0.14);
      mannequin.shoulderR.rotation.set(lerp(0.12, 1.05, cycle), 0, -0.14);
      mannequin.elbowL.rotation.x = lerp(-0.22, -1.55, cycle);
      mannequin.elbowR.rotation.x = lerp(-0.22, -1.55, cycle);
      mannequin.setSymmetricLegs(-0.25, 1.15, 0.2);
      break;
    }

    case "overhead_press": {
      if (dynamicParts.barbellUnits[0]) dynamicParts.barbellUnits[0].visible = false;
      const bb = mannequin.barbellProps.red_yellow;
      bb.visible = true;

      mannequin.pelvis.position.y = 0.90;
      mannequin.hipL.rotation.x = -0.1;
      mannequin.hipR.rotation.x = 0.08;
      mannequin.kneeL.rotation.x = 0.14;
      mannequin.kneeR.rotation.x = 0.1;
      mannequin.torso.rotation.x = lerp(-0.07, 0.02, cycle);
      mannequin.head.rotation.x = -0.22 * Math.sin(cycle * Math.PI);

      mannequin.setSymmetricArms(
        lerp(-0.78, -2.95, cycle),
        lerp(-1.82, -0.08, cycle),
        0.16
      );
      bb.position.set(0, lerp(1.36, 1.88, cycle), lerp(0.22, 0.06, cycle));
      break;
    }

    case "low_bar_pushups": {
      // Plank pivoted around planted toes at local (0, 0.05, 0), hands on bar at z ≈ +1.26, y = 0.33
      const pitch = lerp(1.16, 1.34, cycle);
      const legLen = 0.89;
      mannequin.pelvis.position.set(
        0,
        0.05 + legLen * Math.cos(pitch),
        legLen * Math.sin(pitch)
      );
      mannequin.pelvis.rotation.x = pitch;
      mannequin.head.rotation.x = -0.75;
      mannequin.setSymmetricArms(
        lerp(-1.35, -0.5, cycle),
        lerp(-0.12, -1.55, cycle),
        0.15
      );
      mannequin.ankleL.rotation.x = -1.15;
      mannequin.ankleR.rotation.x = -1.15;
      break;
    }

    case "lateral_raises": {
      if (dynamicParts.dumbbellUnits[0]) dynamicParts.dumbbellUnits[0].visible = false;
      mannequin.dumbbellL.visible = true;
      mannequin.dumbbellR.visible = true;

      mannequin.pelvis.position.y = 0.90;
      mannequin.setSymmetricLegs(-0.06, 0.12, -0.06, 0.08);
      mannequin.torso.rotation.x = lerp(0.05, 0.1, cycle);

      mannequin.shoulderL.rotation.set(-0.14, 0, lerp(0.14, 1.44, cycle));
      mannequin.shoulderR.rotation.set(-0.14, 0, -lerp(0.14, 1.44, cycle));
      mannequin.elbowL.rotation.x = -0.28;
      mannequin.elbowR.rotation.x = -0.28;
      break;
    }

    case "decline_situps": {
      // Positioned on sloped bench; +Z points toward elevated foot rollers
      mannequin.pelvis.position.set(0, 0.42, -0.08);
      mannequin.setSymmetricLegs(-1.35, 1.42, 0.15);
      mannequin.torso.rotation.x = lerp(-1.82, -0.58, cycle);
      mannequin.head.rotation.x = lerp(0.25, 0.42, cycle);
      mannequin.setSymmetricArms(-2.25, -1.95, 0.25);
      break;
    }

    case "pullups": {
      // Hands stay fixed at overhead bar y = 2.26
      mannequin.pelvis.position.set(0, lerp(1.26, 1.72, cycle), 0);
      mannequin.torso.rotation.x = lerp(0.05, 0.15, cycle);
      mannequin.head.rotation.x = -0.15;
      mannequin.setSymmetricArms(
        lerp(-3.04, -1.18, cycle),
        lerp(-0.08, -2.02, cycle),
        0.22
      );
      mannequin.setSymmetricLegs(-0.08, 0.58, 0.1);
      break;
    }

    case "monkey_bar_pulls": {
      mannequin.pelvis.position.set(
        Math.sin(phase * 0.5) * 0.06,
        lerp(1.26, 1.70, cycle),
        0
      );
      mannequin.torso.rotation.set(0.08, Math.sin(phase * 0.5) * 0.16, 0);
      mannequin.setSymmetricArms(
        lerp(-3.02, -1.25, cycle),
        lerp(-0.08, -1.95, cycle),
        0.16
      );
      mannequin.setSymmetricLegs(-0.12, 0.72, 0.15);
      break;
    }

    case "bent_over_rows": {
      if (dynamicParts.barbellUnits[2]) dynamicParts.barbellUnits[2].visible = false;
      const bb = mannequin.barbellProps.yellow_chain;
      bb.visible = true;

      mannequin.pelvis.position.y = 0.85;
      mannequin.setSymmetricLegs(-0.46, 0.56, -0.1, 0.06);
      mannequin.torso.rotation.x = 0.94;
      mannequin.head.rotation.x = -0.45;

      mannequin.setSymmetricArms(
        lerp(-0.98, -0.25, cycle),
        lerp(-0.08, -1.58, cycle),
        0.08
      );
      bb.position.set(0, lerp(0.55, 0.84, cycle), lerp(0.38, 0.30, cycle));
      break;
    }

    case "rear_delt_flyes": {
      if (dynamicParts.dumbbellUnits[1]) dynamicParts.dumbbellUnits[1].visible = false;
      mannequin.dumbbellL.visible = true;
      mannequin.dumbbellR.visible = true;

      mannequin.pelvis.position.y = 0.85;
      mannequin.setSymmetricLegs(-0.46, 0.56, -0.1, 0.06);
      mannequin.torso.rotation.x = 1.04;
      mannequin.head.rotation.x = -0.45;

      mannequin.shoulderL.rotation.set(-1.02, 0, lerp(0.08, 1.38, cycle));
      mannequin.shoulderR.rotation.set(-1.02, 0, -lerp(0.08, 1.38, cycle));
      mannequin.elbowL.rotation.x = -0.35;
      mannequin.elbowR.rotation.x = -0.35;
      break;
    }

    case "hammer_curls": {
      if (dynamicParts.dumbbellUnits[2]) dynamicParts.dumbbellUnits[2].visible = false;
      mannequin.dumbbellL.visible = true;
      mannequin.dumbbellR.visible = true;

      mannequin.pelvis.position.y = 0.90;
      mannequin.setSymmetricLegs(-0.06, 0.12, -0.06, 0.08);
      mannequin.torso.rotation.x = 0.03;

      const curlL = 0.5 - 0.5 * Math.cos(phase);
      const curlR = 0.5 + 0.5 * Math.cos(phase);
      mannequin.shoulderL.rotation.set(-0.08 - curlL * 0.12, 0, 0.05);
      mannequin.elbowL.rotation.x = lerp(-0.14, -2.18, curlL);
      mannequin.shoulderR.rotation.set(-0.08 - curlR * 0.12, 0, -0.05);
      mannequin.elbowR.rotation.x = lerp(-0.14, -2.18, curlR);
      break;
    }

    case "barbell_shrugs": {
      if (dynamicParts.barbellUnits[5]) dynamicParts.barbellUnits[5].visible = false;
      const bb = mannequin.barbellProps.grey;
      bb.visible = true;

      mannequin.pelvis.position.y = 0.90;
      mannequin.setSymmetricLegs(-0.06, 0.12, -0.06, 0.07);
      mannequin.torso.rotation.x = 0.06;
      const lift = cycle * 0.075;
      mannequin.shoulderL.position.y = 0.41 + lift;
      mannequin.shoulderR.position.y = 0.41 + lift;
      mannequin.setSymmetricArms(-0.12, -0.1, 0.05);
      bb.position.set(0, 0.78 + lift, 0.12);
      break;
    }

    case "seated_machine_rows": {
      mannequin.pelvis.position.set(0, 0.67, 0);
      mannequin.torso.rotation.x = lerp(0.16, -0.14, cycle);
      mannequin.setSymmetricLegs(-1.92, 1.92, -0.25, 0.15);
      mannequin.setSymmetricArms(
        lerp(-1.35, -0.42, cycle),
        lerp(-0.15, -1.48, cycle),
        0.16
      );
      if (dynamicParts.rowerHandle) {
        dynamicParts.rowerHandle.rotation.z = -cycle * 0.32;
      }
      break;
    }

    case "battle_rope_waves": {
      if (dynamicParts.battleRopeStatic) dynamicParts.battleRopeStatic.visible = false;
      const dynRope = dynamicParts.battleRopeDynamicGroup;
      if (dynRope) dynRope.visible = true;

      mannequin.pelvis.position.y = 0.78;
      mannequin.setSymmetricLegs(-0.52, 0.88, -0.34, 0.1);
      mannequin.torso.rotation.x = 0.38;
      mannequin.head.rotation.x = -0.22;

      const wavePhase = phase * 2.2;
      const wL = Math.sin(wavePhase);
      const wR = -wL;

      mannequin.shoulderL.rotation.set(-0.82 - wL * 0.48, 0, 0.06);
      mannequin.elbowL.rotation.x = -0.95 + wL * 0.22;

      mannequin.shoulderR.rotation.set(-0.82 - wR * 0.48, 0, -0.06);
      mannequin.elbowR.rotation.x = -0.95 + wR * 0.22;

      // Animate traveling sinusoidal wave along both battle rope strands
      if (dynRope) {
        const updateStrand = (spheres, offsetSign) => {
          const n = spheres.length - 1;
          for (let i = 0; i <= n; i++) {
            const u = i / n; // 0 = anchor (-0.50), 1 = mannequin hands (+1.05)
            const env = Math.sin(u * Math.PI * 0.85);
            const handY = 0.82 + offsetSign * 0.18;
            const baseY = lerp(0.05, handY, u);
            const waveY =
              Math.sin(wavePhase - (1 - u) * 7.5 + (offsetSign < 0 ? Math.PI : 0)) *
              0.24 *
              env;
            spheres[i].position.y = Math.max(0.03, baseY + waveY);
          }
        };
        updateStrand(dynRope.userData.strandL, wL);
        updateStrand(dynRope.userData.strandR, wR);
      }
      break;
    }

    case "heavy_bag_combos": {
      // Footwork bounce & jab-cross-hook combo
      const bounce = Math.abs(Math.sin(phase * 2)) * 0.025;
      mannequin.pelvis.position.y = 0.86 + bounce;
      mannequin.hipL.rotation.set(-0.28, 0, 0.06);
      mannequin.hipR.rotation.set(0.18, 0, -0.06);
      mannequin.kneeL.rotation.x = 0.36;
      mannequin.kneeR.rotation.x = 0.24;

      // Alternating jab (L) and cross (R) bursts
      const jab = Math.pow(Math.max(0, Math.sin(phase * 2)), 3);
      const cross = Math.pow(Math.max(0, -Math.sin(phase * 2)), 3);
      const twist = (jab - cross) * 0.32;

      mannequin.torso.rotation.set(0.14, -twist, 0);
      mannequin.head.rotation.y = twist * 0.8;

      mannequin.shoulderL.rotation.set(lerp(-0.95, -1.58, jab), 0, 0.08);
      mannequin.elbowL.rotation.x = lerp(-1.85, -0.1, jab);

      mannequin.shoulderR.rotation.set(lerp(-0.95, -1.58, cross), 0, -0.08);
      mannequin.elbowR.rotation.x = lerp(-1.85, -0.1, cross);

      if (dynamicParts.heavyBagActivePivot) {
        const impact = Math.max(jab, cross);
        dynamicParts.heavyBagActivePivot.rotation.z =
          -0.05 - impact * 0.16 - Math.sin(phase * 2) * 0.04;
      }
      break;
    }

    case "squats": {
      if (dynamicParts.barbellUnits[3]) dynamicParts.barbellUnits[3].visible = false;
      const bb = mannequin.barbellProps.blue;
      bb.visible = true;

      mannequin.pelvis.position.y = lerp(0.90, 0.53, cycle);
      mannequin.setSymmetricLegs(
        lerp(-0.08, -1.38, cycle),
        lerp(0.14, 1.98, cycle),
        lerp(-0.06, -0.58, cycle),
        0.09
      );
      mannequin.torso.rotation.x = lerp(0.08, 0.44, cycle);
      mannequin.head.rotation.x = lerp(0, -0.25, cycle);
      mannequin.setSymmetricArms(-0.52, -1.95, 0.42);

      const torsoAng = mannequin.torso.rotation.x;
      bb.position.set(
        0,
        mannequin.pelvis.position.y + 0.43 * Math.cos(torsoAng),
        0.43 * Math.sin(torsoAng) - 0.1
      );
      break;
    }

    case "rdls": {
      if (dynamicParts.barbellUnits[1]) dynamicParts.barbellUnits[1].visible = false;
      const bb = mannequin.barbellProps.white_jug;
      bb.visible = true;

      mannequin.pelvis.position.y = lerp(0.90, 0.81, cycle);
      mannequin.setSymmetricLegs(
        lerp(-0.06, -0.66, cycle),
        lerp(0.12, 0.34, cycle),
        lerp(-0.06, -0.05, cycle),
        0.04
      );
      const torsoPitch = lerp(0.06, 1.18, cycle);
      mannequin.torso.rotation.x = torsoPitch;
      mannequin.head.rotation.x = -torsoPitch * 0.4;

      // Arms hang vertically downward from shoulders regardless of torso pitch
      mannequin.setSymmetricArms(-torsoPitch - 0.05, -0.08, 0.04);

      const shY = mannequin.pelvis.position.y + 0.05 + 0.41 * Math.cos(torsoPitch);
      const shZ = 0.41 * Math.sin(torsoPitch);
      bb.position.set(0, shY - 0.50, shZ + 0.04);
      break;
    }

    case "tire_flips": {
      // 0..0.24 crouch & grip | 0.24..0.64 drive & lift tire | 0.64..0.80 peak push | 0.80..1.00 smooth reset
      let lift = 0;
      let crouch = 0;
      if (t < 0.24) {
        crouch = smoothstep(t / 0.24);
      } else if (t < 0.64) {
        const u = smoothstep((t - 0.24) / 0.4);
        crouch = 1 - u * 0.85;
        lift = u;
      } else if (t < 0.78) {
        crouch = 0.15;
        lift = 1;
      } else {
        const u = smoothstep((t - 0.78) / 0.22);
        crouch = 0.15 * (1 - u);
        lift = 1 - u;
      }

      mannequin.pelvis.position.set(0, lerp(0.90, 0.56, crouch), lift * 0.25);
      mannequin.setSymmetricLegs(
        lerp(-0.1, -1.25, crouch),
        lerp(0.18, 1.78, crouch),
        lerp(-0.08, -0.5, crouch),
        0.12
      );
      mannequin.torso.rotation.x = lerp(0.15, 0.92, crouch) + lift * 0.15;
      mannequin.setSymmetricArms(
        lerp(-0.55, -1.55, lift) - crouch * 0.55,
        lerp(-0.35, -0.25, lift),
        0.15
      );

      if (dynamicParts.tractorTirePivot) {
        dynamicParts.tractorTirePivot.rotation.x = -lift * 1.25;
      }
      break;
    }

    case "bucket_goblet_squats": {
      if (dynamicParts.bucketStatic) dynamicParts.bucketStatic.visible = false;
      mannequin.bucketProp.visible = true;

      mannequin.pelvis.position.y = lerp(0.90, 0.52, cycle);
      mannequin.setSymmetricLegs(
        lerp(-0.08, -1.38, cycle),
        lerp(0.14, 1.98, cycle),
        lerp(-0.06, -0.58, cycle),
        0.14
      );
      mannequin.torso.rotation.x = lerp(0.05, 0.26, cycle);
      mannequin.setSymmetricArms(-0.62, -1.58, 0.08);
      mannequin.bucketProp.position.set(
        0,
        mannequin.pelvis.position.y + 0.08,
        0.27
      );
      break;
    }

    case "rig_leg_press": {
      // Seated on West (-X) leg press swing arm pushing twin column pedals
      const swingOut = cycle * 0.28;
      mannequin.pelvis.position.set(0, 0.88 + cycle * 0.12, -cycle * 0.18);
      mannequin.torso.rotation.x = -0.24;
      mannequin.setSymmetricArms(-0.35, -0.45, 0.18);

      mannequin.setSymmetricLegs(
        lerp(-1.45, -1.22, cycle),
        lerp(1.42, 0.26, cycle),
        lerp(-0.15, 0.1, cycle),
        0.06
      );

      if (dynamicParts.legPressLever) {
        dynamicParts.legPressLever.rotation.z = -swingOut;
      }
      break;
    }

    case "air_walker_strides": {
      const s = Math.sin(phase);
      mannequin.pelvis.position.y = 1.09 + Math.abs(s) * 0.02;
      mannequin.torso.rotation.x = 0.05;

      mannequin.hipL.rotation.x = -s * 0.44;
      mannequin.kneeL.rotation.x = 0.16 + Math.max(0, s) * 0.18;
      mannequin.hipR.rotation.x = s * 0.44;
      mannequin.kneeR.rotation.x = 0.16 + Math.max(0, -s) * 0.18;

      mannequin.shoulderL.rotation.set(-0.22 + s * 0.35, 0, 0.02);
      mannequin.elbowL.rotation.x = -2.05;
      mannequin.shoulderR.rotation.set(-0.22 - s * 0.35, 0, -0.02);
      mannequin.elbowR.rotation.x = -2.05;

      if (dynamicParts.airWalkerArmL) {
        dynamicParts.airWalkerArmL.rotation.x = -s * 0.38;
      }
      if (dynamicParts.airWalkerArmR) {
        dynamicParts.airWalkerArmR.rotation.x = s * 0.38;
      }
      break;
    }

    case "bulgarian_split_squats": {
      // Right foot propped behind (-Z) onto high blue bar; left leg forward
      mannequin.pelvis.position.set(0, lerp(0.88, 0.54, cycle), 0.12);
      mannequin.torso.rotation.x = lerp(0.08, 0.25, cycle);

      mannequin.hipL.rotation.set(lerp(-0.22, -1.32, cycle), 0, 0.06);
      mannequin.kneeL.rotation.x = lerp(0.28, 1.58, cycle);
      mannequin.ankleL.rotation.x = lerp(-0.06, -0.26, cycle);

      mannequin.hipR.rotation.set(lerp(0.45, 0.78, cycle), 0, -0.06);
      mannequin.kneeR.rotation.x = lerp(0.78, 1.28, cycle);
      mannequin.ankleR.rotation.x = 0.25;

      mannequin.setSymmetricArms(-0.45, -1.25, 0.08);
      break;
    }

    case "calf_raises": {
      if (dynamicParts.dumbbellUnits[3]) dynamicParts.dumbbellUnits[3].visible = false;
      mannequin.dumbbellL.visible = true;
      mannequin.dumbbellR.visible = true;

      mannequin.pelvis.position.y = 0.90 + cycle * 0.095;
      mannequin.setSymmetricLegs(-0.04, 0.08, cycle * 0.45, 0.06);
      mannequin.torso.rotation.x = 0.04;
      mannequin.setSymmetricArms(-0.05, -0.1, 0.08);
      break;
    }

    case "hanging_leg_raises": {
      mannequin.pelvis.position.set(0, 1.26, 0);
      mannequin.pelvis.rotation.x = lerp(0, -0.22, cycle);
      mannequin.torso.rotation.x = lerp(0.04, 0.18, cycle);
      mannequin.setSymmetricArms(-3.02, -0.08, 0.16);
      mannequin.setSymmetricLegs(
        lerp(-0.08, -1.78, cycle),
        lerp(0.12, 0.28, cycle),
        0.15
      );
      break;
    }

    case "oblique_side_bends": {
      if (dynamicParts.bucketStatic) dynamicParts.bucketStatic.visible = false;
      mannequin.bucketProp.visible = true;

      const bend = Math.sin(phase);
      mannequin.pelvis.position.y = 0.90;
      mannequin.setSymmetricLegs(-0.05, 0.1, -0.05, 0.09);
      mannequin.torso.rotation.z = bend * 0.36;

      // Left hand on hip, right hand holding concrete bucket
      mannequin.shoulderL.rotation.set(-0.05, 0, 0.48);
      mannequin.elbowL.rotation.x = -1.35;
      mannequin.shoulderR.rotation.set(-0.06, 0, -0.12 - bend * 0.2);
      mannequin.elbowR.rotation.x = -0.08;

      mannequin.bucketProp.position.set(
        -0.34 - bend * 0.12,
        0.34 - Math.max(0, -bend) * 0.1,
        0.04
      );
      break;
    }

    case "truck_tire_jumps": {
      // Jump from z=0 up onto tire top (y=+0.35, z=+0.88) and step back down
      let py = 0.90;
      let pz = 0;
      let crouch = 0;
      let armSwing = 0;

      if (t < 0.2) {
        crouch = smoothstep(t / 0.2);
        py = lerp(0.90, 0.68, crouch);
        armSwing = crouch * 0.75;
      } else if (t < 0.5) {
        const u = (t - 0.2) / 0.3;
        const arc = Math.sin(u * Math.PI);
        pz = lerp(0, 0.88, smoothstep(u));
        py = lerp(0.68, 1.25, u) + arc * 0.45;
        crouch = (1 - u) * 0.45;
        armSwing = lerp(0.75, -1.65, smoothstep(u));
      } else if (t < 0.72) {
        const u = smoothstep((t - 0.5) / 0.22);
        pz = 0.88;
        py = lerp(1.12, 1.25, u);
        crouch = (1 - u) * 0.4;
        armSwing = lerp(-1.2, -0.2, u);
      } else {
        const u = smoothstep((t - 0.72) / 0.28);
        pz = lerp(0.88, 0, u);
        py = lerp(1.25, 0.90, u) + Math.sin(u * Math.PI) * 0.14;
        armSwing = -0.2 * (1 - u);
      }

      mannequin.pelvis.position.set(0, py, pz);
      mannequin.setSymmetricLegs(
        lerp(-0.08, -1.05, crouch),
        lerp(0.14, 1.48, crouch),
        lerp(-0.06, -0.4, crouch),
        0.08
      );
      mannequin.torso.rotation.x = lerp(0.06, 0.42, crouch);
      mannequin.setSymmetricArms(armSwing, -0.45, 0.08);
      break;
    }

    default:
      break;
  }
}
