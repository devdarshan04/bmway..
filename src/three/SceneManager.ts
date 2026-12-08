import * as THREE from 'three';
import {
  BMW_MODELS,
  type AmbientOption,
  type BmwModelSpec,
  type PaintOption,
  type UpholsteryOption,
} from '../data/bmwModels';
import { buildBmwCar, type BuiltBmwCar } from './carBuilder';
import { buildGalleryEnvironment, CAR_SPACING, type GalleryEnvironment } from './environment';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';

export type ExploreMode = 'showroom' | 'exterior' | 'interior';

export interface SceneCallbacks {
  onActiveCarChange: (index: number, spec: BmwModelSpec) => void;
  onModeChange: (mode: ExploreMode, spec: BmwModelSpec) => void;
  onHoverCar: (spec: BmwModelSpec | null, x: number, y: number, mode: ExploreMode, isSelectedCar: boolean) => void;
  onInteriorProgress: (t: number, activeStopIndex: number) => void;
  onWebGLError: () => void;
}

export class SceneManager {
  private canvas: HTMLCanvasElement;
  private callbacks: SceneCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: ProceduralTextureSet;
  private environment!: GalleryEnvironment;
  private cars: BuiltBmwCar[] = [];
  private hitboxes: THREE.Mesh[] = [];

  private mode: ExploreMode = 'showroom';
  private activeIndex = 0;
  private selectedIndex = 0;

  // Showroom smooth scroll state (0..N-1)
  private showroomTargetScroll = 0;
  private showroomScroll = 0;

  // Exterior orbit state
  private orbitYaw = 0.62;
  private orbitPitch = 0.24;
  private orbitDistance = 5.4;
  private targetOrbitYaw = 0.62;
  private targetOrbitPitch = 0.24;
  private targetOrbitDistance = 5.4;
  private lightsOn = true;
  private doorsTarget = 0;
  private doorsCurrent = 0;
  private turntableSpin = false;

  // Interior smooth scroll tour state (0..1)
  private interiorTargetT = 0;
  private interiorT = 0;
  private interiorLookYaw = 0;
  private interiorLookPitch = 0;
  private targetInteriorLookYaw = 0;
  private targetInteriorLookPitch = 0;
  private interiorPosCurve: THREE.CatmullRomCurve3 | null = null;
  private interiorLookCurve: THREE.CatmullRomCurve3 | null = null;

  // Camera smooth blend state
  private currentCamPos = new THREE.Vector3(4.2, 1.8, 4.6);
  private currentLookAt = new THREE.Vector3(0, 0.75, 0);

  // Pointer & Raycasting
  private raycaster = new THREE.Raycaster();
  private pointerNDC = new THREE.Vector2();
  private isDragging = false;
  private pointerDownPos = { x: 0, y: 0 };
  private lastPointerPos = { x: 0, y: 0 };
  private mouseParallax = { x: 0, y: 0 };

