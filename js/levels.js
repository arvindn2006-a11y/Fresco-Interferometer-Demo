// ==========================================================================
// 12 Hand-Crafted Levels across 4 Renaissance Worlds + Extra Mode Generators
// ==========================================================================

export const WORLDS = [
  {
    id: 1,
    name: 'World I: The First Dome',
    desc: 'Awaken the ancient plaster interferometer beneath the travertine oculus.',
    levelIds: [1, 2, 3],
  },
  {
    id: 2,
    name: 'World II: The Flooded Galleries',
    desc: 'Master reversing tides and race against rapidly drying lime plaster.',
    levelIds: [4, 5, 6],
  },
  {
    id: 3,
    name: 'World III: The Split Sanctuary',
    desc: 'Balance twin fresco channels and route around fractured mosaic nodes.',
    levelIds: [7, 8, 9],
  },
  {
    id: 4,
    name: 'World IV: The Grand Renaissance Dome',
    desc: 'Command the master sanctuary in the ultimate harmonic trial.',
    levelIds: [10, 11, 12],
  },
];

export const LEVELS = [
  // WORLD 1
  {
    id: 1,
    worldId: 1,
    title: 'The Awakening',
    objective: 'Rotate the Oculus Dial to 180° to cancel the incoming destructive ripple.',
    parMoves: 4,
    timeLimit: null,
    moveLimit: null,
    tideConfig: { enabled: false },
    sources: [
      { id: 's1', label: 'West Conduit', x: 0.16, y: 0.50, amplitude: 1.0, phaseDeg: 0, targetId: 't1' },
    ],
    targets: [
      { id: 't1', label: 'Oculus Fresco', x: 0.84, y: 0.50, threshold: 0.2 },
    ],
    nodes: [
      {
        id: 'n1', label: 'Oculus Dial', x: 0.50, y: 0.50,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 45, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
    ],
  },
  {
    id: 2,
    worldId: 1,
    title: 'First Interference',
    objective: 'Align both mosaic dials to neutralize two intersecting wave sources.',
    parMoves: 6,
    timeLimit: null,
    moveLimit: null,
    tideConfig: { enabled: false },
    sources: [
      { id: 's1', label: 'North Spring', x: 0.16, y: 0.32, amplitude: 1.0, phaseDeg: 0, targetId: 't1' },
      { id: 's2', label: 'South Spring', x: 0.16, y: 0.68, amplitude: 1.0, phaseDeg: 90, targetId: 't1' },
    ],
    targets: [
      { id: 't1', label: 'Altar Fresco', x: 0.84, y: 0.50, threshold: 0.25 },
    ],
    nodes: [
      {
        id: 'n1', label: 'North Mosaic', x: 0.48, y: 0.34,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
      {
        id: 'n2', label: 'South Mosaic', x: 0.48, y: 0.66,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
    ],
  },
  {
    id: 3,
    worldId: 1,
    title: 'Mosaic Alignment',
    objective: 'Combine phase rotation with the Amplitude Sluice to match a 1.5x surge.',
    parMoves: 6,
    timeLimit: null,
    moveLimit: null,
    tideConfig: { enabled: false },
    sources: [
      { id: 's1', label: 'Central Surge', x: 0.16, y: 0.50, amplitude: 1.5, phaseDeg: 60, targetId: 't1' },
    ],
    targets: [
      { id: 't1', label: 'Cupola Medallion', x: 0.84, y: 0.50, threshold: 0.2 },
    ],
    nodes: [
      {
        id: 'n1', label: 'Phase Dial', x: 0.44, y: 0.34,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 60, amplitudeMult: 1.0, stepDeg: 30, targetId: 't1',
      },
      {
        id: 'n2', label: 'Amplitude Sluice', x: 0.56, y: 0.66,
        kind: 'amplitude', baseAmp: 1.0, phaseDeg: 240, amplitudeMult: 1.0, minMult: 0.5, maxMult: 2.0, multStep: 0.5, targetId: 't1',
      },
    ],
  },

  // WORLD 2
  {
    id: 4,
    worldId: 2,
    title: 'Narrow Channels',
    objective: 'Achieve precision cancellation (residual <= 0.12) using dual angled dials.',
    parMoves: 6,
    timeLimit: null,
    moveLimit: 12,
    tideConfig: { enabled: false },
    sources: [
      { id: 's1', label: 'Upper Arch', x: 0.16, y: 0.30, amplitude: 1.0, phaseDeg: 30, targetId: 't1' },
      { id: 's2', label: 'Lower Arch', x: 0.16, y: 0.70, amplitude: 1.0, phaseDeg: 150, targetId: 't1' },
    ],
    targets: [
      { id: 't1', label: 'Gallery Fresco', x: 0.84, y: 0.50, threshold: 0.12 },
    ],
    nodes: [
      {
        id: 'n1', label: 'Upper Dial', x: 0.48, y: 0.34,
        kind: 'phase', baseAmp: 0.6, phaseDeg: 90, amplitudeMult: 1.0, stepDeg: 30, targetId: 't1',
      },
      {
        id: 'n2', label: 'Lower Dial', x: 0.48, y: 0.66,
        kind: 'phase', baseAmp: 0.6, phaseDeg: 90, amplitudeMult: 1.0, stepDeg: 30, targetId: 't1',
      },
    ],
  },
  {
    id: 5,
    worldId: 2,
    title: 'Ebb and Flood',
    objective: 'The tide reverses every 10s, shifting incoming phase by 90°. Adapt quickly!',
    parMoves: 5,
    timeLimit: null,
    moveLimit: null,
    tideConfig: { enabled: true, cycleSeconds: 10, ebbPhaseShiftDeg: 90 },
    sources: [
      { id: 's1', label: 'Tidal Canal', x: 0.16, y: 0.50, amplitude: 1.2, phaseDeg: 0, tideAffected: true, targetId: 't1' },
    ],
    targets: [
      { id: 't1', label: 'Cloister Relief', x: 0.84, y: 0.50, threshold: 0.25 },
    ],
    nodes: [
      {
        id: 'n1', label: 'Tidal Regulator', x: 0.50, y: 0.50,
        kind: 'phase', baseAmp: 1.2, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
    ],
  },
  {
    id: 6,
    worldId: 2,
    title: 'Drying Foundations',
    objective: 'Cancel both converging waves before the lime plaster dries in 45 seconds.',
    parMoves: 6,
    timeLimit: 45,
    moveLimit: null,
    tideConfig: { enabled: false },
    sources: [
      { id: 's1', label: 'East Aqueduct', x: 0.16, y: 0.32, amplitude: 1.0, phaseDeg: 45, targetId: 't1' },
      { id: 's2', label: 'West Aqueduct', x: 0.16, y: 0.68, amplitude: 1.0, phaseDeg: 315, targetId: 't1' },
    ],
    targets: [
      { id: 't1', label: 'Lime Foundation', x: 0.84, y: 0.50, threshold: 0.2 },
    ],
    nodes: [
      {
        id: 'n1', label: 'East Mosaic', x: 0.48, y: 0.34,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
      {
        id: 'n2', label: 'West Mosaic', x: 0.48, y: 0.66,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
    ],
  },

  // WORLD 3
  {
    id: 7,
    worldId: 3,
    title: 'Twin Channels',
    objective: 'Calm two separate fresco targets simultaneously.',
    parMoves: 8,
    timeLimit: 65,
    moveLimit: null,
    tideConfig: { enabled: false },
    sources: [
      { id: 's1', label: 'Upper Conduit', x: 0.16, y: 0.30, amplitude: 1.0, phaseDeg: 90, targetId: 't1' },
      { id: 's2', label: 'Lower Conduit', x: 0.16, y: 0.70, amplitude: 1.5, phaseDeg: 180, targetId: 't2' },
    ],
    targets: [
      { id: 't1', label: 'Seraph Fresco', x: 0.84, y: 0.30, threshold: 0.2 },
      { id: 't2', label: 'Cherub Fresco', x: 0.84, y: 0.70, threshold: 0.2 },
    ],
    nodes: [
      {
        id: 'n1', label: 'Upper Dial', x: 0.50, y: 0.30,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
      {
        id: 'n2', label: 'Lower Dial', x: 0.40, y: 0.70,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 90, amplitudeMult: 1.0, stepDeg: 45, targetId: 't2',
      },
      {
        id: 'n3', label: 'Lower Sluice', x: 0.60, y: 0.70,
        kind: 'amplitude', baseAmp: 1.0, phaseDeg: 0, amplitudeMult: 1.0, minMult: 0.5, maxMult: 1.5, multStep: 0.5, targetId: 't2',
      },
    ],
  },
  {
    id: 8,
    worldId: 3,
    title: 'Broken Mosaic',
    objective: 'One upper node is fractured & locked. Use the Central Coupler to balance both targets.',
    parMoves: 7,
    timeLimit: null,
    moveLimit: 14,
    tideConfig: { enabled: false },
    sources: [
      { id: 's1', label: 'North Stream', x: 0.16, y: 0.30, amplitude: 1.0, phaseDeg: 0, targetId: 't1' },
      { id: 's2', label: 'South Stream', x: 0.16, y: 0.70, amplitude: 1.0, phaseDeg: 0, targetId: 't2' },
    ],
    targets: [
      { id: 't1', label: 'North Vault', x: 0.84, y: 0.30, threshold: 0.2 },
      { id: 't2', label: 'South Vault', x: 0.84, y: 0.70, threshold: 0.2 },
    ],
    nodes: [
      {
        id: 'n1', label: 'Fractured Node', x: 0.38, y: 0.26,
        kind: 'phase', baseAmp: 0.5, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, locked: true, targetId: 't1',
      },
      {
        id: 'n2', label: 'Central Coupler', x: 0.48, y: 0.50,
        kind: 'coupler', baseAmp: 1.0, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, targets: ['t1', 't2'],
      },
      {
        id: 'n3', label: 'North Trim Sluice', x: 0.64, y: 0.30,
        kind: 'amplitude', baseAmp: 1.0, phaseDeg: 180, amplitudeMult: 1.0, minMult: 0.5, maxMult: 1.5, multStep: 0.5, targetId: 't1',
      },
    ],
  },
  {
    id: 9,
    worldId: 3,
    title: 'Reversed Reflections',
    objective: 'Full 180° tide inversions strike twin channels. Time your adjustments before plaster sets.',
    parMoves: 6,
    timeLimit: 60,
    moveLimit: null,
    tideConfig: { enabled: true, cycleSeconds: 12, ebbPhaseShiftDeg: 180 },
    sources: [
      { id: 's1', label: 'Mirror North', x: 0.16, y: 0.30, amplitude: 1.0, phaseDeg: 45, tideAffected: true, targetId: 't1' },
      { id: 's2', label: 'Mirror South', x: 0.16, y: 0.70, amplitude: 1.0, phaseDeg: 225, tideAffected: true, targetId: 't2' },
    ],
    targets: [
      { id: 't1', label: 'Apse North', x: 0.84, y: 0.30, threshold: 0.2 },
      { id: 't2', label: 'Apse South', x: 0.84, y: 0.70, threshold: 0.2 },
    ],
    nodes: [
      {
        id: 'n1', label: 'North Reflector', x: 0.50, y: 0.30,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
      {
        id: 'n2', label: 'South Reflector', x: 0.50, y: 0.70,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, targetId: 't2',
      },
    ],
  },

  // WORLD 4
  {
    id: 10,
    worldId: 4,
    title: 'The Final Alignment',
    objective: 'Route the Grand Coupler and twin side dials within 14 moves.',
    parMoves: 9,
    timeLimit: 70,
    moveLimit: 14,
    tideConfig: { enabled: false },
    sources: [
      { id: 's1', label: 'Dome Rib North', x: 0.16, y: 0.30, amplitude: 1.0, phaseDeg: 45, targetId: 't1' },
      { id: 's2', label: 'Dome Rib South', x: 0.16, y: 0.70, amplitude: 1.0, phaseDeg: 315, targetId: 't2' },
    ],
    targets: [
      { id: 't1', label: 'North Drum', x: 0.84, y: 0.30, threshold: 0.35 },
      { id: 't2', label: 'South Drum', x: 0.84, y: 0.70, threshold: 0.35 },
    ],
    nodes: [
      {
        id: 'n1', label: 'Grand Coupler', x: 0.42, y: 0.50,
        kind: 'coupler', baseAmp: 1.0, phaseDeg: 45, amplitudeMult: 1.0, stepDeg: 45, targets: ['t1', 't2'],
      },
      {
        id: 'n2', label: 'North Trimmer', x: 0.62, y: 0.30,
        kind: 'phase', baseAmp: 0.8, phaseDeg: 90, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
      {
        id: 'n3', label: 'South Trimmer', x: 0.62, y: 0.70,
        kind: 'phase', baseAmp: 0.8, phaseDeg: 270, amplitudeMult: 1.0, stepDeg: 45, targetId: 't2',
      },
    ],
  },
  {
    id: 11,
    worldId: 4,
    title: 'The Last Flood',
    objective: 'Rapid 9s tide cycles and dual targets. Stay ahead of the drying lime.',
    parMoves: 7,
    timeLimit: 55,
    moveLimit: 12,
    tideConfig: { enabled: true, cycleSeconds: 9, ebbPhaseShiftDeg: 90 },
    sources: [
      { id: 's1', label: 'Flood Gate N', x: 0.16, y: 0.30, amplitude: 1.2, phaseDeg: 0, tideAffected: true, targetId: 't1' },
      { id: 's2', label: 'Flood Gate S', x: 0.16, y: 0.70, amplitude: 1.2, phaseDeg: 180, tideAffected: true, targetId: 't2' },
    ],
    targets: [
      { id: 't1', label: 'Lantern North', x: 0.84, y: 0.30, threshold: 0.25 },
      { id: 't2', label: 'Lantern South', x: 0.84, y: 0.70, threshold: 0.25 },
    ],
    nodes: [
      {
        id: 'n1', label: 'North Sentinel', x: 0.50, y: 0.30,
        kind: 'phase', baseAmp: 1.2, phaseDeg: 45, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
      {
        id: 'n2', label: 'South Sentinel', x: 0.50, y: 0.70,
        kind: 'phase', baseAmp: 1.2, phaseDeg: 225, amplitudeMult: 1.0, stepDeg: 45, targetId: 't2',
      },
    ],
  },
  {
    id: 12,
    worldId: 4,
    title: 'The Renaissance Masterpiece',
    objective: 'BOSS CHAMBER: Harmonize all three Grand Dome frescoes before the masterpiece dries!',
    parMoves: 10,
    timeLimit: 80,
    moveLimit: null,
    isBoss: true,
    tideConfig: { enabled: true, cycleSeconds: 12, ebbPhaseShiftDeg: 90 },
    sources: [
      { id: 's1', label: 'Oculus North', x: 0.16, y: 0.24, amplitude: 1.0, phaseDeg: 0, tideAffected: true, targetId: 't1' },
      { id: 's2', label: 'Grand Nave', x: 0.16, y: 0.50, amplitude: 1.5, phaseDeg: 90, targetId: 't2' },
      { id: 's3', label: 'Oculus South', x: 0.16, y: 0.76, amplitude: 1.0, phaseDeg: 180, tideAffected: true, targetId: 't3' },
    ],
    targets: [
      { id: 't1', label: 'North Archangel', x: 0.84, y: 0.24, threshold: 0.22 },
      { id: 't2', label: 'Central Creation', x: 0.84, y: 0.50, threshold: 0.22 },
      { id: 't3', label: 'South Archangel', x: 0.84, y: 0.76, threshold: 0.22 },
    ],
    nodes: [
      {
        id: 'n1', label: 'North Dial', x: 0.50, y: 0.24,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 45, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1',
      },
      {
        id: 'n2', label: 'Nave Dial', x: 0.40, y: 0.50,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 0, amplitudeMult: 1.0, stepDeg: 45, targetId: 't2',
      },
      {
        id: 'n3', label: 'Nave Sluice', x: 0.60, y: 0.50,
        kind: 'amplitude', baseAmp: 1.0, phaseDeg: 270, amplitudeMult: 1.0, minMult: 0.5, maxMult: 1.5, multStep: 0.5, targetId: 't2',
      },
      {
        id: 'n4', label: 'South Dial', x: 0.50, y: 0.76,
        kind: 'phase', baseAmp: 1.0, phaseDeg: 90, amplitudeMult: 1.0, stepDeg: 45, targetId: 't3',
      },
    ],
  },
];

export function cloneLevel(level) {
  return JSON.parse(JSON.stringify(level));
}

export function getLevelById(id) {
  const found = LEVELS.find((l) => l.id === id);
  return found ? cloneLevel(found) : cloneLevel(LEVELS[0]);
}

// Deterministic seeded PRNG for Daily Puzzle
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function generateDailyLevel() {
  const key = getTodayKey();
  let seed = 0;
  for (let i = 0; i < key.length; i++) seed = seed * 31 + key.charCodeAt(i);
  const rand = mulberry32(seed);

  const p1 = Math.floor(rand() * 8) * 45;
  const p2 = Math.floor(rand() * 8) * 45;
  const init1 = (p1 + 135) % 360;
  const init2 = (p2 + 90) % 360;

  return {
    id: 'daily',
    worldId: 4,
    mode: 'daily',
    title: `Daily Alignment (${key})`,
    objective: 'Solve today\'s unique harmonic signature before the plaster dries.',
    parMoves: 7,
    timeLimit: 60,
    moveLimit: null,
    tideConfig: { enabled: rand() > 0.4, cycleSeconds: 11, ebbPhaseShiftDeg: 90 },
    sources: [
      { id: 's1', label: 'Daily North', x: 0.16, y: 0.32, amplitude: 1.0, phaseDeg: p1, tideAffected: true, targetId: 't1' },
      { id: 's2', label: 'Daily South', x: 0.16, y: 0.68, amplitude: 1.0, phaseDeg: p2, targetId: 't2' },
    ],
    targets: [
      { id: 't1', label: 'Solar Fresco', x: 0.84, y: 0.32, threshold: 0.22 },
      { id: 't2', label: 'Lunar Fresco', x: 0.84, y: 0.68, threshold: 0.22 },
    ],
    nodes: [
      { id: 'n1', label: 'Solar Dial', x: 0.50, y: 0.32, kind: 'phase', baseAmp: 1.0, phaseDeg: init1, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1' },
      { id: 'n2', label: 'Lunar Dial', x: 0.50, y: 0.68, kind: 'phase', baseAmp: 1.0, phaseDeg: init2, amplitudeMult: 1.0, stepDeg: 45, targetId: 't2' },
    ],
  };
}

export function generateEndlessWave(waveNum = 1) {
  const hasTwoTargets = waveNum >= 3;
  const hasTide = waveNum >= 2;
  const p1 = ((waveNum * 45) % 360);
  const p2 = ((waveNum * 90 + 45) % 360);
  const timeLimit = Math.max(28, 55 - waveNum * 2);

  const sources = [
    { id: 's1', label: 'Surge Alpha', x: 0.16, y: hasTwoTargets ? 0.32 : 0.50, amplitude: 1.0, phaseDeg: p1, tideAffected: hasTide, targetId: 't1' },
  ];
  const targets = [
    { id: 't1', label: 'Sanctuary I', x: 0.84, y: hasTwoTargets ? 0.32 : 0.50, threshold: 0.22 },
  ];
  const nodes = [
    { id: 'n1', label: 'Dial Alpha', x: 0.50, y: hasTwoTargets ? 0.32 : 0.50, kind: 'phase', baseAmp: 1.0, phaseDeg: (p1 + 90) % 360, amplitudeMult: 1.0, stepDeg: 45, targetId: 't1' },
  ];

  if (hasTwoTargets) {
    sources.push({ id: 's2', label: 'Surge Beta', x: 0.16, y: 0.68, amplitude: 1.0, phaseDeg: p2, targetId: 't2' });
    targets.push({ id: 't2', label: 'Sanctuary II', x: 0.84, y: 0.68, threshold: 0.22 });
    nodes.push({ id: 'n2', label: 'Dial Beta', x: 0.50, y: 0.68, kind: 'phase', baseAmp: 1.0, phaseDeg: (p2 + 135) % 360, amplitudeMult: 1.0, stepDeg: 45, targetId: 't2' });
  }

  return {
    id: `endless_${waveNum}`,
    worldId: 4,
    mode: 'endless',
    waveNum,
    title: `Endless Wave ${waveNum}`,
    objective: `Survive Wave ${waveNum} before the lime plaster dries.`,
    parMoves: 6,
    timeLimit,
    moveLimit: null,
    tideConfig: { enabled: hasTide, cycleSeconds: 10, ebbPhaseShiftDeg: 90 },
    sources,
    targets,
    nodes,
  };
}

export function generateModeLevel(mode) {
  if (mode === 'daily') return generateDailyLevel();
  if (mode === 'endless') return generateEndlessWave(1);
  if (mode === 'timetrial') {
    const base = cloneLevel(LEVELS[5]); // Level 6 layout, tighter 30s timer
    base.id = 'timetrial';
    base.mode = 'timetrial';
    base.title = 'Time Trial: Rapid Plaster';
    base.objective = 'Cancel the converging waves in 30 seconds!';
    base.timeLimit = 30;
    return base;
  }
  if (mode === 'perfect') {
    const base = cloneLevel(LEVELS[1]); // Level 2 layout, strict 4 moves
    base.id = 'perfect';
    base.mode = 'perfect';
    base.title = 'Perfect Alignment Trial';
    base.objective = 'Solve with zero wasted moves (Max 6 moves).';
    base.moveLimit = 6;
    return base;
  }
  // practice
  const base = cloneLevel(LEVELS[6]); // Level 7 twin channels, unlimited
  base.id = 'practice';
  base.mode = 'practice';
  base.title = 'Practice Sanctuary';
  base.objective = 'No timer, unlimited moves. Experiment with wave superposition.';
  base.timeLimit = null;
  base.moveLimit = null;
  return base;
}
