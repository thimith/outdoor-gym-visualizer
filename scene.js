import * as THREE from "three";
import { GYM_LAYOUT } from "./gymData.js";

const COLOR_MAP = {
  blue: 0x1d6fe8,
  yellow: 0xfacc15,
  grey: 0x8b929a,
  white: 0xe5e7eb,
  black: 0x1e2126,
  dark_brown: 0x3f2e24,
  red: 0xdc2626,
};

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.65,
    metalness: opts.metalness ?? 0.15,
    ...opts,
  });
}

function createConcreteTexture(baseHex = "#9aa0a6", speckle = 28) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = Math.floor(130 + (Math.random() - 0.5) * speckle * 2);
    ctx.fillStyle = `rgba(${v},${v},${v},0.22)`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = "rgba(60, 64, 70, 0.18)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDirtTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#6e5a45";
  ctx.fillRect(0, 0, 256, 256);

  const palette = ["#5c4a38", "#7d6851", "#526037", "#8e7b63"];
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = palette[i % palette.length];
    ctx.globalAlpha = 0.28;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTireMesh(diameter, height, tireMat, treadMat) {
  const group = new THREE.Group();
  const outerR = diameter / 2;
  const tubeR = Math.min(height * 0.48, outerR * 0.34);
  const majorR = outerR - tubeR;

  const torus = new THREE.Mesh(
    new THREE.TorusGeometry(majorR, tubeR, 12, 28),
    tireMat
  );
  torus.rotation.x = Math.PI / 2;
  torus.scale.set(1, 1, (height * 0.5) / tubeR);
  torus.position.y = height / 2;
  torus.castShadow = true;
  torus.receiveShadow = true;
  group.add(torus);

  const treadBand = new THREE.Mesh(
    new THREE.CylinderGeometry(outerR * 0.99, outerR * 0.99, height * 0.62, 24, 1, true),
    treadMat
  );
  treadBand.position.y = height / 2;
  treadBand.castShadow = true;
  treadBand.receiveShadow = true;
  group.add(treadBand);

  const lugCount = diameter > 1.4 ? 18 : 12;
  const lugGeo = new THREE.BoxGeometry(diameter * 0.09, height * 0.56, diameter * 0.04);
  for (let i = 0; i < lugCount; i++) {
    const a = (i / lugCount) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, treadMat);
    lug.position.set(
      Math.cos(a) * (outerR - diameter * 0.006),
      height / 2,
      Math.sin(a) * (outerR - diameter * 0.006)
    );
    lug.rotation.y = -a + Math.PI / 2;
    lug.castShadow = true;
    group.add(lug);
  }

  return group;
}

/**
 * Builds a DIY concrete/jug barbell centered at local X=0, bottom touching Y=0.
 */
export function createBarbellMesh(variant = "grey", length = 1.5, plateDiameter = 0.28) {
  const group = new THREE.Group();
  const r = plateDiameter / 2;
  const concreteMat = makeMat(
    variant === "yellow_chain" ? COLOR_MAP.yellow : COLOR_MAP.grey,
    { roughness: 0.88, metalness: 0.05 }
  );
  const yellowPaintMat = makeMat(COLOR_MAP.yellow, { roughness: 0.6, metalness: 0.15 });
  const whiteJugMat = makeMat(0xf1f5f9, { roughness: 0.45, metalness: 0.05 });

  let shaftColor = 0x525860;
  if (variant === "red_yellow") shaftColor = COLOR_MAP.red;
  else if (variant === "yellow_chain") shaftColor = COLOR_MAP.yellow;
  else if (variant === "blue") shaftColor = COLOR_MAP.blue;

  const shaftMat = makeMat(shaftColor, { roughness: 0.4, metalness: 0.65 });
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, length, 12),
    shaftMat
  );
  shaft.rotation.z = Math.PI / 2;
  shaft.position.y = r;
  shaft.castShadow = true;
  group.add(shaft);

  const plateMat =
    variant === "red_yellow"
      ? yellowPaintMat
      : variant === "white_jug"
      ? whiteJugMat
      : concreteMat;
  const plateW = variant === "white_jug" ? 0.2 : 0.15;
  const plateGeo = new THREE.CylinderGeometry(r, r, plateW, 18);

  [-1, 1].forEach((side) => {
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.rotation.z = Math.PI / 2;
    plate.position.set(side * (length * 0.41), r, 0);
    plate.castShadow = true;
    plate.receiveShadow = true;
    group.add(plate);

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.48, r * 0.48, 0.05, 12),
      makeMat(variant === "white_jug" ? COLOR_MAP.blue : 0x4b5563, { roughness: 0.65 })
    );
    collar.rotation.z = Math.PI / 2;
    collar.position.set(side * (length * 0.33), r, 0);
    group.add(collar);

    if (variant === "white_jug") {
      // Blue stripe band matching the PRO ANTYUM jug barbell in photo #02
      const stripe = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.03, 18),
        makeMat(COLOR_MAP.blue, { roughness: 0.45 })
      );
      stripe.rotation.z = Math.PI / 2;
      stripe.position.set(side * (length * 0.44), r, 0);
      group.add(stripe);
    }
  });

  if (variant === "yellow_chain") {
    const chainMat = makeMat(0x9ca3af, { roughness: 0.35, metalness: 0.85 });
    for (let i = 0; i < 6; i++) {
      const link = new THREE.Mesh(
        new THREE.TorusGeometry(0.032, 0.008, 6, 10),
        chainMat
      );
      link.position.set(
        -0.22 + i * 0.035,
        r - 0.05 - Math.sin((i / 5) * Math.PI) * 0.07,
        0.03
      );
      link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
      group.add(link);
    }
  }

  return group;
}