  private clock = new THREE.Clock();
  private rafId = 0;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, callbacks: SceneCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.init();
  }

  private init() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      this.callbacks.onWebGLError();
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.08, 260);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    this.textures = createProceduralTextures();
    this.environment = buildGalleryEnvironment(this.scene, this.renderer, BMW_MODELS, this.textures);

    BMW_MODELS.forEach((spec, index) => {
      const built = buildBmwCar(spec, this.textures);
      built.root.position.set(0, 0, index * CAR_SPACING);
      // Slight heroic exhibition angle
      built.root.rotation.y = 0.16;
      this.scene.add(built.root);
      this.cars.push(built);
      this.hitboxes.push(built.hitbox);
    });

    this.bindEvents();
    this.callbacks.onActiveCarChange(0, BMW_MODELS[0]);
    this.animate();
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
  }

  private onResize = () => {
    if (this.disposed) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (this.mode === 'interior') {
        this.enterExteriorMode(this.selectedIndex);
      } else if (this.mode === 'exterior') {
        this.enterShowroomMode();
      }
    } else if (this.mode === 'showroom') {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        this.scrollToCar(Math.min(BMW_MODELS.length - 1, this.activeIndex + 1));
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        this.scrollToCar(Math.max(0, this.activeIndex - 1));
      }
    } else if (this.mode === 'interior') {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        this.setInteriorScroll(this.interiorTargetT + 0.15);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        this.setInteriorScroll(this.interiorTargetT - 0.15);
      }
    }
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const delta = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120);

    if (this.mode === 'showroom') {
      this.showroomTargetScroll = THREE.MathUtils.clamp(
        this.showroomTargetScroll + delta * 0.0042,
        0,
        BMW_MODELS.length - 1
      );
    } else if (this.mode === 'exterior') {
      this.targetOrbitDistance = THREE.MathUtils.clamp(
        this.targetOrbitDistance + delta * 0.0055,
        3.2,
        8.6
      );
    } else if (this.mode === 'interior') {
      this.setInteriorScroll(this.interiorTargetT + delta * 0.0014);
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    this.isDragging = true;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.lastPointerPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerMove = (e: PointerEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.mouseParallax.x = this.pointerNDC.x;
    this.mouseParallax.y = this.pointerNDC.y;

    if (this.isDragging) {
      const dx = e.clientX - this.lastPointerPos.x;
      const dy = e.clientY - this.lastPointerPos.y;
      this.lastPointerPos = { x: e.clientX, y: e.clientY };

      if (this.mode === 'exterior') {
        this.targetOrbitYaw -= dx * 0.0075;
        this.targetOrbitPitch = THREE.MathUtils.clamp(
          this.targetOrbitPitch + dy * 0.0055,
          0.06,
          0.95
        );
      } else if (this.mode === 'interior') {
        this.targetInteriorLookYaw = THREE.MathUtils.clamp(
          this.targetInteriorLookYaw - dx * 0.005,
          -1.65,
          1.65
        );
        this.targetInteriorLookPitch = THREE.MathUtils.clamp(
          this.targetInteriorLookPitch - dy * 0.004,
          -0.65,
          0.75
        );
      } else if (this.mode === 'showroom') {
        this.showroomTargetScroll = THREE.MathUtils.clamp(
          this.showroomTargetScroll - dy * 0.004,
          0,
          BMW_MODELS.length - 1
        );
      }
      return;
    }

    // Hover raycast only in showroom / exterior modes
    if (this.mode !== 'interior') {
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitboxes, false);
      if (hits.length > 0) {
        const carId = hits[0].object.userData.carId as string;
        const idx = BMW_MODELS.findIndex((m) => m.id === carId);
        if (idx >= 0) {
          this.canvas.classList.add('is-pointer');
          this.callbacks.onHoverCar(
            BMW_MODELS[idx],
            e.clientX,
            e.clientY,
            this.mode,
            this.mode === 'exterior' && idx === this.selectedIndex
          );
          return;
        }
      }
    }

    this.canvas.classList.remove('is-pointer');
    this.callbacks.onHoverCar(null, e.clientX, e.clientY, this.mode, false);
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.isDragging) return;
    this.isDragging = false;

    const moved = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y
    );

    if (moved < 6 && this.mode !== 'interior') {
      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitboxes, false);

      if (hits.length > 0) {
        const carId = hits[0].object.userData.carId as string;
        const idx = BMW_MODELS.findIndex((m) => m.id === carId);
        if (idx >= 0) {
          if (this.mode === 'showroom') {
            // Click 1 -> Show details & 360° exterior orbit
            this.enterExteriorMode(idx);
          } else if (this.mode === 'exterior') {
            if (idx === this.selectedIndex) {
              // Click 2 on same car -> Enter realistic 3D interior exploration!
              this.enterInteriorMode();
            } else {
              this.enterExteriorMode(idx);
            }
          }
        }
      }
    }
  };

  // Public API
  public scrollToCar(index: number) {
    const clamped = THREE.MathUtils.clamp(index, 0, BMW_MODELS.length - 1);
    if (this.mode !== 'showroom') {
      this.enterShowroomMode();
    }
    this.showroomTargetScroll = clamped;
  }

  public enterShowroomMode() {
    this.mode = 'showroom';
    this.doorsTarget = 0;
    this.turntableSpin = false;
    this.showroomTargetScroll = this.selectedIndex;
    this.callbacks.onModeChange('showroom', BMW_MODELS[this.selectedIndex]);
    this.callbacks.onHoverCar(null, 0, 0, 'showroom', false);
  }

  public enterExteriorMode(index: number) {
    const prevSelected = this.cars[this.selectedIndex];
    if (prevSelected && this.selectedIndex !== index) {
      prevSelected.turntableGroup.rotation.y = 0;
    }
    this.selectedIndex = THREE.MathUtils.clamp(index, 0, BMW_MODELS.length - 1);
    this.activeIndex = this.selectedIndex;
    this.showroomTargetScroll = this.selectedIndex;
    this.mode = 'exterior';
    this.targetOrbitYaw = 0.65;
    this.targetOrbitPitch = 0.23;
    this.targetOrbitDistance = 5.3;
    this.doorsTarget = 0;
    this.callbacks.onActiveCarChange(this.selectedIndex, BMW_MODELS[this.selectedIndex]);
    this.callbacks.onModeChange('exterior', BMW_MODELS[this.selectedIndex]);
    this.callbacks.onHoverCar(null, 0, 0, 'exterior', false);
  }

  public enterInteriorMode() {
    const car = this.cars[this.selectedIndex];
    if (!car) return;

    // Reset turntable so local-to-world interior alignment is crisp
    car.turntableGroup.rotation.y = 0;
    this.turntableSpin = false;
    this.doorsTarget = 0; // Close door once inside so ambient door cards frame the cabin

    // Build smooth 3D Catmull-Rom interior tour curves in world space
    car.root.updateMatrixWorld(true);
    const posPoints = car.spec.interiorStops.map((s) =>
      new THREE.Vector3(...s.pos).applyMatrix4(car.root.matrixWorld)
    );
    const lookPoints = car.spec.interiorStops.map((s) =>
      new THREE.Vector3(...s.lookAt).applyMatrix4(car.root.matrixWorld)
    );

    this.interiorPosCurve = new THREE.CatmullRomCurve3(posPoints, false, 'catmullrom', 0.35);
    this.interiorLookCurve = new THREE.CatmullRomCurve3(lookPoints, false, 'catmullrom', 0.35);

    this.mode = 'interior';
    this.interiorTargetT = 0;
    this.interiorT = 0;
    this.interiorLookYaw = 0;
    this.interiorLookPitch = 0;
    this.targetInteriorLookYaw = 0;
    this.targetInteriorLookPitch = 0;

    this.callbacks.onModeChange('interior', car.spec);
    this.callbacks.onInteriorProgress(0, 0);
    this.callbacks.onHoverCar(null, 0, 0, 'interior', false);
  }

  public setInteriorScroll(t: number) {
    this.interiorTargetT = THREE.MathUtils.clamp(t, 0, 1);
    this.targetInteriorLookYaw *= 0.4;
    this.targetInteriorLookPitch *= 0.4;
  }

  public setPaint(paint: PaintOption) {
    this.cars[this.selectedIndex]?.setPaint(paint);
  }

  public setUpholstery(uph: UpholsteryOption) {
    this.cars[this.selectedIndex]?.interior.applyUpholstery(uph);
  }

  public setAmbient(amb: AmbientOption) {
    this.cars[this.selectedIndex]?.interior.applyAmbient(amb);
  }

  public setLightsEnabled(enabled: boolean) {
    this.lightsOn = enabled;
    this.cars[this.selectedIndex]?.setLightsEnabled(enabled);
  }

  public setDoorsOpen(open: boolean) {
    this.doorsTarget = open ? 1 : 0;
  }

  public setTurntableSpin(spin: boolean) {
    this.turntableSpin = spin;
  }

  public getLightsEnabled() {
    return this.lightsOn;
  }

  private animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    const damp = 1 - Math.exp(-7.5 * dt);

    // Smooth door opening & turntable spin
    this.doorsCurrent = THREE.MathUtils.lerp(this.doorsCurrent, this.doorsTarget, 1 - Math.exp(-8 * dt));
    this.cars.forEach((car, idx) => {
      const isSelected = idx === this.selectedIndex && this.mode === 'exterior';
      car.setDoorsOpen(isSelected ? this.doorsCurrent : 0);

      let spinDelta = 0;
      if (isSelected && this.turntableSpin) {
        car.turntableGroup.rotation.y += dt * 0.35;
        spinDelta = 0;
      } else if (this.mode === 'showroom') {
        spinDelta = dt * 0.15;
      }
      car.update(elapsed, spinDelta);
    });

    // Update plinth ring highlights
    this.environment.plinthRings.forEach((ring, idx) => {
      const mat = ring.material as THREE.MeshBasicMaterial;
      const active = idx === this.activeIndex;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, active ? 0.65 : 0.22, damp);
    });

    const targetCam = new THREE.Vector3();
    const targetLook = new THREE.Vector3();

    if (this.mode === 'showroom') {
      this.showroomScroll = THREE.MathUtils.lerp(this.showroomScroll, this.showroomTargetScroll, damp);
      const nearest = Math.round(this.showroomScroll);
      if (nearest !== this.activeIndex && nearest >= 0 && nearest < BMW_MODELS.length) {
        this.activeIndex = nearest;
        this.selectedIndex = nearest;
        this.callbacks.onActiveCarChange(nearest, BMW_MODELS[nearest]);
      }

      const focusZ = this.showroomScroll * CAR_SPACING;
      const swayX = Math.sin(this.showroomScroll * 1.15) * 0.75 + this.mouseParallax.x * 0.38;
      const swayY = 1.65 - this.mouseParallax.y * 0.18;

      targetCam.set(3.85 + swayX, swayY, focusZ + 4.45);
      targetLook.set(-0.25, 0.78, focusZ + 0.1);
      this.environment.update(elapsed, focusZ);
    } else if (this.mode === 'exterior') {
      this.orbitYaw = THREE.MathUtils.lerp(this.orbitYaw, this.targetOrbitYaw, damp);
      this.orbitPitch = THREE.MathUtils.lerp(this.orbitPitch, this.targetOrbitPitch, damp);
      this.orbitDistance = THREE.MathUtils.lerp(this.orbitDistance, this.targetOrbitDistance, damp);

      const carZ = this.selectedIndex * CAR_SPACING;
      const horiz = Math.cos(this.orbitPitch) * this.orbitDistance;
      targetCam.set(
        Math.sin(this.orbitYaw) * horiz,
        0.55 + Math.sin(this.orbitPitch) * this.orbitDistance,
        carZ + Math.cos(this.orbitYaw) * horiz
      );
      targetLook.set(0, 0.78, carZ);
      this.environment.update(elapsed, carZ);
    } else if (this.mode === 'interior' && this.interiorPosCurve && this.interiorLookCurve) {
      this.interiorT = THREE.MathUtils.lerp(this.interiorT, this.interiorTargetT, 1 - Math.exp(-6.5 * dt));
      this.interiorLookYaw = THREE.MathUtils.lerp(this.interiorLookYaw, this.targetInteriorLookYaw, damp);
      this.interiorLookPitch = THREE.MathUtils.lerp(this.interiorLookPitch, this.targetInteriorLookPitch, damp);

      const basePos = this.interiorPosCurve.getPoint(this.interiorT);
      const baseLook = this.interiorLookCurve.getPoint(this.interiorT);

      // Apply user's 360° cabin look offsets around base look direction
      const dir = baseLook.clone().sub(basePos);
      const dist = Math.max(0.5, dir.length());
      const spherical = new THREE.Spherical().setFromVector3(dir);
      spherical.theta += this.interiorLookYaw;
      spherical.phi = THREE.MathUtils.clamp(spherical.phi + this.interiorLookPitch, 0.35, Math.PI - 0.35);
      const rotatedDir = new THREE.Vector3().setFromSpherical(spherical).setLength(dist);

      targetCam.copy(basePos);
      targetLook.copy(basePos).add(rotatedDir);

      const stops = BMW_MODELS[this.selectedIndex].interiorStops;
      let closestStop = 0;
      let bestDist = Infinity;
      stops.forEach((s, i) => {
        const d = Math.abs(s.t - this.interiorT);
        if (d < bestDist) {
          bestDist = d;
          closestStop = i;
        }
      });

      this.callbacks.onInteriorProgress(this.interiorT, closestStop);
      this.environment.update(elapsed, this.selectedIndex * CAR_SPACING);
    }

    // Extra responsive camera transition when inside interior vs exterior
    const camDamp = this.mode === 'interior' ? 1 - Math.exp(-9 * dt) : 1 - Math.exp(-6.5 * dt);
    this.currentCamPos.lerp(targetCam, camDamp);
    this.currentLookAt.lerp(targetLook, camDamp);

    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    // Subtle FOV breathing: slightly wider inside interior for immersive cabin perspective
    const desiredFov = this.mode === 'interior' ? 62 : 45;
    if (Math.abs(this.camera.fov - desiredFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, desiredFov, camDamp);
      this.camera.updateProjectionMatrix();
    }

    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.textures?.dispose();
    this.environment?.dispose();
    this.renderer?.dispose();
  }
}
