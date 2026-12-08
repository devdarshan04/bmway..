import * as THREE from 'three';
import type { BmwModelSpec, PaintOption } from '../data/bmwModels';
import { buildCarInterior, type InteriorHandle } from './interiorBuilder';
import type { ProceduralTextureSet } from './textures';

export interface BuiltBmwCar {
  spec: BmwModelSpec;
  root: THREE.Group;
  turntableGroup: THREE.Group;
  hitbox: THREE.Mesh;
  interior: InteriorHandle;
  wheels: THREE.Group[];
  setPaint: (paint: PaintOption) => void;
  setLightsEnabled: (enabled: boolean) => void;
  setDoorsOpen: (openProgress: number) => void;
  update: (time: number, wheelSpinDelta: number) => void;
}

export function buildBmwCar(
  spec: BmwModelSpec,
  textures: ProceduralTextureSet
): BuiltBmwCar {
  const root = new THREE.Group();
  root.name = `bmw-${spec.id}`;

  const turntableGroup = new THREE.Group();
  root.add(turntableGroup);

  const d = spec.dimensions;
  const halfL = d.length * 0.5;
  const halfW = d.width * 0.5;
  const frontAxleZ = d.wheelbase * 0.52;
  const rearAxleZ = -d.wheelbase * 0.48;

  // Materials
  const defaultPaint = spec.paints[0];
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(defaultPaint.hex),
    metalness: defaultPaint.metalness,
    roughness: defaultPaint.roughness,
    clearcoat: defaultPaint.clearcoat,
    clearcoatRoughness: defaultPaint.roughness * 0.5,
    envMapIntensity: 1.45,
  });

  const glossBlackMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f1217,
    metalness: 0.45,
    roughness: 0.16,
    clearcoat: 0.9,
  });

  const matteTrimMat = new THREE.MeshStandardMaterial({
    color: 0x171a20,
    metalness: 0.2,
    roughness: 0.72,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6ecf2,
    metalness: 0.96,
    roughness: 0.1,
    envMapIntensity: 1.6,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9db4c8,
    metalness: 0.05,
    roughness: 0.05,
    transmission: 0.0,
    transparent: true,
    opacity: 0.32,
    clearcoat: 1.0,
    envMapIntensity: 1.8,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const panoramicGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b2b3d,
    metalness: 0.1,
    roughness: 0.06,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(spec.year >= 2014 ? '#dbeafe' : '#fff3d6'),
    emissiveIntensity: 2.8,
    roughness: 0.1,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xcc1118,
    emissive: new THREE.Color('#ff1b24'),
    emissiveIntensity: 2.2,
    roughness: 0.18,
  });

  const grilleGlowMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    emissive: new THREE.Color(spec.year >= 2026 ? '#38bdf8' : '#e0f2fe'),
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });

  // Contact shadow under car
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(d.width * 1.48, d.length * 1.18),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.88,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.008;
  turntableGroup.add(shadowPlane);

  // Build Lower Sculpted Chassis (Hood, Bumpers, Rear Deck, Sills)
  const beltY = d.groundClearance + (spec.year < 1940 ? 0.56 : 0.68);
  const hoodY = beltY - (spec.year >= 2014 ? 0.05 : 0.03);
  const noseY = d.groundClearance + (spec.year < 1940 ? 0.44 : 0.24);
  const archR = d.wheelRadius * 1.16;

  // Center longitudinal body extruded across X
  const bodyShape = new THREE.Shape();
  // Start at front bottom splitter (+Z is mapped to shape X, +Y is shape Y, then rotated -90° Y)
  const fZ = halfL;
  const rZ = -halfL;

  bodyShape.moveTo(rZ + 0.08, d.groundClearance + 0.04);
  bodyShape.lineTo(rearAxleZ - archR * 0.92, d.groundClearance + 0.02);
  bodyShape.absarc(rearAxleZ, d.wheelRadius, archR, Math.PI, 0, true);
  bodyShape.lineTo(frontAxleZ - archR * 0.92, d.groundClearance + 0.02);
  bodyShape.absarc(frontAxleZ, d.wheelRadius, archR, Math.PI, 0, true);
  bodyShape.lineTo(fZ - 0.1, d.groundClearance + 0.02);
  bodyShape.quadraticCurveTo(fZ + 0.02, d.groundClearance + 0.08, fZ, noseY);
  bodyShape.quadraticCurveTo(fZ - 0.04, hoodY - 0.02, d.hoodEndZ, beltY);
  // Drop along cabin beltline so interior remains open & visible with zero floor overlap
  bodyShape.lineTo(d.hoodEndZ - 0.06, d.groundClearance + 0.01);
  bodyShape.lineTo(d.roofEndZ + 0.08, d.groundClearance + 0.01);
  bodyShape.lineTo(d.roofEndZ, beltY + 0.02);
  // Rear decklid
  const deckY = spec.year < 1960 ? beltY - 0.12 : beltY + 0.04;
  bodyShape.quadraticCurveTo(rZ + 0.12, deckY, rZ + 0.02, deckY - 0.12);
  bodyShape.quadraticCurveTo(rZ - 0.02, d.groundClearance + 0.22, rZ + 0.08, d.groundClearance + 0.04);

  const innerW = d.width - 0.26;
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: innerW,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 16,
  });
  bodyGeo.translate(0, 0, -innerW * 0.5);
  // Rotate so shape +X -> +Z (front of car) and extrude Z -> -X/X
  bodyGeo.rotateY(-Math.PI / 2);
  bodyGeo.computeVertexNormals();

  const mainBody = new THREE.Mesh(bodyGeo, paintMat);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  turntableGroup.add(mainBody);

  // Sculpted Hood Power Dome & Side Shoulder Lines
  const hoodLen = fZ - d.hoodEndZ - 0.14;
  if (hoodLen > 0.3) {
    const powerDome = new THREE.Mesh(
      new THREE.BoxGeometry(d.width * 0.44, 0.045, hoodLen),
      paintMat
    );
    powerDome.position.set(0, hoodY + 0.015, d.hoodEndZ + hoodLen * 0.5 + 0.05);
    powerDome.rotation.x = spec.year >= 1990 ? 0.06 : 0.03;
    powerDome.castShadow = true;
    turntableGroup.add(powerDome);
  }

  // Wheel Arch Flares (Sculpted Blisters for 2002, E30 M3, M5 G90, 328)
  const flareExtra =
    spec.bodyStyle === 'boxFlareM3' || spec.bodyStyle === 'touring2002' || spec.bodyStyle === 'modernM5G90'
      ? 0.075
      : 0.035;

  [frontAxleZ, rearAxleZ].forEach((az) => {
    [-1, 1].forEach((side) => {
      const archGeo = new THREE.TorusGeometry(archR * 0.96, flareExtra, 12, 24, Math.PI * 1.05);
      const archMesh = new THREE.Mesh(archGeo, paintMat);
      archMesh.rotation.y = Math.PI / 2;
      archMesh.rotation.z = -0.025;
      archMesh.position.set(side * (halfW - 0.04), d.wheelRadius + 0.01, az);
      archMesh.castShadow = true;
      turntableGroup.add(archMesh);
    });
  });

  // Front & Rear Aero Bumpers / Splitters / Diffusers
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(d.width * 0.96, 0.14, 0.18),
    spec.year >= 1986 ? glossBlackMat : chromeMat
  );
  frontBumper.position.set(0, d.groundClearance + 0.08, fZ + 0.03);
  frontBumper.castShadow = true;
  turntableGroup.add(frontBumper);

  const rearDiffuser = new THREE.Mesh(
    new THREE.BoxGeometry(d.width * 0.92, 0.14, 0.16),
    spec.year >= 1986 ? glossBlackMat : chromeMat
  );
  rearDiffuser.position.set(0, d.groundClearance + 0.09, rZ - 0.02);
  rearDiffuser.castShadow = true;
  turntableGroup.add(rearDiffuser);

  // Rocker Side Skirts
  [-1, 1].forEach((side) => {
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.085, d.wheelbase - archR * 1.85),
      spec.year >= 1986 ? glossBlackMat : paintMat
    );
    skirt.position.set(side * (halfW - 0.03), d.groundClearance + 0.04, (frontAxleZ + rearAxleZ) * 0.5);
    turntableGroup.add(skirt);
  });

  // 2. Pivotable Doors (Left Driver & Right Passenger)
  const doorFrontZ = d.hoodEndZ - 0.05;
  const doorRearZ = d.roofEndZ + 0.25;
  const doorLen = Math.max(0.75, (doorFrontZ - doorRearZ) * (spec.year >= 2000 && !spec.features.openTop ? 0.55 : 0.85));
  const doorH = beltY - (d.groundClearance + 0.11);

  const createDoorPivot = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * (halfW - 0.03), d.groundClearance + 0.11 + doorH * 0.5, doorFrontZ);

    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, doorH, doorLen),
      paintMat
    );
    doorPanel.position.set(0, 0, -doorLen * 0.5);
    doorPanel.castShadow = true;
    doorPanel.receiveShadow = true;
    pivot.add(doorPanel);

    // Flush or classic door handle
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.026, 0.13),
      spec.year >= 2014 ? glossBlackMat : chromeMat
    );
    handle.position.set(side * 0.04, doorH * 0.26, -doorLen * 0.78);
    pivot.add(handle);

    // Side Mirror on front corner of door (post-1956)
    if (spec.year >= 1956) {
      const stalk = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.028, 0.045),
        spec.year >= 2001 ? glossBlackMat : chromeMat
      );
      stalk.position.set(side * 0.07, doorH * 0.48, -0.1);
      pivot.add(stalk);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.085, 0.09),
        spec.year >= 2014 ? glossBlackMat : paintMat
      );
      cap.position.set(side * 0.13, doorH * 0.51, -0.11);
      cap.castShadow = true;
      pivot.add(cap);
    }

    // Rear quarter panel fill if 4-door sedan
    const remLen = doorFrontZ - doorRearZ - doorLen;
    if (remLen > 0.15) {
      const rearDoorPanel = new THREE.Mesh(
        new THREE.BoxGeometry(0.075, doorH, remLen),
        paintMat
      );
      rearDoorPanel.position.set(
        side * (halfW - 0.03),
        d.groundClearance + 0.11 + doorH * 0.5,
        doorFrontZ - doorLen - remLen * 0.5
      );
      rearDoorPanel.castShadow = true;
      turntableGroup.add(rearDoorPanel);
    }

    turntableGroup.add(pivot);
    return pivot;
  };

  const leftDoorPivot = createDoorPivot(1);
  const rightDoorPivot = createDoorPivot(-1);

  // 3. Greenhouse: Windshield, Pillars, Roof, Panoramic Glass & Hofmeister Kink
  const roofW = d.cabinWidth * 0.86;
  const roofY = d.height;
  const wsBottomZ = d.hoodEndZ - 0.02;
  const wsTopZ = d.windshieldTopZ;
  const wsLen = Math.hypot(wsBottomZ - wsTopZ, roofY - beltY);
  const wsAngle = Math.atan2(wsBottomZ - wsTopZ, roofY - beltY);

  // Windshield Frame + Clear Glass
  const windshield = new THREE.Mesh(
    new THREE.PlaneGeometry(d.cabinWidth * 0.88, wsLen * 0.96),
    glassMat
  );
  windshield.position.set(0, (beltY + roofY) * 0.5, (wsBottomZ + wsTopZ) * 0.5);
  windshield.rotation.x = -wsAngle;
  turntableGroup.add(windshield);

  // A-Pillars
  [-1, 1].forEach((side) => {
    const aPillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, wsLen, 0.06),
      spec.year < 1960 ? chromeMat : glossBlackMat
    );
    aPillar.position.set(
      side * (d.cabinWidth * 0.45),
      (beltY + roofY) * 0.5,
      (wsBottomZ + wsTopZ) * 0.5
    );
    aPillar.rotation.x = -wsAngle;
    aPillar.rotation.z = side * 0.12;
    turntableGroup.add(aPillar);
  });

  if (!spec.features.openTop) {
    // Roof panel (or Panoramic Glass Roof!)
    const roofLen = wsTopZ - (d.roofEndZ + 0.35);
    const roofCenterZ = (wsTopZ + (d.roofEndZ + 0.35)) * 0.5;

    if (spec.features.panoramicRoof) {
      // Dark perimeter frame + translucent sky-view glass
      const panoGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(roofW * 0.82, roofLen * 0.84),
        panoramicGlassMat
      );
      panoGlass.rotation.x = -Math.PI / 2;
      panoGlass.position.set(0, roofY, roofCenterZ);
      turntableGroup.add(panoGlass);

      // Left/Right roof rails
      [-1, 1].forEach((side) => {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.035, roofLen),
          glossBlackMat
        );
        rail.position.set(side * (roofW * 0.46), roofY, roofCenterZ);
        rail.castShadow = true;
        turntableGroup.add(rail);
      });
      const frontHeader = new THREE.Mesh(
        new THREE.BoxGeometry(roofW, 0.035, 0.12),
        glossBlackMat
      );
      frontHeader.position.set(0, roofY, wsTopZ - 0.05);
      turntableGroup.add(frontHeader);

      const rearHeader = frontHeader.clone();
      rearHeader.position.z = d.roofEndZ + 0.4;
      turntableGroup.add(rearHeader);
    } else {
      const roofMesh = new THREE.Mesh(
        new THREE.BoxGeometry(roofW, 0.04, roofLen),
        spec.bodyStyle === 'vintageRoadster' ? matteTrimMat : paintMat
      );
      roofMesh.position.set(0, roofY, roofCenterZ);
      roofMesh.castShadow = true;
      turntableGroup.add(roofMesh);
    }

    // Rear Window + C-Pillars (Hofmeister Kink silhouette)
    const rwTopZ = d.roofEndZ + 0.35;
    const rwBotZ = d.roofEndZ;
    const rwLen = Math.hypot(rwTopZ - rwBotZ, roofY - beltY);
    const rwAngle = Math.atan2(rwTopZ - rwBotZ, roofY - beltY);

    const rearGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(roofW * 0.88, rwLen * 0.94),
      glassMat
    );
    rearGlass.position.set(0, (beltY + roofY) * 0.5, (rwTopZ + rwBotZ) * 0.5);
    rearGlass.rotation.x = rwAngle;
    turntableGroup.add(rearGlass);

    [-1, 1].forEach((side) => {
      const cPillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, rwLen, 0.14),
        paintMat
      );
      cPillar.position.set(side * (roofW * 0.48), (beltY + roofY) * 0.5, (rwTopZ + rwBotZ) * 0.5);
      cPillar.rotation.x = rwAngle;
      cPillar.rotation.z = -side * 0.12;
      cPillar.castShadow = true;
      turntableGroup.add(cPillar);

      // Side window glass
      const sideGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(wsTopZ - rwBotZ, (roofY - beltY) * 0.85),
        glassMat
      );
      sideGlass.position.set(side * (d.cabinWidth * 0.47), (beltY + roofY) * 0.48, (wsTopZ + rwBotZ) * 0.5);
      sideGlass.rotation.y = side * Math.PI / 2;
      turntableGroup.add(sideGlass);
    });
  }

  // 4. Signature BMW Kidney Grilles & Headlights
  const grilleGroup = new THREE.Group();
  grilleGroup.position.set(0, noseY + 0.04, fZ + 0.06);

  const isTallKidney = spec.year < 1945;
  const isWide507 = spec.year === 1956;
  const isNeue = spec.bodyStyle === 'neueKlasse';
  const kW = isTallKidney ? 0.14 : isWide507 ? 0.42 : isNeue ? 0.58 : 0.31;
  const kH = isTallKidney ? 0.42 : isWide507 ? 0.16 : isNeue ? 0.18 : 0.24;
  const kGap = isTallKidney ? 0.09 : isNeue ? 0.28 : 0.18;

  [-1, 1].forEach((side) => {
    const kFrame = new THREE.Mesh(
      new THREE.BoxGeometry(kW, kH, 0.04),
      spec.features.illuminatedGrille ? grilleGlowMat : spec.year >= 2014 ? glossBlackMat : chromeMat
    );
    kFrame.position.set(side * kGap, 0, 0);
    grilleGroup.add(kFrame);

    const kCore = new THREE.Mesh(
      new THREE.BoxGeometry(kW * 0.84, kH * 0.8, 0.045),
      glossBlackMat
    );
    kCore.position.set(side * kGap, 0, 0.004);
    grilleGroup.add(kCore);
  });
  turntableGroup.add(grilleGroup);

  // Headlights (Left & Right)
  const hlX = halfW * 0.72;
  const hlY = spec.year < 1950 ? noseY + 0.12 : noseY + 0.06;
  const hlZ = fZ + 0.03;

  [-1, 1].forEach((side) => {
    if (spec.year < 2005) {
      // Classic round / quad round lamps
      const count = spec.year >= 1973 && spec.year <= 2003 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const offset = count === 2 ? (i === 0 ? 0.065 : -0.065) : 0;
        const lampHousing = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065, 0.075, 0.08, 20),
          chromeMat
        );
        lampHousing.rotation.x = Math.PI / 2;
        lampHousing.position.set(side * (hlX + offset), hlY, hlZ);
        turntableGroup.add(lampHousing);

        const lens = new THREE.Mesh(
          new THREE.CircleGeometry(0.056, 20),
          headlightMat
        );
        lens.position.set(side * (hlX + offset), hlY, hlZ + 0.042);
        turntableGroup.add(lens);
      }
    } else {
      // Modern M5 G90 / i8 / Neue Klasse sculpted LED blades
      const housing = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.11, 0.09),
        glossBlackMat
      );
      housing.position.set(side * hlX, hlY, hlZ - 0.02);
      housing.rotation.y = -side * 0.18;
      turntableGroup.add(housing);

      // Twin angular DRL signature
      [-0.06, 0.06].forEach((dx) => {
        const drl = new THREE.Mesh(
          new THREE.BoxGeometry(0.028, 0.075, 0.03),
          headlightMat
        );
        drl.position.set(side * hlX + dx, hlY, hlZ + 0.02);
        drl.rotation.z = side * 0.22;
        turntableGroup.add(drl);
      });
    }
  });

  // Taillights
  [-1, 1].forEach((side) => {
    const tail = new THREE.Mesh(
      new THREE.BoxGeometry(spec.year >= 2014 ? 0.44 : 0.24, spec.year >= 2014 ? 0.075 : 0.11, 0.045),
      taillightMat
    );
    tail.position.set(side * (halfW * 0.68), deckY - 0.16, rZ - 0.01);
    turntableGroup.add(tail);
  });

  // BMW Roundels (Front Hood & Rear Trunk)
  const frontEmblem = new THREE.Mesh(
    new THREE.CircleGeometry(0.042, 24),
    new THREE.MeshBasicMaterial({ map: textures.roundel })
  );
  frontEmblem.position.set(0, hoodY + 0.02, fZ - 0.14);
  frontEmblem.rotation.x = -Math.PI / 2 + 0.22;
  turntableGroup.add(frontEmblem);

  const rearEmblem = frontEmblem.clone();
  rearEmblem.position.set(0, deckY - 0.14, rZ - 0.025);
  rearEmblem.rotation.set(0, Math.PI, 0);
  turntableGroup.add(rearEmblem);

  // License Plates (Front & Rear)
  const plateTex = textures.createPlateTexture(spec.features.plateText);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.35 });
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.015), plateMat);
  frontPlate.position.set(0, d.groundClearance + 0.17, fZ + 0.075);
  turntableGroup.add(frontPlate);

  const rearPlate = frontPlate.clone();
  rearPlate.position.set(0, d.groundClearance + 0.28, rZ - 0.03);
  rearPlate.rotation.y = Math.PI;
  turntableGroup.add(rearPlate);

  // Special Features: Charging Port Flap, Quad Exhausts, Rear Wing, M Stripes
  if (spec.features.chargingPort) {
    const portOutline = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.12, 0.18),
      glossBlackMat
    );
    portOutline.position.set(halfW - 0.02, hoodY - 0.12, frontAxleZ - 0.35);
    turntableGroup.add(portOutline);
  }

  if (spec.features.quadExhaust) {
    [-0.58, -0.45, 0.45, 0.58].forEach((ex) => {
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.12, 16),
        spec.year >= 2020 ? glossBlackMat : chromeMat
      );
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(ex, d.groundClearance + 0.07, rZ - 0.06);
      turntableGroup.add(pipe);
    });
  }

  if (spec.features.rearWing) {
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(d.width * 0.86, 0.035, 0.22),
      paintMat
    );
    wing.position.set(0, deckY + 0.16, rZ + 0.18);
    wing.castShadow = true;
    turntableGroup.add(wing);

    [-0.48, 0.48].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.14), paintMat);
      strut.position.set(sx, deckY + 0.08, rZ + 0.18);
      turntableGroup.add(strut);
    });
  }

  if (spec.features.mStripes) {
    const stripeColors = [0x009fe3, 0x1b3b8c, 0xe21a22];
    stripeColors.forEach((col, idx) => {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, 0.022, d.length * 0.72),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
      );
      [-1, 1].forEach((side) => {
        const s = stripe.clone();
        s.position.set(side * (halfW - 0.01), d.groundClearance + 0.16 + idx * 0.024, 0);
        turntableGroup.add(s);
      });
    });
  }

  // 5. Realistic Wheels, Tires, Vented Rotors & M Brake Calipers
  const wheels: THREE.Group[] = [];
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.85,
    bumpMap: textures.tireTread,
    bumpScale: 0.008,
  });

  const rimColor =
    spec.bodyStyle === 'modernM5G90'
      ? 0x121418
      : spec.year < 1960
        ? 0xdce2e8
        : 0xc2cbd4;
  const rimMat = new THREE.MeshStandardMaterial({
    color: rimColor,
    metalness: 0.88,
    roughness: spec.bodyStyle === 'modernM5G90' ? 0.22 : 0.26,
  });

  const caliperMat = new THREE.MeshStandardMaterial({
    color: spec.bodyStyle === 'modernM5G90' ? 0xd97706 : spec.year >= 2001 ? 0x1d4ed8 : 0x475569,
    metalness: 0.65,
    roughness: 0.28,
  });

  const createWheel = (x: number, z: number, sideSign: number) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(x, d.wheelRadius, z);

    // Rubber Tire
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(d.wheelRadius, d.wheelRadius, d.wheelWidth, 32),
      tireMat
    );
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wGroup.add(tire);

    // Whitewall ring for 1956 BMW 507
    if (spec.year === 1956) {
      const whitewall = new THREE.Mesh(
        new THREE.TorusGeometry(d.wheelRadius * 0.76, 0.032, 8, 32),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 })
      );
      whitewall.rotation.y = Math.PI / 2;
      whitewall.position.x = sideSign * (d.wheelWidth * 0.49);
      wGroup.add(whitewall);
    }

    // Alloy Rim Barrel
    const rimR = d.wheelRadius * 0.72;
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(rimR, rimR, d.wheelWidth * 0.94, 24),
      new THREE.MeshStandardMaterial({ color: 0x0b0d11, roughness: 0.5 })
    );
    barrel.rotation.z = Math.PI / 2;
    wGroup.add(barrel);

    // Brake Rotor
    const rotor = new THREE.Mesh(
      new THREE.CylinderGeometry(rimR * 0.78, rimR * 0.78, 0.025, 24),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.35 })
    );
    rotor.rotation.z = Math.PI / 2;
    rotor.position.x = sideSign * 0.015;
    wGroup.add(rotor);

    // Caliper (non-rotating stationary aesthetic mounted inside wheel)
    if (spec.year >= 1973) {
      const caliper = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, rimR * 0.55, rimR * 0.36),
        caliperMat
      );
      caliper.position.set(sideSign * 0.025, rimR * 0.35, -rimR * 0.38);
      wGroup.add(caliper);
    }

    // Spokes (multi-spoke M / wire / turbine)
    const spokeCount = spec.year < 1945 ? 16 : spec.year >= 2020 ? 10 : 8;
    const spokesSpinGroup = new THREE.Group();
    for (let i = 0; i < spokeCount; i++) {
      const ang = (i / spokeCount) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.018, rimR * 1.9, spec.year < 1945 ? 0.012 : 0.026),
        rimMat
      );
      spoke.rotation.x = ang;
      spoke.position.x = sideSign * (d.wheelWidth * 0.44);
      spokesSpinGroup.add(spoke);
    }

    // Center cap with BMW Roundel
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(rimR * 0.22, rimR * 0.22, 0.03, 18),
      rimMat
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.x = sideSign * (d.wheelWidth * 0.45);
    spokesSpinGroup.add(cap);

    const wEmblem = new THREE.Mesh(
      new THREE.CircleGeometry(rimR * 0.16, 18),
      new THREE.MeshBasicMaterial({ map: textures.roundel })
    );
    wEmblem.position.x = sideSign * (d.wheelWidth * 0.47);
    wEmblem.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
    spokesSpinGroup.add(wEmblem);

    wGroup.add(spokesSpinGroup);
    wheels.push(spokesSpinGroup);
    turntableGroup.add(wGroup);
  };

  const trackX = halfW - d.wheelWidth * 0.44;
  createWheel(trackX, frontAxleZ, 1);
  createWheel(-trackX, frontAxleZ, -1);
  createWheel(trackX, rearAxleZ, 1);
  createWheel(-trackX, rearAxleZ, -1);

  // 6. Detailed 3D Interior inside Cabin!
  const interior = buildCarInterior(spec, textures);
  turntableGroup.add(interior.group);

  // 7. Invisible Raycast Hitbox for crisp click detection
  const hitbox = new THREE.Mesh(
    new THREE.BoxGeometry(d.width + 0.25, d.height + 0.15, d.length + 0.25),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitbox.position.y = d.height * 0.5;
  hitbox.userData.carId = spec.id;
  turntableGroup.add(hitbox);

  let currentDoorOpen = 0;

  return {
    spec,
    root,
    turntableGroup,
    hitbox,
    interior,
    wheels,
    setPaint: (paint: PaintOption) => {
      paintMat.color.set(paint.hex);
      paintMat.metalness = paint.metalness;
      paintMat.roughness = paint.roughness;
      paintMat.clearcoat = paint.clearcoat;
      paintMat.clearcoatRoughness = paint.roughness * 0.5;
      paintMat.needsUpdate = true;
    },
    setLightsEnabled: (enabled: boolean) => {
      headlightMat.emissiveIntensity = enabled ? 2.8 : 0.08;
      taillightMat.emissiveIntensity = enabled ? 2.2 : 0.12;
      grilleGlowMat.emissiveIntensity = enabled ? 2.0 : 0.05;
      interior.setLightsEnabled(enabled);
    },
    setDoorsOpen: (openProgress: number) => {
      currentDoorOpen = THREE.MathUtils.clamp(openProgress, 0, 1);
      // Swing outward around front A-pillar hinge (+Z)
      leftDoorPivot.rotation.y = -currentDoorOpen * 0.85;
      rightDoorPivot.rotation.y = currentDoorOpen * 0.85;
    },
    update: (time: number, wheelSpinDelta: number) => {
      interior.updateScreen(time);
      if (wheelSpinDelta !== 0) {
        wheels.forEach((w) => {
          w.rotation.x += wheelSpinDelta;
        });
      }
    },
  };
}
