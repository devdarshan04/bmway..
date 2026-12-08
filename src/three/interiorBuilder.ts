import * as THREE from 'three';
import type { AmbientOption, BmwModelSpec, UpholsteryOption } from '../data/bmwModels';
import type { ProceduralTextureSet } from './textures';

export interface InteriorHandle {
  group: THREE.Group;
  applyUpholstery: (opt: UpholsteryOption) => void;
  applyAmbient: (opt: AmbientOption) => void;
  updateScreen: (time: number) => void;
  setLightsEnabled: (enabled: boolean) => void;
}

export function buildCarInterior(
  spec: BmwModelSpec,
  textures: ProceduralTextureSet
): InteriorHandle {
  const group = new THREE.Group();
  group.name = `interior-${spec.id}`;

  const d = spec.dimensions;
  const era = spec.interiorEra;
  const isVintage = era === 'vintage' || era === 'prewar' || era === 'retro507';
  const isModernM = era === 'modernM';
  const isNeueKlasse = era === 'neueKlasse';
  const isFuture = era === 'i8Future';

  const defaultUph = spec.upholsteries[0];
  const defaultAmb = spec.ambientOptions?.[0] ?? {
    name: 'Warm Amber',
    leftHex: era === 'e30M3' || era === 'execE39' ? '#ff6a1a' : '#ffd29d',
    rightHex: era === 'e30M3' || era === 'execE39' ? '#ff6a1a' : '#ffd29d',
  };

  // Shared Dynamic Materials
  const primaryLeatherMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(defaultUph.primaryHex),
    roughness: 0.56,
    metalness: 0.04,
    clearcoat: 0.08,
    bumpMap: textures.leatherBump,
    bumpScale: 0.004,
  });

  const secondaryLeatherMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(defaultUph.secondaryHex),
    roughness: 0.62,
    metalness: 0.05,
    bumpMap: textures.leatherBump,
    bumpScale: 0.0025,
  });

  const trimInlayMat = new THREE.MeshPhysicalMaterial({
    color: isModernM || isFuture ? new THREE.Color('#ffffff') : new THREE.Color(defaultUph.trimHex),
    map: isModernM || isFuture ? textures.carbonDiffuse : null,
    bumpMap: isModernM || isFuture ? textures.carbonBump : null,
    bumpScale: 0.004,
    roughness: isModernM || isFuture ? 0.25 : 0.35,
    metalness: isModernM ? 0.25 : 0.35,
    clearcoat: isModernM ? 0.85 : 0.4,
  });

  const carbonBackMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.carbonDiffuse,
    bumpMap: textures.carbonBump,
    bumpScale: 0.005,
    roughness: 0.22,
    metalness: 0.25,
    clearcoat: 0.9,
  });

  const darkCarpetMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    roughness: 0.95,
    metalness: 0.02,
  });

  const brushedAlumMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.88,
    roughness: 0.24,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.95,
    roughness: 0.12,
  });

  const ambientLeftMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(defaultAmb.leftHex),
    emissive: new THREE.Color(defaultAmb.leftHex),
    emissiveIntensity: isModernM || isFuture || isNeueKlasse ? 2.4 : 0.9,
    roughness: 0.2,
  });

  const ambientRightMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(defaultAmb.rightHex),
    emissive: new THREE.Color(defaultAmb.rightHex),
    emissiveIntensity: isModernM || isFuture || isNeueKlasse ? 2.4 : 0.9,
    roughness: 0.2,
  });

  const floorY = d.groundClearance + 0.08;
  const cabW = d.cabinWidth * 0.92;
  const cabFrontZ = d.hoodEndZ - 0.12;
  const cabRearZ = d.roofEndZ + 0.12;
  const cabLen = Math.max(1.2, cabFrontZ - cabRearZ);
  const cabCenterZ = (cabFrontZ + cabRearZ) * 0.5;

  // 1. Cabin Floor & Center Transmission Tunnel
  const floorGeo = new THREE.BoxGeometry(cabW, 0.04, cabLen);
  const floorMesh = new THREE.Mesh(floorGeo, darkCarpetMat);
  floorMesh.position.set(0, floorY, cabCenterZ);
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Subtle Cabin Dome Fill Light for rich interior leather/carbon dimensionality
  const cabinLight = new THREE.PointLight(0xeef6ff, 1.35, 3.6, 1.5);
  cabinLight.position.set(0, d.height - 0.14, cabCenterZ + 0.1);
  group.add(cabinLight);

  const footwellGlow = new THREE.PointLight(
    new THREE.Color(defaultAmb.leftHex),
    isModernM || isFuture || isNeueKlasse ? 0.65 : 0.25,
    2.2,
    1.8
  );
  footwellGlow.position.set(0, floorY + 0.35, cabFrontZ - 0.28);
  group.add(footwellGlow);

  const tunnelGeo = new THREE.BoxGeometry(0.24, 0.22, cabLen * 0.92);
  const tunnelMesh = new THREE.Mesh(tunnelGeo, darkCarpetMat);
  tunnelMesh.position.set(0, floorY + 0.11, cabCenterZ);
  group.add(tunnelMesh);

  // 2. Dashboard Bulkhead & Upper Cowl
  const dashZ = cabFrontZ - 0.18;
  const dashY = floorY + 0.52;
  const dashBody = new THREE.Mesh(
    new THREE.BoxGeometry(cabW * 0.98, 0.28, 0.38),
    secondaryLeatherMat
  );
  dashBody.position.set(0, dashY, dashZ);
  group.add(dashBody);

  // Sculpted upper dash overhang
  const dashTop = new THREE.Mesh(
    new THREE.BoxGeometry(cabW * 0.98, 0.07, 0.44),
    secondaryLeatherMat
  );
  dashTop.position.set(0, dashY + 0.15, dashZ + 0.03);
  group.add(dashTop);

  // Decorative Carbon / Wood / Painted Fascia Strip across Dash
  const inlayStrip = new THREE.Mesh(
    new THREE.BoxGeometry(cabW * 0.94, 0.075, 0.04),
    trimInlayMat
  );
  inlayStrip.position.set(0, dashY + 0.02, dashZ - 0.19);
  group.add(inlayStrip);

  // BMW Interaction Bar / Ambient Lighting Strips
  if (!isVintage || era === 'retro507') {
    const barGeo = new THREE.BoxGeometry(cabW * 0.45, 0.02, 0.025);
    const barLeft = new THREE.Mesh(barGeo, ambientLeftMat);
    barLeft.position.set(cabW * 0.235, dashY + 0.075, dashZ - 0.2);
    group.add(barLeft);

    const barRight = new THREE.Mesh(barGeo, ambientRightMat);
    barRight.position.set(-cabW * 0.235, dashY + 0.075, dashZ - 0.2);
    group.add(barRight);

    // Lower console ambient highlight (red/blue accent like G90 M5)
    if (isModernM || isFuture || isNeueKlasse) {
      const midBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.016, 0.025),
        ambientRightMat
      );
      midBar.position.set(-0.04, dashY - 0.025, dashZ - 0.2);
      group.add(midBar);
    }
  }

  // 3. Instrument Cluster / Curved Display / Panoramic Vision
  const screenObj = textures.createDashboardScreen(era);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenObj.texture,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: screenObj.texture,
    emissiveIntensity: isModernM || isFuture || isNeueKlasse ? 1.15 : 0.72,
    roughness: 0.14,
    metalness: 0.1,
  });

  if (isModernM) {
    // BMW Curved Display (floating dual panoramic screen angled slightly toward driver)
    const screenHousing = new THREE.Group();
    screenHousing.position.set(0.08, dashY + 0.26, dashZ - 0.13);

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.19, 0.022),
      new THREE.MeshStandardMaterial({ color: 0x0b0e14, metalness: 0.6, roughness: 0.3 })
    );
    screenHousing.add(backing);

    const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.81, 0.165), screenMat);
    screenPlane.position.z = -0.013;
    screenPlane.rotation.y = Math.PI;
    screenHousing.add(screenPlane);

    screenHousing.rotation.y = -0.08;
    group.add(screenHousing);
  } else if (isNeueKlasse) {
    // Panoramic Vision full-width strip at base of windshield + parallelogram center display
    const panoStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(cabW * 0.88, 0.08),
      screenMat
    );
    panoStrip.position.set(0, dashY + 0.23, dashZ + 0.14);
    panoStrip.rotation.y = Math.PI;
    panoStrip.rotation.x = 0.25;
    group.add(panoStrip);

    const centerScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.2, 0.018),
      screenMat
    );
    centerScreen.position.set(0, dashY + 0.17, dashZ - 0.17);
    centerScreen.rotation.y = Math.PI;
    group.add(centerScreen);
  } else {
    // Classic / E30 / E39 / i8 Driver Instrument Binnacle + Center Screen
    const clusterPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.15),
      screenMat
    );
    clusterPanel.position.set(0.18, dashY + 0.11, dashZ - 0.195);
    clusterPanel.rotation.y = Math.PI;
    group.add(clusterPanel);

    const binnacleHood = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.04, 0.12),
      secondaryLeatherMat
    );
    binnacleHood.position.set(0.33, dashY + 0.2, dashZ - 0.14);
    group.add(binnacleHood);
  }

  // 4. Center Console, Shifter & iDrive Controller
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0, floorY + 0.25, dashZ - 0.48);

  const consoleBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.18, 0.88),
    secondaryLeatherMat
  );
  consoleGroup.add(consoleBody);

  const consoleTopTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.02, 0.56),
    trimInlayMat
  );
  consoleTopTrim.position.set(0, 0.095, 0.1);
  consoleGroup.add(consoleTopTrim);

  // Shifter or Modern M Toggle + iDrive Rotary Controller
  if (isVintage || era === 'classicSport' || era === 'e30M3' || era === 'execE39') {
    const boot = new THREE.Mesh(
      new THREE.ConeGeometry(0.05, 0.11, 16),
      secondaryLeatherMat
    );
    boot.position.set(0.02, 0.14, 0.18);
    consoleGroup.add(boot);

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.18, 10),
      chromeMat
    );
    shaft.position.set(0.02, 0.22, 0.18);
    consoleGroup.add(shaft);

    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 16, 12),
      isVintage ? trimInlayMat : secondaryLeatherMat
    );
    knob.position.set(0.02, 0.31, 0.18);
    consoleGroup.add(knob);
  } else {
    // Modern iDrive Dial & Gear Selector
    const idriveDial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.04, 0.024, 24),
      chromeMat
    );
    idriveDial.position.set(-0.02, 0.11, 0.06);
    consoleGroup.add(idriveDial);

    const selector = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.04, 0.065),
      isModernM ? ambientRightMat : chromeMat
    );
    selector.position.set(0.04, 0.115, 0.18);
    consoleGroup.add(selector);
  }

  // Padded Center Armrest
  const armrest = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.07, 0.34),
    secondaryLeatherMat
  );
  armrest.position.set(0, 0.125, -0.26);
  consoleGroup.add(armrest);

  group.add(consoleGroup);

  // 5. Steering Wheel & Column (Driver side = +X)
  const driverX = Math.min(0.38, cabW * 0.25);
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(driverX, dashY + 0.08, dashZ - 0.31);
  wheelGroup.rotation.x = isVintage ? -0.45 : -0.26;

  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.048, 0.26, 16),
    secondaryLeatherMat
  );
  column.rotation.x = Math.PI / 2;
  column.position.z = 0.13;
  wheelGroup.add(column);

  const rimRadius = isVintage ? 0.195 : 0.165;
  const rimTube = isVintage ? 0.013 : 0.019;
  const rimMat =
    era === 'vintage'
      ? new THREE.MeshStandardMaterial({ color: 0x6b3e1e, roughness: 0.32 })
      : era === 'retro507' || era === 'prewar'
        ? new THREE.MeshStandardMaterial({ color: 0xede7d9, roughness: 0.25 })
        : new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.45 });

  // Rim (flat-bottom look for modern M via subtle squash)
  const wheelRim = new THREE.Mesh(
    new THREE.TorusGeometry(rimRadius, rimTube, 14, 42),
    rimMat
  );
  if (isModernM || isNeueKlasse) {
    wheelRim.scale.set(1.04, 0.92, 1);
  }
  wheelGroup.add(wheelRim);

  // Red 12 o'clock centering stripe on Modern M5 Steering Wheel!
  if (isModernM) {
    const topMarker = new THREE.Mesh(
      new THREE.TorusGeometry(rimRadius, rimTube + 0.002, 10, 12, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xe21a22, roughness: 0.35 })
    );
    topMarker.rotation.z = Math.PI / 2 - 0.08;
    topMarker.scale.set(1.04, 0.92, 1);
    wheelGroup.add(topMarker);
  }

  // Center Hub + BMW Roundel
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.062, 0.045, 24),
    isVintage ? chromeMat : secondaryLeatherMat
  );
  hub.rotation.x = Math.PI / 2;
  wheelGroup.add(hub);

  const wheelEmblem = new THREE.Mesh(
    new THREE.CircleGeometry(0.024, 24),
    new THREE.MeshBasicMaterial({ map: textures.roundel })
  );
  wheelEmblem.position.z = -0.025;
  wheelEmblem.rotation.y = Math.PI;
  wheelGroup.add(wheelEmblem);

  // Spokes + Red M1/M2 buttons & Shift Paddles
  const spokeAngles = isVintage ? [0, Math.PI / 2, Math.PI, -Math.PI / 2] : [0, Math.PI, -Math.PI / 2];
  spokeAngles.forEach((ang) => {
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(rimRadius * 0.9, 0.024, 0.018),
      isVintage ? chromeMat : brushedAlumMat
    );
    spoke.position.set(Math.cos(ang) * rimRadius * 0.45, Math.sin(ang) * rimRadius * 0.45, 0.004);
    spoke.rotation.z = ang;
    wheelGroup.add(spoke);
  });

  if (isModernM) {
    const mButtonMat = new THREE.MeshStandardMaterial({
      color: 0xe21a22,
      emissive: 0x450508,
      roughness: 0.3,
    });
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.018), mButtonMat);
    m1.position.set(0.085, 0.036, -0.015);
    wheelGroup.add(m1);

    const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.018), mButtonMat);
    m2.position.set(-0.085, 0.036, -0.015);
    wheelGroup.add(m2);

    // Carbon/Red shift paddles behind wheel
    const paddleL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.01), carbonBackMat);
    paddleL.position.set(0.11, 0.02, 0.035);
    wheelGroup.add(paddleL);
    const paddleR = paddleL.clone();
    paddleR.position.x = -0.11;
    wheelGroup.add(paddleR);
  }

  group.add(wheelGroup);

  // 6. Brushed Aluminum Pedals (Driver Footwell)
  const pedalBaseZ = cabFrontZ - 0.05;
  const accel = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.015), brushedAlumMat);
  accel.position.set(driverX - 0.09, floorY + 0.12, pedalBaseZ);
  accel.rotation.x = -0.35;
  group.add(accel);

  const brake = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.015), brushedAlumMat);
  brake.position.set(driverX + 0.04, floorY + 0.14, pedalBaseZ);
  brake.rotation.x = -0.35;
  group.add(brake);

  // 7. Sculpted Front Seats (Bucket Seats with Carbon Fiber Backs for Modern M!)
  const createFrontSeat = (xPos: number) => {
    const seat = new THREE.Group();
    seat.position.set(xPos, floorY + 0.08, dashZ - 0.68);

    // Seat Base Cushion
    const baseCenter = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.1, 0.44),
      primaryLeatherMat
    );
    baseCenter.position.set(0, 0.06, 0.04);
    seat.add(baseCenter);

    // Left/Right Thigh Bolsters
    [-0.18, 0.18].forEach((bx) => {
      const bolster = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.15, 0.46),
        isModernM ? primaryLeatherMat : secondaryLeatherMat
      );
      bolster.position.set(bx, 0.09, 0.04);
      bolster.rotation.z = bx > 0 ? -0.18 : 0.18;
      seat.add(bolster);
    });

    // Backrest Assembly (tilted back slightly toward -Z)
    const backGroup = new THREE.Group();
    backGroup.position.set(0, 0.1, -0.16);
    backGroup.rotation.x = -0.18;

    const backMain = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.56, 0.09),
      primaryLeatherMat
    );
    backMain.position.set(0, 0.28, 0);
    backGroup.add(backMain);

    // Side Torso Bolsters
    [-0.18, 0.18].forEach((bx) => {
      const torsoBolster = new THREE.Mesh(
        new THREE.BoxGeometry(0.085, 0.52, 0.13),
        isModernM ? secondaryLeatherMat : primaryLeatherMat
      );
      torsoBolster.position.set(bx, 0.28, 0.025);
      torsoBolster.rotation.y = bx > 0 ? -0.22 : 0.22;
      backGroup.add(torsoBolster);
    });

    // Carbon Fiber Seatback Shell (prominent in user's 3rd image!)
    if (isModernM || isFuture) {
      const carbonShell = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.58, 0.045),
        carbonBackMat
      );
      carbonShell.position.set(0, 0.3, -0.055);
      backGroup.add(carbonShell);

      // Glossy M center spine cut-out on back
      const spine = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.34, 0.025),
        new THREE.MeshStandardMaterial({ color: 0x0b0d11, metalness: 0.7, roughness: 0.2 })
      );
      spine.position.set(0, 0.34, -0.072);
      backGroup.add(spine);
    }

    // Headrest
    if (!isVintage || era === 'retro507') {
      const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.2, 0.1),
        secondaryLeatherMat
      );
      head.position.set(0, 0.65, 0.01);
      backGroup.add(head);

      const headAccent = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.02),
        primaryLeatherMat
      );
      headAccent.position.set(0, 0.65, 0.056);
      backGroup.add(headAccent);
    }

    seat.add(backGroup);
    return seat;
  };

  group.add(createFrontSeat(driverX));
  group.add(createFrontSeat(-driverX));

  // 8. Rear Cabin Bench (unless 2-seat roadster 328 / 507)
  if (!spec.features.openTop) {
    const rearSeatZ = cabRearZ + 0.32;
    const rearGroup = new THREE.Group();
    rearGroup.position.set(0, floorY + 0.08, rearSeatZ);

    // Lower bench
    const rearBench = new THREE.Mesh(
      new THREE.BoxGeometry(cabW * 0.88, 0.14, 0.44),
      primaryLeatherMat
    );
    rearBench.position.set(0, 0.07, 0.08);
    rearGroup.add(rearBench);

    // Black center strip (matching user's 3rd photo!)
    const centerStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.145, 0.445),
      secondaryLeatherMat
    );
    centerStrip.position.set(0, 0.072, 0.08);
    rearGroup.add(centerStrip);

    // Rear backrest
    const rearBack = new THREE.Mesh(
      new THREE.BoxGeometry(cabW * 0.88, 0.56, 0.12),
      primaryLeatherMat
    );
    rearBack.position.set(0, 0.35, -0.14);
    rearBack.rotation.x = -0.18;
    rearGroup.add(rearBack);

    const rearBackCenter = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.565, 0.125),
      secondaryLeatherMat
    );
    rearBackCenter.position.set(0, 0.35, -0.14);
    rearBackCenter.rotation.x = -0.18;
    rearGroup.add(rearBackCenter);

    // Outer & center headrests
    [-driverX, 0, driverX].forEach((hx, idx) => {
      const hr = new THREE.Mesh(
        new THREE.BoxGeometry(idx === 1 ? 0.18 : 0.22, idx === 1 ? 0.12 : 0.18, 0.09),
        idx === 1 ? secondaryLeatherMat : primaryLeatherMat
      );
      hr.position.set(hx, 0.65, -0.2);
      rearGroup.add(hr);
    });

    group.add(rearGroup);
  }

  // 9. Inner Door Cards + Ambient Strips + Rearview Mirror
  [-1, 1].forEach((side) => {
    const doorX = side * (cabW * 0.5 - 0.03);
    const doorCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.44, cabLen * 0.86),
      secondaryLeatherMat
    );
    doorCard.position.set(doorX, floorY + 0.4, cabCenterZ);
    group.add(doorCard);

    const doorInsert = new THREE.Mesh(
      new THREE.BoxGeometry(0.056, 0.18, cabLen * 0.55),
      primaryLeatherMat
    );
    doorInsert.position.set(doorX, floorY + 0.36, cabCenterZ + 0.06);
    group.add(doorInsert);

    if (isModernM || isFuture || isNeueKlasse) {
      const doorAmb = new THREE.Mesh(
        new THREE.BoxGeometry(0.058, 0.016, cabLen * 0.62),
        side > 0 ? ambientLeftMat : ambientRightMat
      );
      doorAmb.position.set(doorX, floorY + 0.53, cabCenterZ + 0.04);
      group.add(doorAmb);
    }
  });

  // Rearview Mirror
  if (!isVintage || era === 'retro507') {
    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.055, 0.035),
      new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.2, metalness: 0.7 })
    );
    mirror.position.set(0, d.height - 0.18, d.windshieldTopZ - 0.04);
    group.add(mirror);
  }

  return {
    group,
    applyUpholstery: (opt: UpholsteryOption) => {
      primaryLeatherMat.color.set(opt.primaryHex);
      secondaryLeatherMat.color.set(opt.secondaryHex);
      if (!isModernM && !isFuture) {
        trimInlayMat.color.set(opt.trimHex);
      }
    },
    applyAmbient: (opt: AmbientOption) => {
      ambientLeftMat.color.set(opt.leftHex);
      ambientLeftMat.emissive.set(opt.leftHex);
      ambientRightMat.color.set(opt.rightHex);
      ambientRightMat.emissive.set(opt.rightHex);
      footwellGlow.color.set(opt.leftHex);
    },
    updateScreen: (time: number) => {
      if (screenObj.update) {
        screenObj.update(time);
      }
    },
    setLightsEnabled: (enabled: boolean) => {
      const mult = enabled ? 1 : 0.15;
      ambientLeftMat.emissiveIntensity = (isModernM || isFuture || isNeueKlasse ? 2.4 : 0.9) * mult;
      ambientRightMat.emissiveIntensity = (isModernM || isFuture || isNeueKlasse ? 2.4 : 0.9) * mult;
      screenMat.emissiveIntensity = (isModernM || isFuture || isNeueKlasse ? 1.15 : 0.72) * mult;
      footwellGlow.intensity = (isModernM || isFuture || isNeueKlasse ? 0.65 : 0.25) * mult;
    },
  };
}
