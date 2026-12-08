import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { BmwModelSpec } from '../data/bmwModels';
import type { ProceduralTextureSet } from './textures';

export const CAR_SPACING = 11.5;

export interface GalleryEnvironment {
  group: THREE.Group;
  plinthRings: THREE.Mesh[];
  update: (time: number, focusZ: number) => void;
  dispose: () => void;
}

export function buildGalleryEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  models: BmwModelSpec[],
  textures: ProceduralTextureSet
): GalleryEnvironment {
  const group = new THREE.Group();
  const totalSpan = (models.length - 1) * CAR_SPACING + 40;
  const centerZ = ((models.length - 1) * CAR_SPACING) * 0.5;

  // 1. Realistic Studio/Daylight Reflection Environment (zero external network fetches)
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmrem.dispose();

  // 2. Sky Gradient Dome + Atmospheric Fog
  scene.fog = new THREE.FogExp2(0x161c26, 0.0115);

  const skyGeo = new THREE.SphereGeometry(180, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color('#274770') },
      horizonColor: { value: new THREE.Color('#c8baa6') },
      bottomColor: { value: new THREE.Color('#141820') },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = h >= 0.0
          ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55))
          : mix(horizonColor, bottomColor, clamp(-h * 3.0, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.position.set(0, 0, centerZ);
  group.add(skyDome);

  // 3. Lighting Rig (Golden-hour Architectural Sun + Cool Sky Fill + Rim Light)
  const hemiLight = new THREE.HemisphereLight(0xcbdcf5, 0x262930, 0.85);
  group.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1dc, 2.75);
  sunLight.position.set(16, 20, 14);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 75;
  sunLight.shadow.camera.left = -22;
  sunLight.shadow.camera.right = 22;
  sunLight.shadow.camera.top = 22;
  sunLight.shadow.camera.bottom = -22;
  sunLight.shadow.bias = -0.0005;
  group.add(sunLight);
  group.add(sunLight.target);

  const rimLight = new THREE.DirectionalLight(0x8bb8ff, 1.1);
  rimLight.position.set(-14, 9, -12);
  group.add(rimLight);
  group.add(rimLight.target);

  // 4. Polished Architectural Concrete Floor
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.concreteDiffuse,
    roughnessMap: textures.concreteRoughness,
    roughness: 0.42,
    metalness: 0.14,
    envMapIntensity: 0.9,
  });
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(68, totalSpan),
    floorMat
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, centerZ);
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle architectural parking lane lines along gallery
  const laneMat = new THREE.MeshBasicMaterial({
    color: 0xdbe2eb,
    transparent: true,
    opacity: 0.28,
  });
  [-4.2, 4.2].forEach((lx) => {
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(0.08, totalSpan - 12), laneMat);
    lane.rotation.x = -Math.PI / 2;
    lane.position.set(lx, 0.004, centerZ);
    group.add(lane);
  });

  // 5. Brutalist Concrete Buttresses & Era Plinths
  const concreteWallMat = new THREE.MeshStandardMaterial({
    color: 0x72767c,
    roughness: 0.82,
    metalness: 0.05,
  });

  const darkConcreteMat = new THREE.MeshStandardMaterial({
    color: 0x262a31,
    roughness: 0.72,
    metalness: 0.1,
  });

  const plinthRings: THREE.Mesh[] = [];

  models.forEach((model, idx) => {
    const z = idx * CAR_SPACING;

    // Angled architectural concrete buttress inspired by the M5 photo
    const buttress = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 9.5, 4.2),
      concreteWallMat
    );
    buttress.position.set(-6.8, 3.8, z - 0.8);
    buttress.rotation.z = -0.24;
    buttress.castShadow = true;
    buttress.receiveShadow = true;
    group.add(buttress);

    // Shadow reveal fin
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 9.6, 0.45),
      darkConcreteMat
    );
    fin.position.set(-6.0, 3.8, z + 1.2);
    fin.rotation.z = -0.24;
    group.add(fin);

    // Opposite side low architectural bench / gallery curb
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.38, 6.2),
      darkConcreteMat
    );
    curb.position.set(6.5, 0.19, z);
    curb.castShadow = true;
    curb.receiveShadow = true;
    group.add(curb);

    // Glowing Circular Showroom Bay Ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.85, 2.94, 64),
      new THREE.MeshBasicMaterial({
        color: model.year >= 2025 ? 0x38bdf8 : 0x94a3b8,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.006, z);
    group.add(ring);
    plinthRings.push(ring);

    // Crisp Bay Year Sign on Floor
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 128;
    const sCtx = signCanvas.getContext('2d')!;
    sCtx.clearRect(0, 0, 512, 128);
    sCtx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    sCtx.font = '600 44px sans-serif';
    sCtx.textAlign = 'center';
    sCtx.fillText(`${model.year}  •  ${model.name.toUpperCase()}`, 256, 76);
    const signTex = new THREE.CanvasTexture(signCanvas);
    signTex.colorSpace = THREE.SRGBColorSpace;
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.85),
      new THREE.MeshBasicMaterial({
        map: signTex,
        transparent: true,
        depthWrite: false,
      })
    );
    signMesh.rotation.x = -Math.PI / 2;
    signMesh.rotation.z = Math.PI / 2;
    signMesh.position.set(3.45, 0.007, z);
    group.add(signMesh);
  });

  // 6. Subtle Sunlit Atmospheric Dust Particles
  const pCount = 260;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 16;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 5.2;
    pPos[i * 3 + 2] = -6 + Math.random() * (totalSpan - 20);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xffe8cc,
    size: 0.045,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  const dust = new THREE.Points(pGeo, pMat);
  group.add(dust);

  scene.add(group);

  return {
    group,
    plinthRings,
    update: (time: number, focusZ: number) => {
      // Keep directional sunlight shadow frustum centered near the active car!
      sunLight.position.set(16, 20, focusZ + 12);
      sunLight.target.position.set(0, 0.6, focusZ);
      sunLight.target.updateMatrixWorld();

      rimLight.position.set(-14, 9, focusZ - 12);
      rimLight.target.position.set(0, 0.8, focusZ);
      rimLight.target.updateMatrixWorld();

      dust.position.y = Math.sin(time * 0.35) * 0.12;
    },
    dispose: () => {
      envRT.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      pGeo.dispose();
      pMat.dispose();
    },
  };
}