export function createDumbbellMesh(length = 0.45, diameter = 0.18) {
  const group = new THREE.Group();
  const r = diameter / 2;
  const concreteMat = makeMat(0x888f96, { roughness: 0.9, metalness: 0.04 });
  const barMat = makeMat(0x374151, { roughness: 0.4, metalness: 0.75 });

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, length * 0.75, 10),
    barMat
  );
  handle.rotation.z = Math.PI / 2;
  handle.position.y = r;
  handle.castShadow = true;
  group.add(handle);

  const headGeo = new THREE.CylinderGeometry(r, r, length * 0.24, 8);
  [-1, 1].forEach((side) => {
    const head = new THREE.Mesh(headGeo, concreteMat);
    head.rotation.z = Math.PI / 2;
    head.position.set(side * (length * 0.33), r, 0);
    head.castShadow = true;
    head.receiveShadow = true;
    group.add(head);
  });

  return group;
}

export function createBucketWeightMesh() {
  const group = new THREE.Group();
  const bucketMat = makeMat(COLOR_MAP.white, { roughness: 0.55, metalness: 0.05 });
  const concreteMat = makeMat(COLOR_MAP.grey, { roughness: 0.9, metalness: 0.05 });
  const handleMat = makeMat(0x334155, { roughness: 0.35, metalness: 0.8 });

  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.135, 0.34, 16),
    bucketMat
  );
  bucket.position.y = 0.17;
  bucket.castShadow = true;
  bucket.receiveShadow = true;
  group.add(bucket);

  const fill = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.03, 16),
    concreteMat
  );
  fill.position.y = 0.335;
  group.add(fill);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.21, 10),
    handleMat
  );
  stem.position.y = 0.43;
  stem.castShadow = true;
  group.add(stem);

  const crossbar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.28, 10),
    handleMat
  );
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.y = 0.53;
  crossbar.castShadow = true;
  group.add(crossbar);

  return group;
}

