import { BMW_MODELS, type BmwModelSpec } from '../data/bmwModels';
import type { ExploreMode, SceneManager } from '../three/SceneManager';

export class OverlayController {
  private sceneManager: SceneManager;
  private activeCarIndex = 0;
  private currentSpec: BmwModelSpec = BMW_MODELS[0];
  private currentMode: ExploreMode = 'showroom';

  // DOM Elements
  private showroomHud = document.getElementById('showroom-hud')!;
  private timelineBar = document.getElementById('timeline-bar')!;
  private timelineProgress = document.getElementById('timeline-progress')!;
  private timelineNodes = document.getElementById('timeline-nodes')!;

  private hudEraBadge = document.getElementById('hud-era-badge')!;
  private hudYear = document.getElementById('hud-year')!;
  private hudTitle = document.getElementById('hud-model-title')!;
  private hudSubtitle = document.getElementById('hud-model-subtitle')!;
  private hudHp = document.getElementById('hud-hp')!;
  private hudEngine = document.getElementById('hud-engine')!;
  private hudSpeed = document.getElementById('hud-speed')!;

  private detailsPanel = document.getElementById('details-panel')!;
  private detailEra = document.getElementById('detail-era')!;
  private detailTitle = document.getElementById('detail-title')!;
  private detailChassis = document.getElementById('detail-chassis')!;
  private detailStory = document.getElementById('detail-story')!;
  private detailSpecsGrid = document.getElementById('detail-specs-grid')!;
  private paintSwatches = document.getElementById('paint-swatches')!;
  private selectedPaintName = document.getElementById('selected-paint-name')!;

  private btnToggleLights = document.getElementById('btn-toggle-lights')!;
  private btnToggleDoors = document.getElementById('btn-toggle-doors')!;
  private btnToggleSpin = document.getElementById('btn-toggle-spin')!;

  private interiorHud = document.getElementById('interior-hud')!;
  private interiorCarName = document.getElementById('interior-car-name')!;
  private interiorStopIndex = document.getElementById('interior-stop-index')!;
  private interiorStopTag = document.getElementById('interior-stop-tag')!;
  private interiorStopTitle = document.getElementById('interior-stop-title')!;
  private interiorStopDesc = document.getElementById('interior-stop-desc')!;
  private interiorScrollBar = document.getElementById('interior-scroll-bar')!;
  private interiorHotspots = document.getElementById('interior-hotspots')!;
  private upholsterySwatches = document.getElementById('upholstery-swatches')!;
  private selectedUpholsteryName = document.getElementById('selected-upholstery-name')!;
  private ambientControlGroup = document.getElementById('ambient-control-group')!;
  private ambientSwatches = document.getElementById('ambient-swatches')!;
  private selectedAmbientName = document.getElementById('selected-ambient-name')!;

  private btnModeShowroom = document.getElementById('btn-mode-showroom') as HTMLButtonElement;
  private btnModeExterior = document.getElementById('btn-mode-exterior') as HTMLButtonElement;
  private btnModeInterior = document.getElementById('btn-mode-interior') as HTMLButtonElement;

  private hoverTooltip = document.getElementById('hover-tooltip')!;
  private tooltipYear = document.getElementById('tooltip-year')!;
  private tooltipName = document.getElementById('tooltip-name')!;
  private tooltipHint = document.getElementById('tooltip-hint')!;

  private doorsOpen = false;
  private spinOn = false;

  constructor(sceneManager: SceneManager) {
    this.sceneManager = sceneManager;
    this.buildTimeline();
    this.bindControls();
  }

  private buildTimeline() {
    this.timelineNodes.innerHTML = '';
    BMW_MODELS.forEach((model, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'timeline-node';
      if (idx === 0) btn.classList.add('is-active');
      btn.innerHTML = `
        <span class="t-dot"></span>
        <span class="t-year">${model.year}</span>
        <span class="t-name">${model.name.replace('BMW ', '')}</span>
      `;
      btn.addEventListener('click', () => {
        this.sceneManager.scrollToCar(idx);
      });
      this.timelineNodes.appendChild(btn);
    });
  }

