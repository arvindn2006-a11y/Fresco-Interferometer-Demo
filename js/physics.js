// ==========================================================================
// Deterministic Wave-Interference & Superposition Physics Engine
// ==========================================================================

export function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

export function normalizeDeg(deg) {
  return ((deg % 360) + 360) % 360;
}

/**
 * Evaluates wave superposition for every target in a level.
 * Returns per-target incoming, counter, and combined phasors, plus overall status.
 */
export function evaluateInterference(level, tidePhase = 'FLOOD') {
  const tideOffset = level.tideConfig?.enabled
    ? (tidePhase === 'EBB' ? level.tideConfig.ebbPhaseShiftDeg : 0)
    : 0;

  const targetResults = {};

  for (const target of level.targets) {
    let inX = 0;
    let inY = 0;
    let cX = 0;
    let cY = 0;

    // 1. Sum incoming destructive wave sources targeting this fresco
    for (const src of level.sources) {
      const targetsList = src.targets || [src.targetId];
      if (!targetsList.includes(target.id)) continue;
      const effPhase = src.phaseDeg + (src.tideAffected ? tideOffset : 0);
      const rad = degToRad(effPhase);
      inX += src.amplitude * Math.cos(rad);
      inY += src.amplitude * Math.sin(rad);
    }

    // 2. Sum mosaic interferometer counter-waves targeting this fresco
    for (const node of level.nodes) {
      const targetsList = node.targets || [node.targetId];
      if (!targetsList.includes(target.id)) continue;
      if (node.disabled) continue;

      const amp = (node.baseAmp ?? 1.0) * (node.amplitudeMult ?? 1.0);
      const effPhase = node.phaseDeg + (node.tideAffected ? tideOffset * 0.5 : 0);
      const rad = degToRad(effPhase);
      cX += amp * Math.cos(rad);
      cY += amp * Math.sin(rad);
    }

    const inAmp = Math.hypot(inX, inY);
    const inPhase = Math.atan2(inY, inX);
    const cAmp = Math.hypot(cX, cY);
    const cPhase = Math.atan2(cY, cX);

    const resX = inX + cX;
    const resY = inY + cY;
    const resAmp = Math.hypot(resX, resY);
    const resPhase = Math.atan2(resY, resX);

    const isCalm = resAmp <= target.threshold;
    const cancelPct = inAmp > 0.001
      ? Math.max(0, Math.min(100, (1 - resAmp / inAmp) * 100))
      : 100;

    targetResults[target.id] = {
      id: target.id,
      label: target.label,
      threshold: target.threshold,
      inAmp,
      inPhase,
      cAmp,
      cPhase,
      resAmp,
      resPhase,
      isCalm,
      cancelPct,
    };
  }

  const allTargets = Object.values(targetResults);
  const allCalm = allTargets.every((t) => t.isCalm);
  const totalResAmp = allTargets.reduce((s, t) => s + t.resAmp, 0);
  const avgCancelPct = allTargets.length
    ? allTargets.reduce((s, t) => s + t.cancelPct, 0) / allTargets.length
    : 0;

  return {
    targets: targetResults,
    allCalm,
    totalResAmp,
    avgCancelPct,
    tideOffset,
  };
}

/**
 * Finds the best single-node adjustment to guide the player via the Hint system.
 */
export function computeBestHint(level, tidePhase = 'FLOOD') {
  const currentEval = evaluateInterference(level, tidePhase);
  if (currentEval.allCalm) {
    return 'All targets are already within safe harmonic thresholds!';
  }

  let bestNode = null;
  let bestAmp = currentEval.totalResAmp;
  let bestDesc = '';

  for (const node of level.nodes) {
    if (node.locked || node.disabled) continue;

    if (node.kind === 'phase' || node.kind === 'coupler') {
      const orig = node.phaseDeg;
      const step = node.stepDeg || 45;
      for (let deg = 0; deg < 360; deg += step) {
        node.phaseDeg = deg;
        const test = evaluateInterference(level, tidePhase);
        if (test.totalResAmp < bestAmp - 0.01) {
          bestAmp = test.totalResAmp;
          bestNode = node;
          bestDesc = `Rotate "${node.label}" to ${deg}° to maximize destructive interference.`;
        }
      }
      node.phaseDeg = orig;
    }

    if (node.kind === 'amplitude' || node.kind === 'hybrid') {
      const origMult = node.amplitudeMult;
      const minM = node.minMult ?? 0.5;
      const maxM = node.maxMult ?? 2.0;
      const stepM = node.multStep ?? 0.5;
      for (let m = minM; m <= maxM + 0.001; m += stepM) {
        const rounded = Math.round(m * 100) / 100;
        node.amplitudeMult = rounded;
        const test = evaluateInterference(level, tidePhase);
        if (test.totalResAmp < bestAmp - 0.01) {
          bestAmp = test.totalResAmp;
          bestNode = node;
          bestDesc = `Set "${node.label}" amplitude to ${rounded.toFixed(1)}x.`;
        }
      }
      node.amplitudeMult = origMult;
    }
  }

  if (bestNode) {
    return { nodeId: bestNode.id, text: bestDesc };
  }
  return {
    nodeId: null,
    text: 'Try balancing opposite phase angles (180° apart) across connected mosaic nodes.',
  };
}