export function buildGymScene(scene) {
  scene.background = new THREE.Color(0xc9e4f6);
  scene.fog = new THREE.FogExp2(0xc9e4f6, 0.013);

  const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x6b604f, 0.88);
  hemiLight.position.set(0, 20, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff7e6, 1.55);
  sunLight.position.set(14, 24, 14);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 70;
  sunLight.shadow.camera.left = -22;
  sunLight.shadow.camera.right = 24;
  sunLight.shadow.camera.top = 16;
  sunLight.shadow.camera.bottom = -16;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.35);
  fillLight.position.set(-14, 8, -10);
  scene.add(fillLight);

  // Surrounding park grass/earth ground plane
  const groundMat = makeMat(0x5c7246, { roughness: 0.96, metalness: 0 });
  const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), groundMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.008;
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);

  // Shaded dirt clearing around main pad & north fence
  const earthApron = new THREE.Mesh(
    new THREE.PlaneGeometry(18.5, 13.5),
    makeMat(0x6e5d4a, { roughness: 0.95, metalness: 0 })
  );
  earthApron.rotation.x = -Math.PI / 2;
  earthApron.position.set(1.0, -0.003, -1.2);
  earthApron.receiveShadow = true;
  scene.add(earthApron);

  const concreteTex = createConcreteTexture();
  const dirtTex = createDirtTexture();

  for (const zone of GYM_LAYOUT.groundZones) {
    const [w, h, d] = zone.size;
    const [x, y, z] = zone.position;
    const isConcrete = zone.type === "concrete_slab" || zone.type === "walkway_slab";

    const tex = isConcrete ? concreteTex.clone() : dirtTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(d / 2)));

    const mat = makeMat(zone.type === "walkway_slab" ? 0xe5e7eb : 0xffffff, {
      map: tex,
      roughness: isConcrete ? 0.85 : 0.95,
      metalness: 0.02,
    });

    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y + h / 2, z);
    mesh.receiveShadow = true;
    mesh.userData.zoneId = zone.id;
    scene.add(mesh);
  }

  addOutdoorContext(scene);

  const equipmentRegistry = {};
  const interactiveMeshes = [];
  const dynamicParts = {
    legPressLever: null,
    airWalkerArmL: null,
    airWalkerArmR: null,
    rowerHandle: null,
    bucketStatic: null,
    tractorTirePivot: null,
    heavyBagActivePivot: null,
    battleRopeStatic: null,
    battleRopeDynamicGroup: null,
    barbellUnits: [],
    dumbbellUnits: [],
  };

  function registerEquipment(id, root, unitIndex = null) {
    root.userData.equipmentId = id;
    root.userData.unitIndex = unitIndex;

    if (!equipmentRegistry[id]) {
      equipmentRegistry[id] = { root, units: [] };
    }
    if (unitIndex !== null) {
      equipmentRegistry[id].units[unitIndex] = root;
    }

    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.equipmentId = id;
        obj.userData.unitIndex = unitIndex;
        interactiveMeshes.push(obj);
      }
    });
    scene.add(root);
  }

  const blueMat = makeMat(COLOR_MAP.blue, { roughness: 0.38, metalness: 0.55 });
  const yellowMat = makeMat(COLOR_MAP.yellow, { roughness: 0.4, metalness: 0.45 });
  const padDarkMat = makeMat(0x1f2937, { roughness: 0.78, metalness: 0.08 });
  const steelMat = makeMat(0x9ca3af, { roughness: 0.3, metalness: 0.85 });
  const brownSteelMat = makeMat(COLOR_MAP.dark_brown, { roughness: 0.65, metalness: 0.55 });
  const tireMat = makeMat(COLOR_MAP.black, { roughness: 0.88, metalness: 0.05 });
  const treadMat = makeMat(0x15181c, { roughness: 0.92, metalness: 0.04 });

  for (const item of GYM_LAYOUT.equipment) {
    // 1. 4-WAY MULTI-STATION TOWER (Pull-Up North / Dip North / Leg Press West / Bench East)
    if (item.id === "multi_station_rig") {
      const root = new THREE.Group();
      root.position.set(...item.position);

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.95), makeMat(0x9ca3af, { roughness: 0.9 }));
      plinth.position.y = 0.035;
      plinth.receiveShadow = true;
      root.add(plinth);

      // Tall central blue box column
      const column = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.28, 0.38), blueMat);
      column.position.y = 1.18;
      column.castShadow = true;
      column.receiveShadow = true;
      root.add(column);

      // Top yellow cap plate
      const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.44), yellowMat);
      topCap.position.y = 2.34;
      root.add(topCap);

      // Curved overhead pull-up arm extending North (-Z)
      const pullupArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.68), blueMat);
      pullupArm.position.set(0, 2.35, -0.34);
      pullupArm.rotation.x = 0.18;
      pullupArm.castShadow = true;
      root.add(pullupArm);

      const pullupBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.05, 12), blueMat);
      pullupBar.rotation.z = Math.PI / 2;
      pullupBar.position.set(0, 2.28, -0.58);
      pullupBar.castShadow = true;
      root.add(pullupBar);

      // Parallel dip handles extending North (-Z) at chest height
      [-0.26, 0.26].forEach((dx) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.66), blueMat);
        arm.position.set(dx, 1.32, -0.4);
        arm.castShadow = true;
        root.add(arm);

        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.32, 10), padDarkMat);
        grip.rotation.x = Math.PI / 2;
        grip.position.set(dx, 1.32, -0.6);
        root.add(grip);
      });

      // West (-X) Yellow Leg Press swing arm + seat/backrest + twin pedals
      const seatPost = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.08), blueMat);
      seatPost.position.set(-0.46, 0.72, 0);
      root.add(seatPost);

      // Twin black foot pedals mounted on West face of column
      [-0.12, 0.12].forEach((pz) => {
        const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.14), padDarkMat);
        pedal.position.set(-0.24, 0.95, pz);
        pedal.rotation.z = 0.2;
        root.add(pedal);
      });

      const leverPivot = new THREE.Group();
      leverPivot.position.set(-0.22, 1.85, 0);

      const leverArm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.25, 0.07), yellowMat);
      leverArm.position.set(-0.34, -0.56, 0);
      leverArm.rotation.z = -0.35;
      leverArm.castShadow = true;
      leverPivot.add(leverArm);

      const lpSeat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.34), padDarkMat);
      lpSeat.position.set(-0.66, -1.06, 0);
      lpSeat.castShadow = true;
      leverPivot.add(lpSeat);

      const lpBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.34), padDarkMat);
      lpBack.position.set(-0.84, -0.84, 0);
      lpBack.rotation.z = -0.22;
      lpBack.castShadow = true;
      leverPivot.add(lpBack);

      root.add(leverPivot);
      dynamicParts.legPressLever = leverPivot;

      // East (+X) Attached Bench + Yellow Barbell Catch Bars (#27, #36)
      const benchBoard = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.34), padDarkMat);
      benchBoard.position.set(0.74, 0.48, 0);
      benchBoard.castShadow = true;
      benchBoard.receiveShadow = true;
      root.add(benchBoard);

      const benchLeg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.28), blueMat);
      benchLeg.position.set(1.24, 0.22, 0);
      benchLeg.castShadow = true;
      root.add(benchLeg);

      [-0.24, 0.24].forEach((cz) => {
        const catchArm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.06), yellowMat);
        catchArm.position.set(0.34, 0.72, cz);
        root.add(catchArm);
      });

      // South (+Z) Calf/foot bar
      const footBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 10), padDarkMat);
      footBar.rotation.z = Math.PI / 2;
      footBar.position.set(0, 0.24, 0.35);
      root.add(footBar);

      registerEquipment(item.id, root);
    }

    // 2. SEATED ROWING MACHINE (Exact photo #1 & #3 match)
    else if (item.id === "seated_rower") {
      const root = new THREE.Group();
      root.position.set(...item.position);
      root.rotation.y = 0.25;

      const plinthMat = makeMat(0x9ca3af, { roughness: 0.9 });
      // Two concrete anchor plinths
      [-0.36, 0.32].forEach((px) => {
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.34), plinthMat);
        plinth.position.set(px, 0.04, 0);
        plinth.castShadow = true;
        plinth.receiveShadow = true;
        root.add(plinth);
      });

      // Blue splayed A/X-frame chassis
      const frontLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.08), blueMat);
      frontLeg.position.set(-0.20, 0.36, 0);
      frontLeg.rotation.z = -0.46;
      frontLeg.castShadow = true;
      root.add(frontLeg);

      const rearLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 0.08), blueMat);
      rearLeg.position.set(0.18, 0.34, 0);
      rearLeg.rotation.z = 0.44;
      rearLeg.castShadow = true;
      root.add(rearLeg);

      const centerStrut = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.36, 0.07), blueMat);
      centerStrut.position.set(0.02, 0.38, 0);
      centerStrut.rotation.z = 0.35;
      root.add(centerStrut);

      // Yellow 4-bar seat linkage + contoured black saddle
      const seatLink = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.055, 0.10), yellowMat);
      seatLink.position.set(0.14, 0.54, 0);
      seatLink.rotation.z = 0.08;
      seatLink.castShadow = true;
      root.add(seatLink);

      const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.065, 0.24), padDarkMat);
      saddle.position.set(0.28, 0.59, 0);
      saddle.castShadow = true;
      root.add(saddle);

      // Tall angled yellow handlebar mast + curved U-shaped handlebar + foot pedals
      const handlePivot = new THREE.Group();
      handlePivot.position.set(-0.18, 0.24, 0);

      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.88, 0.075), yellowMat);
      mast.position.set(-0.12, 0.42, 0);
      mast.rotation.z = 0.28;
      mast.castShadow = true;
      handlePivot.add(mast);

      // Crossbar at top of mast
      const uCross = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.48, 10), yellowMat);
      uCross.rotation.x = Math.PI / 2;
      uCross.position.set(-0.24, 0.82, 0);
      uCross.castShadow = true;
      handlePivot.add(uCross);

      // Curved U-grips wrapping back toward rider (+X)
      [-0.24, 0.24].forEach((gz) => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 10), yellowMat);
        arm.rotation.z = Math.PI / 2;
        arm.position.set(-0.12, 0.84, gz);
        arm.rotation.y = gz > 0 ? -0.22 : 0.22;
        arm.castShadow = true;
        handlePivot.add(arm);
      });

      // Twin black cup pedals mounted on lower mast
      [-0.17, 0.17].forEach((pz) => {
        const pedalArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), yellowMat);
        pedalArm.position.set(0.02, 0.12, pz);
        handlePivot.add(pedalArm);

        const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.07, 0.14), padDarkMat);
        pedal.position.set(0.06, 0.15, pz);
        pedal.castShadow = true;
        handlePivot.add(pedal);
      });

      root.add(handlePivot);
      dynamicParts.rowerHandle = handlePivot;

      registerEquipment(item.id, root);
    }

    // 3. ELLIPTICAL AIR WALKER (Exact photo #05, #07 & #1 background match)
    else if (item.id === "elliptical_air_walker") {
      const root = new THREE.Group();
      root.position.set(...item.position);
      root.rotation.y = 0.35;

      const plinthMat = makeMat(0x9ca3af, { roughness: 0.9 });
      // Two separate concrete plinth blocks (left & right)
      [-0.32, 0.32].forEach((px) => {
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.08, 0.38), plinthMat);
        plinth.position.set(px, 0.04, 0);
        plinth.castShadow = true;
        plinth.receiveShadow = true;
        root.add(plinth);

        // Splayed blue A-frame uprights rising from each concrete block
        const legF = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.04, 0.065), blueMat);
        legF.position.set(px, 0.56, 0.08);
        legF.rotation.x = 0.14;
        legF.castShadow = true;
        root.add(legF);

        const legB = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.04, 0.065), blueMat);
        legB.position.set(px, 0.56, -0.08);
        legB.rotation.x = -0.14;
        legB.castShadow = true;
        root.add(legB);
      });

      // Top blue axle crossbeam
      const topAxle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.075, 0.10), blueMat);
      topAxle.position.set(0, 1.06, 0);
      topAxle.castShadow = true;
      root.add(topAxle);

      const makeSwingArm = (sideX) => {
        const pivot = new THREE.Group();
        pivot.position.set(sideX, 1.06, 0);

        // Lower pendulum arm to pedal
        const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.86, 0.055), yellowMat);
        lowerArm.position.y = -0.43;
        lowerArm.castShadow = true;
        pivot.add(lowerArm);

        // Wide black foot pedal
        const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 0.34), padDarkMat);
        pedal.position.set(0, -0.84, 0.04);
        pedal.castShadow = true;
        pivot.add(pedal);

        // Upper yellow handle rising straight up above axle & curving gently back
        const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.48, 0.052), yellowMat);
        upperArm.position.set(0, 0.24, 0.05);
        upperArm.rotation.x = 0.2;
        upperArm.castShadow = true;
        pivot.add(upperArm);

        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 10), padDarkMat);
        grip.position.set(0, 0.52, 0.14);
        grip.rotation.x = 0.45;
        grip.castShadow = true;
        pivot.add(grip);

        return pivot;
      };

      const armL = makeSwingArm(0.19);
      const armR = makeSwingArm(-0.19);
      root.add(armL, armR);
      dynamicParts.airWalkerArmL = armL;
      dynamicParts.airWalkerArmR = armR;

      registerEquipment(item.id, root);
    }

    // 4. DECLINE SIT-UP BENCH WITH 4 BLUE ROLLERS (#05, #02)
    else if (item.id === "decline_situp_bench") {
      const root = new THREE.Group();
      root.position.set(...item.position);

      const baseRail = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.05, 0.42), blueMat);
      baseRail.position.y = 0.025;
      baseRail.castShadow = true;
      root.add(baseRail);

      const frontPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.92, 0.07), blueMat);
      frontPost.position.set(0.54, 0.47, 0);
      frontPost.castShadow = true;
      root.add(frontPost);

      const rearPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.32), blueMat);
      rearPost.position.set(-0.58, 0.12, 0);
      rearPost.castShadow = true;
      root.add(rearPost);

      const benchBoard = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 0.36), padDarkMat);
      benchBoard.position.set(-0.02, 0.36, 0);
      benchBoard.rotation.z = 0.27;
      benchBoard.castShadow = true;
      root.add(benchBoard);

      // 4 Blue foam rollers on the upright end (#05)
      [
        [0.62, 0.88],
        [0.44, 0.78],
        [0.62, 0.64],
        [0.44, 0.56],
      ].forEach(([rx, ry]) => {
        const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.46, 12), blueMat);
        roller.rotation.x = Math.PI / 2;
        roller.position.set(rx, ry, 0);
        roller.castShadow = true;
        root.add(roller);
      });

      registerEquipment(item.id, root);
    }

    // 5. BLUE UPRIGHT DUAL-PAD LEG/CORE ANCHOR POST (#02 left, #07 far-left)
    else if (item.id === "upright_leg_post") {
      const root = new THREE.Group();
      root.position.set(...item.position);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.2, 0.09), blueMat);
      post.position.y = 0.6;
      post.castShadow = true;
      root.add(post);

      const base = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.45), blueMat);
      base.position.y = 0.03;
      root.add(base);

      [0.45, 0.68].forEach((py) => {
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.48), makeMat(0x1e3a8a, { roughness: 0.7 }));
        pad.position.set(0.1, py, 0);
        pad.castShadow = true;
        root.add(pad);
      });

      const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 10), blueMat);
      handleBar.rotation.x = Math.PI / 2;
      handleBar.position.set(0, 1.18, 0);
      root.add(handleBar);

      registerEquipment(item.id, root);
    }

    // 6. TWO LOW BLUE FLOOR PUSH-UP / CORE ANCHOR BARS (#07 right, #08)
    else if (item.id === "low_anchor_bar") {
      item.positions.forEach((pos, idx) => {
        const root = new THREE.Group();
        root.position.set(...pos);
        const barH = idx === 0 ? 0.33 : 0.46;

        [-0.38, 0.38].forEach((px) => {
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.42), blueMat);
          foot.position.set(px, 0.025, 0);
          foot.castShadow = true;
          root.add(foot);

          const upright = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.025, barH - 0.02, 10),
            blueMat
          );
          upright.position.set(px, barH / 2, 0);
          upright.castShadow = true;
          root.add(upright);
        });

        const bar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.024, 0.024, 0.9, 12),
          idx === 0 ? blueMat : steelMat
        );
        bar.rotation.z = Math.PI / 2;
        bar.position.y = barH;
        bar.castShadow = true;
        root.add(bar);

        registerEquipment(item.id, root, idx);
      });
    }

    // 7. DIY BUCKET KETTLEBELL ON CINDER BLOCKS (#05)
    else if (item.id === "diy_bucket_kettlebell") {
      const root = new THREE.Group();
      root.position.set(...item.position);

      const cinderMat = makeMat(COLOR_MAP.grey, { roughness: 0.92, metalness: 0.03 });
      [-0.14, 0.14].forEach((cx) => {
        const block = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.34), cinderMat);
        block.position.set(cx, 0.07, 0);
        block.castShadow = true;
        root.add(block);
      });

      const bucketGroup = createBucketWeightMesh();
      bucketGroup.position.y = 0.02;
      root.add(bucketGroup);
      dynamicParts.bucketStatic = bucketGroup;

      registerEquipment(item.id, root);
    }

    // 8. OVERHEAD MONKEY BARS & END LADDERS (#22)
    else if (item.id === "monkey_bars") {
      const root = new THREE.Group();
      root.position.set(...item.position);

      [-1.55, 1.55].forEach((px) => {
        [-0.45, 0.45].forEach((pz) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 2.3, 12), blueMat);
          post.position.set(px, 1.15, pz);
          post.castShadow = true;
          root.add(post);
        });

        // Side climbing rungs on both end frames (#22)
        [0.45, 0.9, 1.35, 1.8].forEach((ry) => {
          const endRung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), blueMat);
          endRung.rotation.x = Math.PI / 2;
          endRung.position.set(px, ry, 0);
          root.add(endRung);
        });
      });

      [-0.45, 0.45].forEach((pz) => {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.16, 12), blueMat);
        rail.rotation.z = Math.PI / 2;
        rail.position.set(0, 2.26, pz);
        rail.castShadow = true;
        root.add(rail);
      });

      for (let i = 0; i < 9; i++) {
        const rx = -1.2 + i * 0.3;
        const rung = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 0.9, 10),
          i === 4 ? yellowMat : blueMat
        );
        rung.rotation.x = Math.PI / 2;
        rung.position.set(rx, 2.26, 0);
        rung.castShadow = true;
        root.add(rung);
      }

      // Cinder block sitting on monkey bar slab (#22)
      const cinder = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.16, 0.18),
        makeMat(COLOR_MAP.grey, { roughness: 0.92 })
      );
      cinder.position.set(0.25, 0.08, 0.32);
      cinder.castShadow = true;
      root.add(cinder);

      registerEquipment(item.id, root);
    }

    // 9. DIY CONCRETE & JUG BARBELLS (6 units)
    else if (item.id === "concrete_barbells") {
      const variants = [
        "red_yellow",
        "white_jug",
        "yellow_chain",
        "blue",
        "grey",
        "grey",
      ];
      item.positions.forEach((pos, idx) => {
        const root = new THREE.Group();
        root.position.set(...pos);
        const barbell = createBarbellMesh(variants[idx] || "grey", item.size[0], item.size[1]);
        if (idx === 4) {
          // Barbell resting on the tower bench catch arms (#27, #36)
          barbell.rotation.y = Math.PI / 2;
          barbell.position.y = 0.6;
        }
        root.add(barbell);
        dynamicParts.barbellUnits[idx] = root;
        registerEquipment(item.id, root, idx);
      });
    }

    // 10. DIY CONCRETE DUMBBELLS
    else if (item.id === "concrete_dumbbells") {
      item.positions.forEach((pos, idx) => {
        const root = new THREE.Group();
        root.position.set(...pos);

        [-0.14, 0.14].forEach((offsetZ, dIdx) => {
          const db = createDumbbellMesh(item.size[0], item.size[1]);
          db.position.set(0, 0, offsetZ);
          db.rotation.y = dIdx === 0 ? 0.12 : -0.1;
          root.add(db);
        });

        dynamicParts.dumbbellUnits[idx] = root;
        registerEquipment(item.id, root, idx);
      });
    }

    // 11. GIANT TRACTOR TIRE
    else if (item.id === "giant_tractor_tire") {
      const root = new THREE.Group();
      root.position.set(...item.position);

      const flipPivot = new THREE.Group();
      flipPivot.position.set(0, 0, -0.82);

      const tireMesh = createTireMesh(item.size[0], item.size[1], tireMat, treadMat);
      tireMesh.position.set(0, 0, 0.82);
      flipPivot.add(tireMesh);

      root.add(flipPivot);
      dynamicParts.tractorTirePivot = flipPivot;
      registerEquipment(item.id, root);
    }

    // 12. MEDIUM TRUCK TIRES (Image 2: 2 flat + 1 leaning down toward the walkway with handles)
    else if (item.id === "medium_truck_tires") {
      item.positions.forEach((pos, idx) => {
        const root = new THREE.Group();
        root.position.set(...pos);
        const tire = createTireMesh(item.size[0], item.size[1], tireMat, treadMat);
        if (idx === 2) {
          // Leaning downward toward South-West walkway (+Z, -X) resting on Tire 1 rim & dirt
          tire.position.y = 0.21;
          tire.rotation.order = "YXZ";
          tire.rotation.y = -0.55;
          tire.rotation.x = 0.36; // +X tilts top/front (+Z) downward toward the ground
          // Two welded side handles matching Image 2
          [-0.44, 0.44].forEach((hx) => {
            const handle = new THREE.Mesh(
              new THREE.BoxGeometry(0.14, 0.04, 0.04),
              steelMat
            );
            handle.position.set(hx, 0.35, 0);
            tire.add(handle);
          });
        }
        root.add(tire);
        registerEquipment(item.id, root, idx);
      });
    }

    // 13. SMALL TIRES NEAR FENCE (#01, #02)
    else if (item.id === "small_tires") {
      const root = new THREE.Group();
      root.position.set(...item.position);

      const t1 = createTireMesh(item.size[0], item.size[1], tireMat, treadMat);
      root.add(t1);

      const t2 = createTireMesh(item.size[0] * 0.94, item.size[1], tireMat, treadMat);
      t2.position.set(0.32, item.size[1] * 0.85, -0.25);
      t2.rotation.x = 0.16;
      root.add(t2);

      registerEquipment(item.id, root);
    }

    // 14. 4-WAY CROSS-ARM HEAVY BAG POST (#55, #59)
    else if (item.id === "tire_heavy_bag_rig") {
      const root = new THREE.Group();
      root.position.set(...item.position);

      // Single central dark-brown steel column
      const centerPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.75, 0.11), brownSteelMat);
      centerPost.position.y = 1.375;
      centerPost.castShadow = true;
      root.add(centerPost);

      // 4-way overhead crossarms (+X, -X, +Z, -Z)
      const armX = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.09, 0.09), brownSteelMat);
      armX.position.y = 2.66;
      armX.castShadow = true;
      root.add(armX);

      const armZ = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 2.05), brownSteelMat);
      armZ.position.y = 2.66;
      armZ.castShadow = true;
      root.add(armZ);

      // 4 diagonal gussets
      [
        [0.24, 0, 0, 0.78],
        [-0.24, 0, 0, -0.78],
        [0, 0.24, -0.78, 0],
        [0, -0.24, 0.78, 0],
      ].forEach(([gx, gz, rx, rz]) => {
        const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.05), brownSteelMat);
        gusset.position.set(gx, 2.45, gz);
        gusset.rotation.set(rx, 0, rz);
        root.add(gusset);
      });

      const buildTireBag = (bx, bz) => {
        const pivot = new THREE.Group();
        pivot.position.set(bx, 2.62, bz);

        for (let c = 0; c < 4; c++) {
          const ang = (c / 4) * Math.PI * 2 + Math.PI / 4;
          for (let linkIdx = 0; linkIdx < 6; linkIdx++) {
            const link = new THREE.Mesh(
              new THREE.TorusGeometry(0.02, 0.0055, 6, 10),
              steelMat
            );
            const u = linkIdx / 5;
            link.position.set(Math.cos(ang) * 0.14 * u, -0.06 - u * 0.36, Math.sin(ang) * 0.14 * u);
            link.rotation.y = ang + (linkIdx % 2 === 0 ? 0 : Math.PI / 2);
            pivot.add(link);
          }
        }

        // 7 stacked tires matching photo #55 & #59
        for (let tIdx = 0; tIdx < 7; tIdx++) {
          const bagTire = createTireMesh(0.52, 0.19, tireMat, treadMat);
          bagTire.position.y = -0.6 - tIdx * 0.185;
          pivot.add(bagTire);
        }
        return pivot;
      };

      const tireBagEast = buildTireBag(0.88, 0);
      const tireBagNorth = buildTireBag(0, -0.86);
      root.add(tireBagEast, tireBagNorth);
      dynamicParts.heavyBagActivePivot = tireBagEast;

      // Teardrop heavy bag hanging on West (-X) arm (#55, #59)
      const tearPivot = new THREE.Group();
      tearPivot.position.set(-0.88, 2.62, 0);
      for (let i = 0; i < 6; i++) {
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0055, 6, 10), steelMat);
        link.position.y = -0.06 - i * 0.055;
        link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
        tearPivot.add(link);
      }
      const tearBag = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 12),
        makeMat(0x18181b, { roughness: 0.45, metalness: 0.15 })
      );
      tearBag.scale.set(0.95, 1.45, 0.95);
      tearBag.position.y = -0.68;
      tearBag.castShadow = true;
      tearPivot.add(tearBag);
      root.add(tearPivot);

      // Speed-bag swivel disc on South (+Z) arm (#55)
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.04, 18),
        makeMat(0x6b7280, { roughness: 0.7 })
      );
      disc.position.set(0, 2.48, 0.75);
      root.add(disc);

      registerEquipment(item.id, root);
    }

    // 15. BATTLE ROPE COILED AT CENTRAL POST BASE (#55, #59)
    else if (item.id === "battle_rope") {
      const root = new THREE.Group();
      root.position.set(...item.position);

      const staticCoils = new THREE.Group();
      const ropeMat = makeMat(0x181a1f, { roughness: 0.9, metalness: 0.05 });
      const endTapeMat = makeMat(COLOR_MAP.red, { roughness: 0.5 });

      for (let i = 0; i < 4; i++) {
        const torus = new THREE.Mesh(
          new THREE.TorusGeometry(0.28 + i * 0.045, 0.028, 10, 24),
          ropeMat
        );
        torus.rotation.x = Math.PI / 2;
        torus.position.set(-0.18 + (i % 2) * 0.36, 0.03 + Math.floor(i / 2) * 0.045, -0.15);
        torus.castShadow = true;
        staticCoils.add(torus);
      }

      root.add(staticCoils);
      dynamicParts.battleRopeStatic = staticCoils;

      const dynGroup = new THREE.Group();
      dynGroup.visible = false;
      const segCount = 24;
      const makeStrand = (offsetX) => {
        const spheres = [];
        for (let i = 0; i <= segCount; i++) {
          const isGrip = i === segCount;
          const seg = new THREE.Mesh(
            new THREE.SphereGeometry(isGrip ? 0.032 : 0.025, 8, 8),
            isGrip ? endTapeMat : ropeMat
          );
          seg.castShadow = true;
          seg.position.set(offsetX, 0.05, -0.55 + (i / segCount) * 1.65);
          dynGroup.add(seg);
          spheres.push(seg);
        }
        return spheres;
      };

      dynGroup.userData.strandL = makeStrand(-0.22);
      dynGroup.userData.strandR = makeStrand(0.22);
      root.add(dynGroup);
      dynamicParts.battleRopeDynamicGroup = dynGroup;

      registerEquipment(item.id, root);
    }
  }

  const highlightRing = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.02, 48),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
  );
  highlightRing.rotation.x = -Math.PI / 2;
  highlightRing.visible = false;
  scene.add(highlightRing);

  return {
    equipmentRegistry,
    interactiveMeshes,
    dynamicParts,
    highlightRing,
    setHighlight(equipmentId, unitIndex = null, accentHex = 0x38bdf8) {
      for (const id of Object.keys(equipmentRegistry)) {
        equipmentRegistry[id].root.traverse((obj) => {
          if (obj.isMesh && obj.material && obj.userData._savedEmissive !== undefined) {
            obj.material.emissive?.setHex(obj.userData._savedEmissive);
            obj.material.emissiveIntensity = obj.userData._savedEmissiveInt ?? 1;
          }
        });
        equipmentRegistry[id].units.forEach((u) => {
          u.traverse((obj) => {
            if (obj.isMesh && obj.material && obj.userData._savedEmissive !== undefined) {
              obj.material.emissive?.setHex(obj.userData._savedEmissive);
              obj.material.emissiveIntensity = obj.userData._savedEmissiveInt ?? 1;
            }
          });
        });
      }

      if (!equipmentId || !equipmentRegistry[equipmentId]) {
        highlightRing.visible = false;
        return;
      }

      const entry = equipmentRegistry[equipmentId];
      const targetRoot =
        unitIndex !== null && entry.units[unitIndex] ? entry.units[unitIndex] : entry.root;

      const box = new THREE.Box3().setFromObject(targetRoot);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);

      const radius = Math.max(0.55, Math.hypot(size.x, size.z) * 0.54);
      highlightRing.scale.set(radius, radius, 1);
      highlightRing.position.set(center.x, targetRoot.position.y + 0.015, center.z);
      highlightRing.material.color.setHex(accentHex);
      highlightRing.visible = true;

      targetRoot.traverse((obj) => {
        if (obj.isMesh && obj.material && obj.material.emissive) {
          if (!obj.userData._matCloned) {
            obj.material = obj.material.clone();
            obj.userData._matCloned = true;
            obj.userData._savedEmissive = obj.material.emissive.getHex();
            obj.userData._savedEmissiveInt = obj.material.emissiveIntensity;
          }
          obj.material.emissive.setHex(accentHex);
          obj.material.emissiveIntensity = 0.22;
        }
      });
    },
    resetEquipmentStates() {
      if (dynamicParts.legPressLever) dynamicParts.legPressLever.rotation.set(0, 0, 0);
      if (dynamicParts.airWalkerArmL) dynamicParts.airWalkerArmL.rotation.set(0, 0, 0);
      if (dynamicParts.airWalkerArmR) dynamicParts.airWalkerArmR.rotation.set(0, 0, 0);
      if (dynamicParts.rowerHandle) dynamicParts.rowerHandle.rotation.set(0, 0, 0);
      if (dynamicParts.bucketStatic) dynamicParts.bucketStatic.visible = true;
      if (dynamicParts.tractorTirePivot) dynamicParts.tractorTirePivot.rotation.set(0, 0, 0);
      if (dynamicParts.heavyBagActivePivot) dynamicParts.heavyBagActivePivot.rotation.set(0, 0, 0);
      if (dynamicParts.battleRopeStatic) dynamicParts.battleRopeStatic.visible = true;
      if (dynamicParts.battleRopeDynamicGroup) dynamicParts.battleRopeDynamicGroup.visible = false;
      dynamicParts.barbellUnits.forEach((u) => {
        if (u) u.visible = true;
      });
      dynamicParts.dumbbellUnits.forEach((u) => {
        if (u) u.visible = true;
      });
    },
  };
}