  private bindControls() {
    document.getElementById('btn-inspect-current')?.addEventListener('click', () => {
      this.sceneManager.enterExteriorMode(this.activeCarIndex);
    });

    document.getElementById('btn-quick-m5')?.addEventListener('click', () => {
      const m5Idx = BMW_MODELS.findIndex((m) => m.id === 'bmw-m5-g90');
      if (m5Idx >= 0) {
        this.sceneManager.enterExteriorMode(m5Idx);
      }
    });

    document.getElementById('btn-close-details')?.addEventListener('click', () => {
      this.sceneManager.enterShowroomMode();
    });

    document.getElementById('btn-enter-interior')?.addEventListener('click', () => {
      this.sceneManager.enterInteriorMode();
    });

    document.getElementById('btn-exit-to-exterior')?.addEventListener('click', () => {
      this.sceneManager.enterExteriorMode(this.activeCarIndex);
    });

    document.getElementById('btn-exit-to-gallery')?.addEventListener('click', () => {
      this.sceneManager.enterShowroomMode();
    });

    this.btnModeShowroom.addEventListener('click', () => {
      this.sceneManager.enterShowroomMode();
    });

    this.btnModeExterior.addEventListener('click', () => {
      if (this.currentMode === 'interior') {
        this.sceneManager.enterExteriorMode(this.activeCarIndex);
      }
    });

    this.btnModeInterior.addEventListener('click', () => {
      if (this.currentMode === 'exterior') {
        this.sceneManager.enterInteriorMode();
      }
    });

    this.btnToggleLights.addEventListener('click', () => {
      const next = !this.sceneManager.getLightsEnabled();
      this.sceneManager.setLightsEnabled(next);
      this.btnToggleLights.classList.toggle('is-on', next);
    });

    this.btnToggleDoors.addEventListener('click', () => {
      this.doorsOpen = !this.doorsOpen;
      this.sceneManager.setDoorsOpen(this.doorsOpen);
      this.btnToggleDoors.classList.toggle('is-on', this.doorsOpen);
    });

    this.btnToggleSpin.addEventListener('click', () => {
      this.spinOn = !this.spinOn;
      this.sceneManager.setTurntableSpin(this.spinOn);
      this.btnToggleSpin.classList.toggle('is-on', this.spinOn);
    });
  }

  public updateActiveCar(index: number, spec: BmwModelSpec) {
    this.activeCarIndex = index;
    this.currentSpec = spec;

    // Showroom HUD
    this.hudEraBadge.textContent = spec.eraLabel;
    this.hudYear.textContent = String(spec.year);
    this.hudTitle.textContent = spec.name;
    this.hudSubtitle.textContent = spec.subtitle;
    this.hudHp.textContent = spec.specs.power.split('@')[0].trim();
    this.hudEngine.textContent = spec.specs.engine;
    this.hudSpeed.textContent = spec.specs.topSpeed;

    // Timeline nodes & progress
    const nodes = this.timelineNodes.querySelectorAll('.timeline-node');
    nodes.forEach((n, i) => n.classList.toggle('is-active', i === index));
    const pct = BMW_MODELS.length > 1 ? (index / (BMW_MODELS.length - 1)) * 100 : 0;
    this.timelineProgress.style.width = `${pct}%`;
  }

  public updateMode(mode: ExploreMode, spec: BmwModelSpec) {
    this.currentMode = mode;
    this.currentSpec = spec;

    this.showroomHud.hidden = mode !== 'showroom';
    this.timelineBar.hidden = mode !== 'showroom';
    this.detailsPanel.hidden = mode !== 'exterior';
    this.interiorHud.hidden = mode !== 'interior';

    // Update breadcrumbs
    this.btnModeShowroom.classList.toggle('is-active', mode === 'showroom');
    this.btnModeExterior.classList.toggle('is-active', mode === 'exterior');
    this.btnModeInterior.classList.toggle('is-active', mode === 'interior');
    this.btnModeExterior.disabled = mode === 'showroom';
    this.btnModeInterior.disabled = mode === 'showroom';

    if (mode === 'exterior') {
      this.doorsOpen = false;
      this.spinOn = false;
      this.btnToggleDoors.classList.remove('is-on');
      this.btnToggleSpin.classList.remove('is-on');
      this.btnToggleLights.classList.toggle('is-on', this.sceneManager.getLightsEnabled());
      this.populateDetailsPanel(spec);
    } else if (mode === 'interior') {
      this.populateInteriorHud(spec);
    }
  }

