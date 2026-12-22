import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GYM_LAYOUT, WORKOUT_DAYS } from "./gymData.js";
import { buildGymScene } from "./scene.js";
import { Mannequin, evaluateExerciseAnimation } from "./animations.js";

// --- Renderer, Scene, Camera, Controls ---
const container = document.getElementById("canvas-container");
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  140
);
const OVERVIEW_POS = new THREE.Vector3(14.5, 11.8, 17.5);
const OVERVIEW_TARGET = new THREE.Vector3(1.8, 0.4, 2.2);
camera.position.copy(OVERVIEW_POS);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minDistance = 1.5;
controls.maxDistance = 40;
controls.target.copy(OVERVIEW_TARGET);
controls.update();

// --- Build 3D Gym & Mannequin ---
const sceneContext = buildGymScene(scene);
const mannequin = new Mannequin(scene);

// Equipment lookup helper
const equipmentNameMap = new Map(
  GYM_LAYOUT.equipment.map((e) => [e.id, e.name])
);

// --- State ---
let activeDayIndex = 0;
let activeExercise = null;
let isPlaying = true;
let speedMultiplier = 1.0;
let animPhase = 0;
let lastTime = performance.now();

// Smooth camera tween state
const camTween = {
  active: false,
  elapsed: 0,
  duration: 0.85,
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endTarget: new THREE.Vector3(),
};

// Cancel auto-camera transition immediately if user interacts with OrbitControls
controls.addEventListener("start", () => {
  camTween.active = false;
});

function startCameraTween(endPos, endTarget) {
  camTween.startPos.copy(camera.position);
  camTween.endPos.copy(endPos);
  camTween.startTarget.copy(controls.target);
  camTween.endTarget.copy(endTarget);
  camTween.elapsed = 0;
  camTween.active = true;
}

const STORAGE_DONE_KEY = "outdoor_gym_ppl_done_v1";
let completedIds = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_DONE_KEY) || "[]");
  if (Array.isArray(saved)) completedIds = new Set(saved);
} catch {}

function saveCompleted() {
  try {
    localStorage.setItem(STORAGE_DONE_KEY, JSON.stringify([...completedIds]));
  } catch {}
}

// --- UI Elements ---
const sidePanel = document.getElementById("side-panel");
const showPanelBtn = document.getElementById("show-panel-btn");
const hidePanelBtn = document.getElementById("hide-panel-btn");
const resetViewBtn = document.getElementById("reset-view-btn");
const clearDoneBtn = document.getElementById("clear-done-btn");
const dayTabsEl = document.getElementById("day-tabs");
const dayMetaEl = document.getElementById("day-meta");
const exerciseListEl = document.getElementById("exercise-list");

const activeBadgeEl = document.getElementById("active-badge");
const activeTitleEl = document.getElementById("active-title");
const activeCueEl = document.getElementById("active-cue");
const playPauseBtn = document.getElementById("play-pause-btn");
const speedSlider = document.getElementById("speed-slider");
const speedValueEl = document.getElementById("speed-value");

function renderTabs() {
  dayTabsEl.innerHTML = "";
  WORKOUT_DAYS.forEach((day, idx) => {
    const btn = document.createElement("button");
    btn.className = "day-tab" + (idx === activeDayIndex ? " active" : "");
    btn.textContent = day.label.replace("Day ", "D");
    btn.title = day.label;
    if (idx === activeDayIndex) {
      btn.style.background = day.accent;
    }
    btn.addEventListener("click", () => {
      activeDayIndex = idx;
      document.documentElement.style.setProperty("--accent", day.accent);
      renderTabs();
      renderExercises();
    });
    dayTabsEl.appendChild(btn);
  });
}