function addOutdoorContext(scene) {
  // 1. North (-Z) Green-Walled Chain-Link Microfutbol/Basketball Court (#07, #22)
  const greenWallMat = makeMat(0x1b7a3d, { roughness: 0.78 });
  const postMat = makeMat(0x64748b, { roughness: 0.5, metalness: 0.6 });
  const meshMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    wireframe: true,
    transparent: true,
    opacity: 0.35,
  });

  const courtGroup = new THREE.Group();
  courtGroup.position.set(0.5, 0, -6.9);

  const greenKneeWall = new THREE.Mesh(new THREE.BoxGeometry(21.0, 0.7, 0.22), greenWallMat);
  greenKneeWall.position.y = 0.35;
  greenKneeWall.castShadow = true;
  greenKneeWall.receiveShadow = true;
  courtGroup.add(greenKneeWall);

  for (let x = -10; x <= 10; x += 2.5) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.2, 8), postMat);
    post.position.set(x, 2.1, 0);
    post.castShadow = true;
    courtGroup.add(post);
  }
  const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 20.5, 8), postMat);
  topRail.rotation.z = Math.PI / 2;
  topRail.position.y = 4.15;
  courtGroup.add(topRail);

  const wirePanel = new THREE.Mesh(new THREE.PlaneGeometry(20.4, 3.45, 48, 12), meshMat);
  wirePanel.position.y = 2.42;
  courtGroup.add(wirePanel);

  // Subtle blue court floor beyond the fence
  const courtFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(21, 9),
    makeMat(0x2563eb, { roughness: 0.88 })
  );
  courtFloor.rotation.x = -Math.PI / 2;
  courtFloor.position.set(0, 0.01, -4.6);
  courtGroup.add(courtFloor);
  scene.add(courtGroup);

  // 2. Large Park Shade Trees (NW corner, NE forked tree by monkey bars, and behind combat pad)
  const trunkMat = makeMat(0x5a4636, { roughness: 0.95 });
  const leafMat = makeMat(0x3f7d3a, { roughness: 0.88 });

  const addTree = (tx, tz, scale = 1, forked = false) => {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.4, 3.4, 10), trunkMat);
    trunk.position.y = 1.7;
    trunk.castShadow = true;
    tree.add(trunk);

    if (forked) {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.8, 8), trunkMat);
      fork.position.set(0.45, 2.3, 0.2);
      fork.rotation.z = -0.32;
      fork.castShadow = true;
      tree.add(fork);
    }

    for (let r = 0; r < 5; r++) {
      const a = (r / 5) * Math.PI * 2;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 1.25, 7), trunkMat);
      root.rotation.z = Math.PI / 2 - 0.15;
      root.rotation.y = a;
      root.position.set(Math.cos(a) * 0.56, 0.05, Math.sin(a) * 0.56);
      tree.add(root);
    }

    [
      [0, 4.1, 0, 1.65],
      [-0.9, 3.55, 0.5, 1.15],
      [0.95, 3.65, -0.45, 1.2],
    ].forEach(([cx, cy, cz, rad]) => {
      const canopy = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), leafMat);
      canopy.position.set(cx, cy, cz);
      canopy.castShadow = true;
      tree.add(canopy);
    });
    scene.add(tree);
  };

  addTree(-4.2, -5.0, 1.05, false); // NW tree
  addTree(2.4, -4.6, 1.15, true);   // Forked tree between main pad & monkey bars (#07, #12)
  addTree(9.5, -2.5, 1.0, false);   // Shade tree east of dirt zone
  addTree(11.6, 10.6, 1.15, false); // Shade tree beyond SE corner of combat pad (#55)

  // 4. Blue cylindrical park trash can + yellow safety rail + planter & INDER sign near combat pad
  const trashGroup = new THREE.Group();
  trashGroup.position.set(9.8, 0, 3.6);
  const binPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8), makeMat(0x1f2937));
  binPost.position.y = 0.425;
  trashGroup.add(binPost);
  const binBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.55, 14), makeMat(0x1d4ed8));
  binBody.position.y = 0.62;
  binBody.castShadow = true;
  trashGroup.add(binBody);
  scene.add(trashGroup);

  // Yellow safety rail along eastern terrace (#46, #59)
  const railGroup = new THREE.Group();
  railGroup.position.set(11.4, 0, 2.2);
  railGroup.rotation.y = Math.PI / 2;
  for (let x = -4; x <= 4; x += 2) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), makeMat(COLOR_MAP.yellow));
    p.position.set(x, 0.475, 0);
    railGroup.add(p);
  }
  const rBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 8.2, 8), makeMat(COLOR_MAP.yellow));
  rBar.rotation.z = Math.PI / 2;
  rBar.position.y = 0.92;
  railGroup.add(rBar);
  scene.add(railGroup);

  // Yellow flower planter & INDER sign along the combat pad walkway border (Image 3 & #59)
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 12), makeMat(COLOR_MAP.yellow));
  pot.position.set(3.8, 0.18, 6.4);
  pot.castShadow = true;
  scene.add(pot);

  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), makeMat(0x334155));
  signPost.position.set(3.1, 0.7, 6.2);
  scene.add(signPost);

  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.25, 0.04), makeMat(0x0284c7));
  signBoard.position.set(3.1, 1.35, 6.2);
  scene.add(signBoard);
}
