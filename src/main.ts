import './style.css';
import { SceneManager } from './three/SceneManager';
import { OverlayController } from './ui/OverlayController';

function bootstrap() {
  const canvas = document.getElementById('webgl-canvas') as HTMLCanvasElement | null;
  const fallback = document.getElementById('webgl-fallback');

  if (!canvas) return;

  let overlay: OverlayController | null = null;

  const sceneManager = new SceneManager(canvas, {
    onActiveCarChange: (index, spec) => {
      overlay?.updateActiveCar(index, spec);
    },
    onModeChange: (mode, spec) => {
      overlay?.updateMode(mode, spec);
    },
    onHoverCar: (spec, x, y, mode, isSelectedCar) => {
      overlay?.updateHoverTooltip(spec, x, y, mode, isSelectedCar);
    },
    onInteriorProgress: (t, stopIdx) => {
      overlay?.updateInteriorProgress(t, stopIdx);
    },
    onWebGLError: () => {
      if (fallback) fallback.hidden = false;
    },
  });

  overlay = new OverlayController(sceneManager);

  window.addEventListener('beforeunload', () => {
    sceneManager.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
