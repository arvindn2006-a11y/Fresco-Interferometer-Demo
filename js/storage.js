// ==========================================================================
// Persistent Save Manager (localStorage)
// ==========================================================================

const STORAGE_KEY = 'plaster_mosaic_renaissance_save_v1';

export const MOSAIC_DESIGNS = [
  {
    id: 'florentine_gold',
    name: 'Florentine Gold',
    desc: 'Classic gilded travertine & lapis lazuli inlay.',
    unlockCondition: 'Default',
    primary: '#d4a84f',
    secondary: '#2a5c8a',
    accent: '#f4efe6',
  },
  {
    id: 'venetian_aqua',
    name: 'Venetian Lagoon',
    desc: 'Iridescent turquoise glass & pearl mosaic.',
    unlockCondition: 'Complete World 1',
    primary: '#66d9e8',
    secondary: '#1d4d5e',
    accent: '#e4fbff',
  },
  {
    id: 'medici_crimson',
    name: 'Medici Porphyry',
    desc: 'Imperial porphyry marble & burnished bronze.',
    unlockCondition: 'Earn 12 Stars',
    primary: '#e8534a',
    secondary: '#521a24',
    accent: '#f4d37e',
  },
  {
    id: 'celestial_obsidian',
    name: 'Celestial Obsidian',
    desc: 'Starlit obsidian slate with pure gold filigree.',
    unlockCondition: 'Complete World 3',
    primary: '#f4d37e',
    secondary: '#181426',
    accent: '#a991ff',
  },
  {
    id: 'grand_renaissance',
    name: 'Masterpiece Aureole',
    desc: 'Radiant prism gold reserved for Grand Dome Masters.',
    unlockCondition: 'Complete Level 12',
    primary: '#ffe79e',
    secondary: '#3a2b14',
    accent: '#48c98a',
  },
];

export const ARCHITECTURAL_BACKGROUNDS = [
  {
    id: 'first_dome',
    name: 'Santa Maria Rotunda',
    desc: 'Warm candlelit travertine dome with golden oculus rays.',
    unlockCondition: 'Default',
    bgTop: '#16111c',
    bgBottom: '#08060c',
    stone: '#282230',
    rayColor: 'rgba(244, 211, 126, 0.08)',
  },
  {
    id: 'flooded_galleries',
    name: 'Submerged Cloister',
    desc: 'Deep lapis waters reflecting moonlit marble arches.',
    unlockCondition: 'Complete World 1',
    bgTop: '#0d1b28',
    bgBottom: '#060a12',
    stone: '#1b2c3b',
    rayColor: 'rgba(102, 217, 232, 0.08)',
  },
  {
    id: 'split_sanctuary',
    name: 'Sistine Twilight',
    desc: 'Twilight violet vault with gilded ribs and incense haze.',
    unlockCondition: 'Complete World 2',
    bgTop: '#1c1224',
    bgBottom: '#09060d',
    stone: '#2d2036',
    rayColor: 'rgba(220, 175, 255, 0.07)',
  },
  {
    id: 'grand_dome',
    name: 'Grand Renaissance Dome',
    desc: 'Imperial gold-coffered basilica bathed in divine sunlight.',
    unlockCondition: 'Complete World 3',
    bgTop: '#241a10',
    bgBottom: '#0b0805',
    stone: '#382a1a',
    rayColor: 'rgba(255, 224, 140, 0.11)',
  },
];

export const ACHIEVEMENTS_LIST = [
  { id: 'first_calm', title: 'First Resonance', desc: 'Complete Level 1: The Awakening.' },
  { id: 'world1_clear', title: 'Dome Initiate', desc: 'Complete all chambers in World 1.' },
  { id: 'tide_tamer', title: 'Tide Tamer', desc: 'Master a level with Tide Reversal active.' },
  { id: 'beat_plaster', title: 'Race the Lime', desc: 'Complete a timed drying-plaster level.' },
  { id: 'perfect_3star', title: 'Flawless Geometry', desc: 'Earn a 3-star rating on any level.' },
  { id: 'combo_master', title: 'Harmonic Maestro', desc: 'Reach a x2.5 Combo Multiplier during gameplay.' },
  { id: 'daily_solver', title: 'Daily Architect', desc: 'Complete a Daily Challenge puzzle.' },
  { id: 'endless_5', title: 'Relentless Current', desc: 'Reach Wave 5 in Endless Mode.' },
  { id: 'star_collector', title: 'Gilded Patron', desc: 'Collect at least 24 total Stars.' },
  { id: 'grand_master', title: 'The Renaissance Code', desc: 'Complete Level 12: The Renaissance Masterpiece.' },
];