function renderExercises() {
  const day = WORKOUT_DAYS[activeDayIndex];
  const doneCount = day.exercises.filter((e) => completedIds.has(e.id)).length;
  dayMetaEl.textContent = `${day.label} — ${day.subtitle} (${doneCount}/${day.exercises.length} done)`;
  exerciseListEl.innerHTML = "";

  day.exercises.forEach((ex) => {
    const isDone = completedIds.has(ex.id);
    const card = document.createElement("div");
    card.role = "button";
    card.tabIndex = 0;
    card.className =
      "exercise-card" +
      (activeExercise?.id === ex.id ? " active" : "") +
      (isDone ? " completed" : "");

    const equipLabel = equipmentNameMap.get(ex.equipmentId) || ex.equipmentId;

    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "done-toggle";
    doneBtn.title = isDone ? "Mark not done" : "Mark completed";
    doneBtn.textContent = isDone ? "✓" : "";
    doneBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (completedIds.has(ex.id)) completedIds.delete(ex.id);
      else completedIds.add(ex.id);
      saveCompleted();
      renderExercises();
    });

    const body = document.createElement("div");
    body.className = "exercise-body";
    body.innerHTML = `
      <div class="exercise-top">
        <span class="exercise-name">${ex.name}</span>
        <span class="exercise-sets">${ex.setsReps}</span>
      </div>
      <div class="exercise-equip">${equipLabel}</div>
    `;

    card.appendChild(doneBtn);
    card.appendChild(body);
    card.addEventListener("click", () => selectExercise(ex, day));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectExercise(ex, day);
      }
    });
    exerciseListEl.appendChild(card);
  });
}

function selectExercise(ex, dayOverride = null) {
  const day =
    dayOverride ||
    WORKOUT_DAYS.find((d) => d.exercises.some((e) => e.id === ex.id)) ||
    WORKOUT_DAYS[activeDayIndex];

  const dayIdx = WORKOUT_DAYS.indexOf(day);
  if (dayIdx !== -1 && dayIdx !== activeDayIndex) {
    activeDayIndex = dayIdx;
  }

  document.documentElement.style.setProperty("--accent", day.accent);

  // Reset joint rotations & equipment states cleanly before starting new movement
  mannequin.resetPose();
  sceneContext.resetEquipmentStates();

  activeExercise = ex;
  animPhase = 0;

  // Evaluate pose immediately at phase=0 so mannequin snaps cleanly to station
  evaluateExerciseAnimation(activeExercise, animPhase, mannequin, sceneContext);

  // Highlight equipment
  const accentHex = new THREE.Color(day.accent).getHex();
  sceneContext.setHighlight(ex.equipmentId, ex.unitIndex ?? null, accentHex);

  // Smoothly frame equipment + mannequin (offset lower on mobile so target stays above bottom sheet)
  const basePos = new THREE.Vector3(...ex.mannequinPose.position);
  const targetOffset = new THREE.Vector3(...(ex.targetOffset || [0, 1.0, 0]));
  const isMobileSheetOpen = window.innerWidth <= 780 && !sidePanel.classList.contains("collapsed");
  if (isMobileSheetOpen) {
    targetOffset.y -= 0.55;
  }
  const camOffset = new THREE.Vector3(...(ex.cameraOffset || [2.4, 1.8, 2.5]));
  if (isMobileSheetOpen) {
    camOffset.multiplyScalar(1.22);
  }
  const focusTarget = basePos.clone().add(targetOffset);
  const focusCamPos = focusTarget.clone().add(camOffset);
  startCameraTween(focusCamPos, focusTarget);

  // Update HUD
  activeBadgeEl.textContent = `${day.label} • ${ex.setsReps}`;
  activeTitleEl.textContent = ex.name;
  activeCueEl.textContent = ex.cue;

  renderTabs();
  renderExercises();
}

