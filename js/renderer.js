// ==========================================================================
// HTML5 Canvas Renderer — Cinematic Intro, Renaissance Sanctuary & Waves
// ==========================================================================

import { MOSAIC_DESIGNS, ARCHITECTURAL_BACKGROUNDS } from './storage.js';
import { degToRad } from './physics.js';

export class GameRenderer {
  constructor(canvas, oscCanvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.oscCanvas = oscCanvas;
    this.oscCtx = oscCanvas ? oscCanvas.getContext('2d') : null;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.dustParticles = [];
    this.flowParticles = [];
    this.burstParticles = [];
    this.introParticles = [];

    this._initParticles();
    this.resize();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _initParticles() {
    this.dustParticles = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2.0,
      vx: (Math.random() - 0.5) * 0.012,
      vy: -0.005 - Math.random() * 0.014,
      alpha: 0.2 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    this.flowParticles = Array.from({ length: 90 }, () => ({
      t: Math.random(),
      channelIdx: Math.floor(Math.random() * 12),
      speed: 0.14 + Math.random() * 0.16,
      offset: (Math.random() - 0.5) * 14,
      size: 1.5 + Math.random() * 2,
    }));

    this.introParticles = Array.from({ length: 120 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.12 + Math.random() * 0.48;
      return {
        angle,
        dist,
        r: 1 + Math.random() * 2.4,
        speed: 0.15 + Math.random() * 0.4,
        alpha: 0.25 + Math.random() * 0.7,
      };
    });
  }

  spawnBurst(nx, ny, color = '#f4d37e', count = 28) {
    const cx = nx * this.width;
    const cy = ny * this.height;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 190;
      this.burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.7 + Math.random() * 0.6,
        maxLife: 1.3,
        r: 1.5 + Math.random() * 3,
        color,
      });
    }
  }

  updateParticles(dt, reducedMotion = false) {
    const mult = reducedMotion ? 0.2 : 1;
    for (const p of this.dustParticles) {
      p.x = (p.x + p.vx * dt * mult + 1) % 1;
      p.y = (p.y + p.vy * dt * mult + 1) % 1;
      p.phase += dt * 1.5;
    }

    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const b = this.burstParticles[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.94;
      b.vy *= 0.94;
      b.life -= dt;
      if (b.life <= 0) this.burstParticles.splice(i, 1);
    }
  }

  // ========================================================================
  // PHASE 2: CINEMATIC INTRO RENDERER
  // ========================================================================
  renderIntro(introTime, reducedMotion = false) {
    const { ctx, width, height } = this;
    ctx.fillStyle = '#040307';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const maxR = Math.min(width, height) * 0.48;

    // 1. Gold dust assembling at center (0 -> 3.5s)
    const assembleProgress = Math.min(1, introTime / 3.0);
    for (const p of this.introParticles) {
      const swirl = p.angle + introTime * p.speed * (reducedMotion ? 0.1 : 0.45);
      const radius = p.dist * Math.max(width, height) * (1 - 0.58 * assembleProgress);
      const x = cx + Math.cos(swirl) * radius;
      const y = cy + Math.sin(swirl) * radius;
      const fade = Math.min(1, introTime / 1.2) * p.alpha;
      ctx.fillStyle = `rgba(244, 211, 126, ${fade.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Renaissance Dome zoom-in & mosaic illumination (starts at 2.8s)
    if (introTime > 2.6) {
      const domeT = Math.min(1, (introTime - 2.6) / 3.4);
      const zoom = reducedMotion ? 1 : 0.68 + domeT * 0.36;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(zoom, zoom);

      // Oculus glow
      const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, maxR * 1.15);
      grad.addColorStop(0, `rgba(244, 211, 126, ${0.28 * domeT})`);
      grad.addColorStop(0.45, `rgba(42, 92, 138, ${0.14 * domeT})`);
      grad.addColorStop(1, 'rgba(4, 3, 7, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, maxR * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Golden light rays from oculus
      const rayCount = 12;
      for (let i = 0; i < rayCount; i++) {
        const a = (i / rayCount) * Math.PI * 2 + introTime * 0.04;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = `rgba(244, 211, 126, ${0.045 * domeT})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-22, -maxR * 1.1);
        ctx.lineTo(22, -maxR * 1.1);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Coffered dome rings & illuminating mosaic segments
      const rings = [0.28, 0.5, 0.72, 0.94];
      rings.forEach((rf, rIdx) => {
        const rad = maxR * rf;
        ctx.strokeStyle = `rgba(212, 168, 79, ${0.22 * domeT})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();

        const segs = 12 + rIdx * 4;
        for (let s = 0; s < segs; s++) {
          const threshold = rIdx * 0.18 + (s / segs) * 0.35;
          const lit = Math.max(0, Math.min(1, (domeT - threshold) * 3));
          if (lit <= 0) continue;
          const a0 = (s / segs) * Math.PI * 2;
          const a1 = ((s + 0.72) / segs) * Math.PI * 2;
          ctx.strokeStyle = `rgba(244, 211, 126, ${0.55 * lit})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, rad - 8, a0, a1);
          ctx.stroke();
        }
      });

      ctx.restore();
    }
  }

  // ========================================================================
  // MAIN MENU BACKGROUND
  // ========================================================================
  renderMenuBackground(time, bgId = 'first_dome', quality = 'high') {
    const theme = ARCHITECTURAL_BACKGROUNDS.find((b) => b.id === bgId) || ARCHITECTURAL_BACKGROUNDS[0];
    this._drawSanctuaryBackdrop(time, theme, quality, 0.75);
  }

  _drawSanctuaryBackdrop(time, theme, quality, domeOffsetX = 0.5) {
    const { ctx, width, height } = this;
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, theme.bgTop);
    bgGrad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const cx = width * domeOffsetX;
    const cy = height * 0.5;
    const maxR = Math.min(width, height) * 0.56;

    // Coffered Renaissance Dome geometry
    ctx.save();
    ctx.translate(cx, cy);
    for (let r = 1; r <= 5; r++) {
      const rad = (maxR * r) / 5;
      ctx.strokeStyle = 'rgba(212, 168, 79, 0.11)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    const ribs = 16;
    for (let i = 0; i < ribs; i++) {
      const a = (i / ribs) * Math.PI * 2 + time * 0.008;
      ctx.strokeStyle = 'rgba(212, 168, 79, 0.08)';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (maxR * 0.18), Math.sin(a) * (maxR * 0.18));
      ctx.lineTo(Math.cos(a) * maxR, Math.sin(a) * maxR);
      ctx.stroke();

      // Dynamic light rays
      if (quality !== 'low' && i % 2 === 0) {
        ctx.fillStyle = theme.rayColor;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.06) * maxR * 1.3, Math.sin(a - 0.06) * maxR * 1.3);
        ctx.lineTo(Math.cos(a + 0.06) * maxR * 1.3, Math.sin(a + 0.06) * maxR * 1.3);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();

    // Floating dust motes
    if (quality !== 'low') {
      const count = quality === 'high' ? this.dustParticles.length : 30;
      for (let i = 0; i < count; i++) {
        const p = this.dustParticles[i];
        const flicker = 0.5 + 0.5 * Math.sin(p.phase);
        ctx.fillStyle = `rgba(244, 211, 126, ${(p.alpha * flicker * 0.55).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ========================================================================
  // GAMEPLAY RENDERER
  // ========================================================================
  renderGameplay(state) {
    const {
      level,
      evalResult,
      time,
      tidePhase,
      selectedNodeId,
      hoveredNodeId,
      hintNodeId,
      timeRemaining,
      equippedMosaicId,
      equippedBgId,
      quality,
    } = state;

    const theme = ARCHITECTURAL_BACKGROUNDS.find((b) => b.id === equippedBgId) || ARCHITECTURAL_BACKGROUNDS[0];
    const mosaic = MOSAIC_DESIGNS.find((m) => m.id === equippedMosaicId) || MOSAIC_DESIGNS[0];

    this._drawSanctuaryBackdrop(time, theme, quality, 0.5);

    const { ctx, width, height } = this;
    const toPx = (nx, ny) => ({ x: nx * width, y: ny * height });

    // Build channel list: Sources -> Targets, and Nodes -> Targets
    const channels = [];
    for (const src of level.sources) {
      const tIds = src.targets || [src.targetId];
      for (const tid of tIds) {
        const t = level.targets.find((tg) => tg.id === tid);
        if (t) channels.push({ from: src, to: t, type: 'source', source: src, target: t });
      }
    }
    for (const node of level.nodes) {
      const tIds = node.targets || [node.targetId];
      for (const tid of tIds) {
        const t = level.targets.find((tg) => tg.id === tid);
        if (t) channels.push({ from: node, to: t, type: 'node', node, target: t });
      }
    }

    // 1. Draw Stone Water Channels
    for (const ch of channels) {
      const p1 = toPx(ch.from.x, ch.from.y);
      const p2 = toPx(ch.to.x, ch.to.y);

      // Outer carved stone rim
      ctx.strokeStyle = 'rgba(212, 168, 79, 0.25)';
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      // Inner deep water trough
      ctx.strokeStyle = 'rgba(10, 26, 42, 0.92)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // 2. Animated Water Flow Particles (reverse on EBB!)
    const flowDir = tidePhase === 'EBB' ? -1 : 1;
    if (channels.length > 0 && quality !== 'low') {
      for (const fp of this.flowParticles) {
        const ch = channels[fp.channelIdx % channels.length];
        const p1 = toPx(ch.from.x, ch.from.y);
        const p2 = toPx(ch.to.x, ch.to.y);
        const prog = ((fp.t + time * fp.speed * flowDir) % 1 + 1) % 1;
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const x = p1.x + dx * prog + nx * (fp.offset * 0.35);
        const y = p1.y + dy * prog + ny * (fp.offset * 0.35);

        ctx.fillStyle = tidePhase === 'EBB' ? 'rgba(102, 217, 232, 0.38)' : 'rgba(160, 220, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(x, y, fp.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Draw Sinusoidal Wave Ripples along Channels
    for (const ch of channels) {
      const p1 = toPx(ch.from.x, ch.from.y);
      const p2 = toPx(ch.to.x, ch.to.y);
      const amp = ch.type === 'source'
        ? ch.source.amplitude
        : (ch.node.baseAmp ?? 1) * (ch.node.amplitudeMult ?? 1);
      const phaseDeg = ch.type === 'source'
        ? ch.source.phaseDeg + (ch.source.tideAffected ? evalResult.tideOffset : 0)
        : ch.node.phaseDeg + (ch.node.tideAffected ? evalResult.tideOffset * 0.5 : 0);
      const color = ch.type === 'source' ? 'rgba(232, 83, 74, 0.78)' : 'rgba(102, 217, 232, 0.78)';
      this._drawChannelWave(p1, p2, amp, degToRad(phaseDeg), time, color);
    }

    // 4. Draw Wave Sources
    for (const src of level.sources) {
      const p = toPx(src.x, src.y);
      const pulse = 1 + 0.12 * Math.sin(time * 5);
      const r = 24 * pulse;

      const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, r * 1.7);
      g.addColorStop(0, 'rgba(232, 83, 74, 0.85)');
      g.addColorStop(1, 'rgba(232, 83, 74, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 1.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#241016';
      ctx.strokeStyle = '#e8534a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffd9d6';
      ctx.font = '700 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${src.amplitude.toFixed(1)}A`, p.x, p.y + 4);
      ctx.fillStyle = '#a69d8e';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.fillText(src.label, p.x, p.y + 36);
    }

    // 5. Draw Fresco Targets
    for (const target of level.targets) {
      const p = toPx(target.x, target.y);
      const res = evalResult.targets[target.id];
      const isCalm = res?.isCalm;
      const resAmp = res?.resAmp ?? 1;

      // Animated ripple rings around target proportional to residual amplitude
      if (!isCalm) {
        const ringR = 32 + ((time * 28) % 26);
        ctx.strokeStyle = `rgba(232, 83, 74, ${Math.min(0.75, resAmp * 0.45)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const g = ctx.createRadialGradient(p.x, p.y, 12, p.x, p.y, 56);
        g.addColorStop(0, 'rgba(72, 201, 138, 0.45)');
        g.addColorStop(1, 'rgba(72, 201, 138, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 56, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lime plaster drying ring if timed
      if (level.timeLimit && typeof timeRemaining === 'number') {
        const dryFrac = 1 - Math.max(0, timeRemaining / level.timeLimit);
        ctx.strokeStyle = 'rgba(235, 228, 212, 0.72)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 34, -Math.PI / 2, -Math.PI / 2 + dryFrac * Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = isCalm ? '#12291f' : '#21151b';
      ctx.strokeStyle = isCalm ? '#48c98a' : '#d4a84f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isCalm ? '#7cf2b4' : '#f4efe6';
      ctx.font = '800 12px Manrope, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(resAmp.toFixed(2), p.x, p.y + 4);

      ctx.fillStyle = isCalm ? '#48c98a' : '#d4a84f';
      ctx.font = '700 11px Inter, sans-serif';
      ctx.fillText(target.label, p.x, p.y + 46);
    }

    // 6. Draw Mosaic Interferometer Nodes
    for (const node of level.nodes) {
      const p = toPx(node.x, node.y);
      const isSelected = node.id === selectedNodeId;
      const isHovered = node.id === hoveredNodeId;
      const isHinted = node.id === hintNodeId;
      const radius = 32;

      if (isHinted) {
        const pulse = 38 + Math.sin(time * 6) * 5;
        ctx.strokeStyle = 'rgba(244, 211, 126, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (isSelected || isHovered) {
        ctx.strokeStyle = isSelected ? '#f4d37e' : 'rgba(244, 211, 126, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius + 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Octagonal mosaic medallion
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(degToRad(node.phaseDeg));

      ctx.fillStyle = node.locked ? '#1e1c22' : mosaic.secondary;
      ctx.strokeStyle = node.locked ? '#666' : mosaic.primary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rx = Math.cos(a) * radius;
        const ry = Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner star inlay
      ctx.strokeStyle = node.locked ? '#555' : mosaic.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI;
        ctx.moveTo(Math.cos(a) * (radius * 0.72), Math.sin(a) * (radius * 0.72));
        ctx.lineTo(-Math.cos(a) * (radius * 0.72), -Math.sin(a) * (radius * 0.72));
      }
      ctx.stroke();

      // Phase direction pointer
      ctx.fillStyle = node.locked ? '#888' : '#f4d37e';
      ctx.beginPath();
      ctx.moveTo(radius - 2, 0);
      ctx.lineTo(radius - 13, -6);
      ctx.lineTo(radius - 13, 6);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Label & Readout
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f4efe6';
      ctx.font = '800 11px Manrope, sans-serif';
      const readout = node.locked
        ? 'LOCKED'
        : node.kind === 'amplitude'
          ? `${node.amplitudeMult.toFixed(1)}x`
          : `${node.phaseDeg}°`;
      ctx.fillText(readout, p.x, p.y - radius - 10);

      ctx.fillStyle = '#a69d8e';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.fillText(node.label, p.x, p.y + radius + 18);
    }

    // 7. Burst Particles
    for (const b of this.burstParticles) {
      const a = Math.max(0, b.life / b.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _drawChannelWave(p1, p2, amp, phaseRad, time, color) {
    const { ctx } = this;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;

    const steps = 36;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = p1.x + dx * t;
      const by = p1.y + dy * t;
      const envelope = Math.sin(t * Math.PI);
      const wave = Math.sin(t * Math.PI * 6 - time * 5 + phaseRad) * amp * 8 * envelope;
      const wx = bx + nx * wave;
      const wy = by + ny * wave;
      if (i === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();
  }

  // ========================================================================
  // HUD OSCILLOSCOPE RENDERER
  // ========================================================================
  renderOscilloscope(evalResult, time) {
    if (!this.oscCtx || !this.oscCanvas) return;
    const ctx = this.oscCtx;
    const w = this.oscCanvas.width;
    const h = this.oscCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const firstTarget = Object.values(evalResult.targets)[0];
    if (!firstTarget) return;

    const midY = h * 0.5;
    const scaleY = 12;

    // Center axis
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    const drawSine = (amp, phase, color, widthPx) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = widthPx;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const t = (x / w) * Math.PI * 4 - time * 5;
        const y = midY + Math.sin(t + phase) * Math.min(2.2, amp) * scaleY;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    drawSine(firstTarget.inAmp, firstTarget.inPhase, 'rgba(232, 83, 74, 0.7)', 1.5);
    drawSine(firstTarget.cAmp, firstTarget.cPhase, 'rgba(102, 217, 232, 0.7)', 1.5);
    drawSine(firstTarget.resAmp, firstTarget.resPhase, '#f4d37e', 2.4);
  }
}