  private populateDetailsPanel(spec: BmwModelSpec) {
    this.detailEra.textContent = `${spec.eraLabel} • ${spec.year}`;
    this.detailTitle.textContent = spec.name;
    this.detailChassis.textContent = spec.chassis;
    this.detailStory.textContent = spec.story;

    const specItems: Array<[string, string]> = [
      ['ENGINE', spec.specs.engine],
      ['POWER', spec.specs.power],
      ['TORQUE', spec.specs.torque],
      ['0–100 KM/H', spec.specs.zeroToHundred],
      ['TOP SPEED', spec.specs.topSpeed],
      ['DRIVETRAIN', spec.specs.drivetrain],
      ['WEIGHT', spec.specs.weight],
      ['PRODUCTION', spec.specs.production],
    ];

    this.detailSpecsGrid.innerHTML = specItems
      .map(
        ([label, val]) => `
        <div class="spec-tile">
          <span class="spec-tile-label">${label}</span>
          <span class="spec-tile-value">${val}</span>
        </div>`
      )
      .join('');

    this.paintSwatches.innerHTML = '';
    spec.paints.forEach((paint, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      if (i === 0) {
        btn.classList.add('is-selected');
        this.selectedPaintName.textContent = paint.name;
      }
      btn.style.background = paint.hex;
      btn.title = paint.name;
      btn.setAttribute('aria-label', paint.name);
      btn.addEventListener('click', () => {
        this.paintSwatches.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        this.selectedPaintName.textContent = paint.name;
        this.sceneManager.setPaint(paint);
      });
      this.paintSwatches.appendChild(btn);
    });
  }

  private populateInteriorHud(spec: BmwModelSpec) {
    this.interiorCarName.textContent = `${spec.name} (${spec.year}) — 3D Cabin`;

    // Interior Hotspot Pills
    this.interiorHotspots.innerHTML = '';
    spec.interiorStops.forEach((stop, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hotspot-pill';
      if (i === 0) btn.classList.add('is-active');
      btn.textContent = `0${i + 1} ${stop.tag}`;
      btn.addEventListener('click', () => {
        this.sceneManager.setInteriorScroll(stop.t);
      });
      this.interiorHotspots.appendChild(btn);
    });

    // Upholstery Swatches
    this.upholsterySwatches.innerHTML = '';
    spec.upholsteries.forEach((uph, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      if (i === 0) {
        btn.classList.add('is-selected');
        this.selectedUpholsteryName.textContent = uph.name;
      }
      btn.style.background = `linear-gradient(135deg, ${uph.primaryHex} 55%, ${uph.secondaryHex} 55%)`;
      btn.title = uph.name;
      btn.setAttribute('aria-label', uph.name);
      btn.addEventListener('click', () => {
        this.upholsterySwatches.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        this.selectedUpholsteryName.textContent = uph.name;
        this.sceneManager.setUpholstery(uph);
      });
      this.upholsterySwatches.appendChild(btn);
    });

    // Ambient Lighting Swatches
    if (spec.ambientOptions && spec.ambientOptions.length > 0) {
      this.ambientControlGroup.hidden = false;
      this.ambientSwatches.innerHTML = '';
      spec.ambientOptions.forEach((amb, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swatch-btn';
        if (i === 0) {
          btn.classList.add('is-selected');
          this.selectedAmbientName.textContent = amb.name;
        }
        btn.style.background = `linear-gradient(135deg, ${amb.leftHex} 50%, ${amb.rightHex} 50%)`;
        btn.title = amb.name;
        btn.setAttribute('aria-label', amb.name);
        btn.addEventListener('click', () => {
          this.ambientSwatches.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          this.selectedAmbientName.textContent = amb.name;
          this.sceneManager.setAmbient(amb);
        });
        this.ambientSwatches.appendChild(btn);
      });
    } else {
      this.ambientControlGroup.hidden = true;
    }

    this.updateInteriorProgress(0, 0);
  }

  public updateInteriorProgress(t: number, activeStopIndex: number) {
    this.interiorScrollBar.style.width = `${Math.round(t * 100)}%`;
    const stops = this.currentSpec.interiorStops;
    const stop = stops[activeStopIndex] ?? stops[0];
    if (!stop) return;

    this.interiorStopIndex.textContent = `0${activeStopIndex + 1} / 0${stops.length}`;
    this.interiorStopTag.textContent = stop.tag;
    this.interiorStopTitle.textContent = stop.title;
    this.interiorStopDesc.textContent = stop.description;

    const pills = this.interiorHotspots.querySelectorAll('.hotspot-pill');
    pills.forEach((p, idx) => p.classList.toggle('is-active', idx === activeStopIndex));
  }

  public updateHoverTooltip(
    spec: BmwModelSpec | null,
    x: number,
    y: number,
    mode: ExploreMode,
    isSelectedCar: boolean
  ) {
    if (!spec || mode === 'interior') {
      this.hoverTooltip.hidden = true;
      return;
    }

    this.hoverTooltip.hidden = false;
    this.hoverTooltip.style.left = `${x}px`;
    this.hoverTooltip.style.top = `${y}px`;
    this.tooltipYear.textContent = `${spec.year} • ${spec.eraLabel}`;
    this.tooltipName.textContent = spec.name;
    this.tooltipHint.textContent =
      mode === 'exterior' && isSelectedCar
        ? 'Click car again to explore 3D interior'
        : 'Click car to inspect details';
  }
}