// --- Equipment Click Selection via Raycasting ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener("pointerdown", (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener("pointerup", (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 5) return; // Was an orbit/pan drag, not a click

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(sceneContext.interactiveMeshes, false);
  if (hits.length === 0) return;

  const { equipmentId, unitIndex } = hits[0].object.userData;
  if (!equipmentId) return;

  // Prefer an exercise matching both equipmentId and unitIndex, else first matching equipmentId
  let match = null;
  for (const day of WORKOUT_DAYS) {
    match =
      day.exercises.find(
        (ex) =>
          ex.equipmentId === equipmentId &&
          (unitIndex === null || ex.unitIndex === undefined || ex.unitIndex === unitIndex)
      ) || match;
  }
  if (!match) {
    for (const day of WORKOUT_DAYS) {
      match = day.exercises.find((ex) => ex.equipmentId === equipmentId);
      if (match) break;
    }
  }

  if (match) {
    selectExercise(match);
  } else {
    // Standalone equipment without a dedicated PPL exercise (e.g., small_tires)
    sceneContext.setHighlight(equipmentId, unitIndex ?? null, 0x38bdf8);
    const entry = sceneContext.equipmentRegistry[equipmentId];
    const obj =
      unitIndex !== null && entry?.units[unitIndex] ? entry.units[unitIndex] : entry?.root;
    if (obj) {
      const box = new THREE.Box3().setFromObject(obj);
      const center = new THREE.Vector3();
      box.getCenter(center);
      startCameraTween(
        center.clone().add(new THREE.Vector3(2.2, 1.8, 2.4)),
        center
      );
    }
    activeBadgeEl.textContent = "Equipment";
    activeTitleEl.textContent = equipmentNameMap.get(equipmentId) || equipmentId;
    activeCueEl.textContent = "Select an exercise from the PPL panel to demo.";
  }
});

// --- Playback & Panel Controls ---
playPauseBtn.addEventListener("click", () => {
  isPlaying = !isPlaying;
  playPauseBtn.textContent = isPlaying ? "Pause" : "Play";
});

speedSlider.addEventListener("input", (e) => {
  speedMultiplier = parseFloat(e.target.value);
  speedValueEl.textContent = `${speedMultiplier.toFixed(1)}x`;
});

resetViewBtn.addEventListener("click", () => {
  startCameraTween(OVERVIEW_POS, OVERVIEW_TARGET);
});

if (clearDoneBtn) {
  clearDoneBtn.addEventListener("click", () => {
    const day = WORKOUT_DAYS[activeDayIndex];
    day.exercises.forEach((ex) => completedIds.delete(ex.id));
    saveCompleted();
    renderExercises();
  });
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

hidePanelBtn.addEventListener("click", () => {
  sidePanel.classList.add("collapsed");
  showPanelBtn.classList.add("visible");
});

showPanelBtn.addEventListener("click", () => {
  sidePanel.classList.remove("collapsed");
  showPanelBtn.classList.remove("visible");
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    isPlaying = !isPlaying;
    playPauseBtn.textContent = isPlaying ? "Pause" : "Play";
  }
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Init & Main Render Loop ---
renderTabs();
renderExercises();
// Start on Day 1 first exercise (Parallel Bar Dips) so the visualizer opens alive
selectExercise(WORKOUT_DAYS[0].exercises[0], WORKOUT_DAYS[0]);

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // Update camera tween
  if (camTween.active) {
    camTween.elapsed += dt;
    const rawT = Math.min(1, camTween.elapsed / camTween.duration);
    const eased = 1 - Math.pow(1 - rawT, 3); // cubic ease-out
    camera.position.lerpVectors(camTween.startPos, camTween.endPos, eased);
    controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, eased);
    if (rawT >= 1) camTween.active = false;
  }

  // Advance mannequin exercise phase
  if (isPlaying && activeExercise) {
    const baseRate = 2.2; // rad/sec
    animPhase += dt * baseRate * speedMultiplier;
  }

  if (activeExercise) {
    evaluateExerciseAnimation(activeExercise, animPhase, mannequin, sceneContext);
  }

  // Subtle pulse on highlight ring
  if (sceneContext.highlightRing.visible) {
    sceneContext.highlightRing.material.opacity =
      0.58 + 0.25 * Math.sin(now * 0.004);
  }

  controls.update();
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