function defaultSave() {
  return {
    highestUnlockedLevel: 1,
    levels: {}, // { [id]: { stars, bestTime, minMoves, bestScore } }
    xp: 0,
    unlockedMosaics: ['florentine_gold'],
    equippedMosaic: 'florentine_gold',
    unlockedBackgrounds: ['first_dome'],
    equippedBackground: 'first_dome',
    achievements: [],
    daily: {
      lastCompletedDate: null,
      streak: 0,
    },
    modes: {
      timeTrialBestScore: 0,
      perfectClears: 0,
      endlessBestWave: 0,
    },
    settings: {
      musicVolume: 0.7,
      sfxVolume: 0.85,
      muted: false,
      quality: 'high',
      reducedMotion: false,
    },
  };
}

export class SaveManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      const base = defaultSave();
      return {
        ...base,
        ...parsed,
        daily: { ...base.daily, ...(parsed.daily || {}) },
        modes: { ...base.modes, ...(parsed.modes || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
      };
    } catch {
      return defaultSave();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }

  reset() {
    const settings = { ...this.data.settings };
    this.data = defaultSave();
    this.data.settings = settings;
    this.save();
  }

  getTotalStars() {
    return Object.values(this.data.levels).reduce((sum, l) => sum + (l.stars || 0), 0);
  }

  getRank() {
    const xp = this.data.xp;
    if (xp >= 5000) return 'Renaissance Maestro';
    if (xp >= 2800) return 'Dome Architect';
    if (xp >= 1400) return 'Master Mason';
    if (xp >= 500) return 'Fresco Artisan';
    return 'Apprentice';
  }

  unlockAchievement(id) {
    if (!this.data.achievements.includes(id)) {
      this.data.achievements.push(id);
      this.save();
      return ACHIEVEMENTS_LIST.find((a) => a.id === id) || null;
    }
    return null;
  }

  checkUnlocks() {
    const newlyUnlocked = [];
    const stars = this.getTotalStars();
    const lv = this.data.levels;

    const unlockMosaic = (id) => {
      if (!this.data.unlockedMosaics.includes(id)) {
        this.data.unlockedMosaics.push(id);
        newlyUnlocked.push(`Mosaic: ${MOSAIC_DESIGNS.find((m) => m.id === id)?.name}`);
      }
    };
    const unlockBg = (id) => {
      if (!this.data.unlockedBackgrounds.includes(id)) {
        this.data.unlockedBackgrounds.push(id);
        newlyUnlocked.push(`Sanctuary: ${ARCHITECTURAL_BACKGROUNDS.find((b) => b.id === id)?.name}`);
      }
    };

    if (lv[3]) {
      unlockMosaic('venetian_aqua');
      unlockBg('flooded_galleries');
    }
    if (stars >= 12) {
      unlockMosaic('medici_crimson');
    }
    if (lv[6]) {
      unlockBg('split_sanctuary');
    }
    if (lv[9]) {
      unlockMosaic('celestial_obsidian');
      unlockBg('grand_dome');
    }
    if (lv[12]) {
      unlockMosaic('grand_renaissance');
    }
    if (stars >= 24) {
      this.unlockAchievement('star_collector');
    }

    this.save();
    return newlyUnlocked;
  }

  recordLevelWin(levelId, { stars, time, moves, score, xpGained }) {
    const prev = this.data.levels[levelId] || { stars: 0, bestTime: Infinity, minMoves: Infinity, bestScore: 0 };
    this.data.levels[levelId] = {
      stars: Math.max(prev.stars, stars),
      bestTime: Math.min(prev.bestTime, time),
      minMoves: Math.min(prev.minMoves, moves),
      bestScore: Math.max(prev.bestScore, score),
    };
    if (levelId >= this.data.highestUnlockedLevel && levelId < 12) {
      this.data.highestUnlockedLevel = levelId + 1;
    }
    this.data.xp += xpGained;
    this.save();
  }
}
