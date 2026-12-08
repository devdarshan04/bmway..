import * as THREE from 'three';
import type { InteriorEra } from '../data/bmwModels';

export interface ProceduralTextureSet {
  roundel: THREE.CanvasTexture;
  carbonDiffuse: THREE.CanvasTexture;
  carbonBump: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  tireTread: THREE.CanvasTexture;
  concreteDiffuse: THREE.CanvasTexture;
  concreteRoughness: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  createPlateTexture: (text: string) => THREE.CanvasTexture;
  createDashboardScreen: (era: InteriorEra) => {
    texture: THREE.CanvasTexture;
    update?: (time: number) => void;
  };
  dispose: () => void;
}

export function createProceduralTextures(): ProceduralTextureSet {
  const createdTextures: THREE.Texture[] = [];
  const register = <T extends THREE.Texture>(tex: T): T => {
    createdTextures.push(tex);
    return tex;
  };

  // 1. BMW Roundel
  const roundelCanvas = document.createElement('canvas');
  roundelCanvas.width = 256;
  roundelCanvas.height = 256;
  const rCtx = roundelCanvas.getContext('2d')!;
  rCtx.translate(128, 128);
  // Outer chrome
  rCtx.beginPath();
  rCtx.arc(0, 0, 124, 0, Math.PI * 2);
  rCtx.fillStyle = '#dce3ec';
  rCtx.fill();
  // Black ring
  rCtx.beginPath();
  rCtx.arc(0, 0, 114, 0, Math.PI * 2);
  rCtx.fillStyle = '#0d1016';
  rCtx.fill();
  // Inner chrome ring
  rCtx.beginPath();
  rCtx.arc(0, 0, 74, 0, Math.PI * 2);
  rCtx.fillStyle = '#e2e8f0';
  rCtx.fill();
  // 4 Quadrants
  const qR = 68;
  const drawQuad = (start: number, end: number, color: string) => {
    rCtx.beginPath();
    rCtx.moveTo(0, 0);
    rCtx.arc(0, 0, qR, start, end);
    rCtx.closePath();
    rCtx.fillStyle = color;
    rCtx.fill();
  };
  drawQuad(Math.PI, Math.PI * 1.5, '#1c69d4');
  drawQuad(Math.PI * 1.5, Math.PI * 2, '#f8fafc');
  drawQuad(0, Math.PI * 0.5, '#1c69d4');
  drawQuad(Math.PI * 0.5, Math.PI, '#f8fafc');
  // Cross lines
  rCtx.strokeStyle = '#cbd5e1';
  rCtx.lineWidth = 3;
  rCtx.beginPath();
  rCtx.moveTo(-qR, 0);
  rCtx.lineTo(qR, 0);
  rCtx.moveTo(0, -qR);
  rCtx.lineTo(0, qR);
  rCtx.stroke();
  // B M W text
  rCtx.fillStyle = '#f8fafc';
  rCtx.font = 'bold 24px sans-serif';
  rCtx.textAlign = 'center';
  rCtx.textBaseline = 'middle';
  rCtx.save();
  rCtx.rotate(-0.65);
  rCtx.fillText('B', 0, -94);
  rCtx.restore();
  rCtx.fillText('M', 0, -94);
  rCtx.save();
  rCtx.rotate(0.65);
  rCtx.fillText('W', 0, -94);
  rCtx.restore();

  const roundel = register(new THREE.CanvasTexture(roundelCanvas));
  roundel.colorSpace = THREE.SRGBColorSpace;

  // 2. Carbon Fiber Twill
  const cSize = 128;
  const carbonCanvas = document.createElement('canvas');
  carbonCanvas.width = cSize;
  carbonCanvas.height = cSize;
  const cCtx = carbonCanvas.getContext('2d')!;
  const carbonBumpCanvas = document.createElement('canvas');
  carbonBumpCanvas.width = cSize;
  carbonBumpCanvas.height = cSize;
  const cbCtx = carbonBumpCanvas.getContext('2d')!;
  const cell = 16;
  for (let y = 0; y < cSize; y += cell) {
    for (let x = 0; x < cSize; x += cell) {
      const diag = ((x / cell + y / cell) % 2 === 0);
      const grad = cCtx.createLinearGradient(x, y, x + cell, y + cell);
      if (diag) {
        grad.addColorStop(0, '#14171c');
        grad.addColorStop(0.5, '#2b303a');
        grad.addColorStop(1, '#121418');
      } else {
        grad.addColorStop(0, '#1e2229');
        grad.addColorStop(0.5, '#0e1014');
        grad.addColorStop(1, '#262b34');
      }
      cCtx.fillStyle = grad;
      cCtx.fillRect(x, y, cell, cell);

      cbCtx.fillStyle = diag ? '#b0b0b0' : '#404040';
      cbCtx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  }
  const carbonDiffuse = register(new THREE.CanvasTexture(carbonCanvas));
  carbonDiffuse.colorSpace = THREE.SRGBColorSpace;
  carbonDiffuse.wrapS = carbonDiffuse.wrapT = THREE.RepeatWrapping;
  carbonDiffuse.repeat.set(6, 6);

  const carbonBump = register(new THREE.CanvasTexture(carbonBumpCanvas));
  carbonBump.wrapS = carbonBump.wrapT = THREE.RepeatWrapping;
  carbonBump.repeat.set(6, 6);

  // 3. Perforated Leather Bump
  const lCanvas = document.createElement('canvas');
  lCanvas.width = 128;
  lCanvas.height = 128;
  const lCtx = lCanvas.getContext('2d')!;
  lCtx.fillStyle = '#c8c8c8';
  lCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      const ox = (y / 8) % 2 === 0 ? 0 : 4;
      lCtx.fillStyle = '#3a3a3a';
      lCtx.beginPath();
      lCtx.arc((x + ox) % 128, y + 4, 1.4, 0, Math.PI * 2);
      lCtx.fill();
    }
  }
  const leatherBump = register(new THREE.CanvasTexture(lCanvas));
  leatherBump.wrapS = leatherBump.wrapT = THREE.RepeatWrapping;
  leatherBump.repeat.set(8, 8);

  // 4. Tire Tread
  const tCanvas = document.createElement('canvas');
  tCanvas.width = 128;
  tCanvas.height = 256;
  const tCtx = tCanvas.getContext('2d')!;
  tCtx.fillStyle = '#999999';
  tCtx.fillRect(0, 0, 128, 256);
  tCtx.fillStyle = '#222222';
  for (let y = 0; y < 256; y += 24) {
    tCtx.fillRect(28, y, 8, 24);
    tCtx.fillRect(60, y, 8, 24);
    tCtx.fillRect(92, y, 8, 24);
    tCtx.fillRect(0, y + 10, 26, 6);
    tCtx.fillRect(102, y + 10, 26, 6);
  }
  const tireTread = register(new THREE.CanvasTexture(tCanvas));
  tireTread.wrapS = tireTread.wrapT = THREE.RepeatWrapping;
  tireTread.repeat.set(1, 5);

  // 5. Architectural Concrete Floor
  const concCanvas = document.createElement('canvas');
  concCanvas.width = 512;
  concCanvas.height = 512;
  const concCtx = concCanvas.getContext('2d')!;
  concCtx.fillStyle = '#33373e';
  concCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const gx = Math.random() * 512;
    const gy = Math.random() * 512;
    const v = 42 + Math.floor(Math.random() * 28);
    concCtx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.35)`;
    concCtx.fillRect(gx, gy, 3 + Math.random() * 8, 2 + Math.random() * 6);
  }
  // Subtle slab expansion lines
  concCtx.strokeStyle = 'rgba(15, 18, 24, 0.55)';
  concCtx.lineWidth = 2;
  concCtx.strokeRect(1, 1, 254, 254);
  concCtx.strokeRect(256, 1, 255, 254);
  concCtx.strokeRect(1, 256, 254, 255);
  concCtx.strokeRect(256, 256, 255, 255);

  const concreteDiffuse = register(new THREE.CanvasTexture(concCanvas));
  concreteDiffuse.colorSpace = THREE.SRGBColorSpace;
  concreteDiffuse.wrapS = concreteDiffuse.wrapT = THREE.RepeatWrapping;
  concreteDiffuse.repeat.set(18, 90);

  const concRoughCanvas = document.createElement('canvas');
  concRoughCanvas.width = 256;
  concRoughCanvas.height = 256;
  const crCtx = concRoughCanvas.getContext('2d')!;
  crCtx.fillStyle = '#7c7c7c';
  crCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const shade = 95 + Math.floor(Math.random() * 75);
    crCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    crCtx.fillRect(Math.random() * 256, Math.random() * 256, 6, 6);
  }
  const concreteRoughness = register(new THREE.CanvasTexture(concRoughCanvas));
  concreteRoughness.wrapS = concreteRoughness.wrapT = THREE.RepeatWrapping;
  concreteRoughness.repeat.set(18, 90);

  // 6. Soft Contact Shadow
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 256;
  sCanvas.height = 512;
  const sCtx = sCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(128, 256, 24, 128, 256, 126);
  sGrad.addColorStop(0, 'rgba(0,0,0,0.86)');
  sGrad.addColorStop(0.58, 'rgba(0,0,0,0.52)');
  sGrad.addColorStop(1, 'rgba(0,0,0,0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 512);
  const contactShadow = register(new THREE.CanvasTexture(sCanvas));

  // 7. License Plate generator
  const createPlateTexture = (text: string) => {
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 512;
    pCanvas.height = 112;
    const pCtx = pCanvas.getContext('2d')!;
    pCtx.fillStyle = '#f1f5f9';
    pCtx.fillRect(0, 0, 512, 112);
    pCtx.strokeStyle = '#0f172a';
    pCtx.lineWidth = 6;
    pCtx.strokeRect(4, 4, 504, 104);
    // Blue Euro strip
    pCtx.fillStyle = '#1d4ed8';
    pCtx.fillRect(7, 7, 52, 98);
    pCtx.fillStyle = '#ffffff';
    pCtx.font = 'bold 28px sans-serif';
    pCtx.textAlign = 'center';
    pCtx.fillText('D', 33, 86);
    pCtx.fillStyle = '#0f172a';
    pCtx.font = 'bold 62px sans-serif';
    pCtx.textAlign = 'center';
    pCtx.textBaseline = 'middle';
    pCtx.fillText(text, 282, 58);
    const tex = register(new THREE.CanvasTexture(pCanvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // 8. Dashboard & Curved Display Generator
  const createDashboardScreen = (era: InteriorEra) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 280;
    const ctx = canvas.getContext('2d')!;
    const texture = register(new THREE.CanvasTexture(canvas));
    texture.colorSpace = THREE.SRGBColorSpace;

    const drawAnalogDial = (cx: number, cy: number, r: number, label: string, bg: string, fg: string, needleAngle: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#94a3b8';
      ctx.stroke();

      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16));
        ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
        ctx.strokeStyle = i >= 8 ? '#ef4444' : fg;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.fillStyle = fg;
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, cy + r * 0.48);

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(needleAngle) * (r - 20), cy + Math.sin(needleAngle) * (r - 20));
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.stroke();
    };

    if (era === 'vintage' || era === 'prewar' || era === 'retro507') {
      ctx.fillStyle = '#121417';
      ctx.fillRect(0, 0, 1024, 280);
      const dialBg = era === 'retro507' ? '#16181d' : '#f4eedf';
      const dialFg = era === 'retro507' ? '#f8fafc' : '#1e293b';
      drawAnalogDial(200, 140, 100, 'KM/H', dialBg, dialFg, -2.1);
      drawAnalogDial(450, 140, 100, 'RPM', dialBg, dialFg, -2.35);
      drawAnalogDial(700, 140, 68, 'OIL', dialBg, dialFg, -1.3);
      drawAnalogDial(880, 140, 68, 'TEMP', dialBg, dialFg, -1.6);
      texture.needsUpdate = true;
      return { texture };
    }

    if (era === 'classicSport' || era === 'e30M3' || era === 'execE39') {
      ctx.fillStyle = '#0d0f14';
      ctx.fillRect(0, 0, 1024, 280);
      const fg = era === 'execE39' ? '#e2e8f0' : '#ff7b29';
      drawAnalogDial(185, 140, 102, 'KM/H', '#13161d', fg, -2.4);
      drawAnalogDial(430, 140, 102, 'RPM x1000', '#13161d', fg, -2.1);
      // Right center screen (16:9 nav or classic check control)
      ctx.fillStyle = '#111827';
      ctx.fillRect(600, 34, 390, 212);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.strokeRect(600, 34, 390, 212);
      ctx.fillStyle = era === 'execE39' ? '#60a5fa' : '#ff6b1a';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(era === 'execE39' ? 'BMW M5 NAVIGATION' : 'CHECK CONTROL OK', 628, 92);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '20px sans-serif';
      ctx.fillText(era === 'execE39' ? 'S62 V8 • SPORT MODE ACTIVE' : 'OIL TEMP 92°C • BOOST READY', 628, 140);
      texture.needsUpdate = true;
      return { texture };
    }

    // Modern Animated Curved Display (M5 G90 / i8 / Neue Klasse)
    const renderModern = (time: number) => {
      ctx.fillStyle = '#060911';
      ctx.fillRect(0, 0, 1024, 280);

      // Left side: Digital M Driver Cluster
      const gradLeft = ctx.createLinearGradient(0, 0, 460, 280);
      gradLeft.addColorStop(0, '#091529');
      gradLeft.addColorStop(1, '#070b14');
      ctx.fillStyle = gradLeft;
      ctx.fillRect(8, 10, 456, 260);

      // Animated RPM / M Hybrid sweep bars
      const pulse = 0.5 + 0.5 * Math.sin(time * 1.4);
      const bars = 14;
      for (let i = 0; i < bars; i++) {
        const active = i < 7 + Math.floor(pulse * 3);
        ctx.fillStyle = i > 10 ? '#ef4444' : active ? '#38bdf8' : 'rgba(148,163,184,0.18)';
        ctx.fillRect(34 + i * 28, 56 - i * 2, 18, 22 + i * 2);
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 64px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(era === 'neueKlasse' ? '0' : '0', 225, 185);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(era === 'neueKlasse' ? 'PANORAMIC eDRIVE • READY' : 'M HYBRID • ELECTRIC + V8', 236, 232);

      // M colors accent bar
      ctx.fillStyle = '#009fe3';
      ctx.fillRect(24, 248, 44, 5);
      ctx.fillStyle = '#1b3b8c';
      ctx.fillRect(72, 248, 44, 5);
      ctx.fillStyle = '#e21a22';
      ctx.fillRect(120, 248, 44, 5);

      // Right side: Central Infotainment OS 8.5 / Neue Klasse
      const gradRight = ctx.createLinearGradient(480, 0, 1024, 280);
      gradRight.addColorStop(0, '#0a1628');
      gradRight.addColorStop(0.55, '#0b1e38');
      gradRight.addColorStop(1, '#070c16');
      ctx.fillStyle = gradRight;
      ctx.fillRect(486, 10, 530, 260);

      // Navigation / Telemetry card
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(508, 30, 240, 220);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(508, 30, 240, 220);

      // Stylized route line
      ctx.beginPath();
      ctx.moveTo(540, 210);
      ctx.quadraticCurveTo(610, 150, 628, 120);
      ctx.quadraticCurveTo(645, 90, 710, 58);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(628, 120, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Right widgets: M Setup / Powertrain
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(768, 30, 230, 102);
      ctx.fillRect(768, 148, 230, 102);

      ctx.fillStyle = '#93c5fd';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(era === 'i8Future' ? 'eDRIVE ENERGY' : 'M1 / M2 SETUP', 786, 62);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(era === 'modernM' ? '4WD SPORT • TRACK' : era === 'neueKlasse' ? '800V GEN6 ACTIVE' : 'COMFORT HYBRID', 786, 98);

      ctx.fillStyle = '#fca5a5';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('CLIMATE • AMBIENT', 786, 180);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('21.5°C   SYNC   AUTO', 786, 216);

      texture.needsUpdate = true;
    };

    renderModern(0);
    return { texture, update: renderModern };
  };

  return {
    roundel,
    carbonDiffuse,
    carbonBump,
    leatherBump,
    tireTread,
    concreteDiffuse,
    concreteRoughness,
    contactShadow,
    createPlateTexture,
    createDashboardScreen,
    dispose: () => {
      createdTextures.forEach((t) => t.dispose());
    },
  };
}
