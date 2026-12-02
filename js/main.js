// ==========================================================================
// PLASTER MOSAIC: THE RENAISSANCE CODE — Main Game Controller
// ==========================================================================

import { SoundEngine } from './audio.js';
import { SaveManager } from './storage.js';
import { evaluateInterference, computeBestHint, normalizeDeg } from './physics.js';
import {
  getLevelById,
  generateModeLevel,
  generateEndlessWave,
  getTodayKey,
} from './levels.js';
import { GameRenderer } from './renderer.js';
import { UIManager } from './ui.js';

class PlasterMosaicGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.oscCanvas = document.getElementById('oscilloscopeCanvas');
    this.save = new SaveManager();
    this.sound = new SoundEngine();
    this.renderer = new GameRenderer(this.canvas, this.oscCanvas);

    this.state = 'INTRO'; // INTRO | MENU | PLAYING | PAUSED | WIN | LOSE
    this.totalTime = 0;
    this.introTime = 0;
    this.introStage = 0;
    this.introTimers = [];

    // Gameplay state
    this.level = null;
    this.evalResult = null;
    this.selectedNodeId = null;
    this.hoveredNodeId = null;
    this.hintNodeId = null;
    this.moves = 0;
    this.elapsedLevelTime = 0;
    this.timeRemaining = null;
    this.tidePhase = 'FLOOD';
    this.tideCountdown = 0;
    this.combo = 1.0;
    this.calmHoldTimer = 0;

    this.ui = new UIManager(this.save, this.sound, {
      onFinishIntro: () => this.finishIntro(),
      onReplayIntro: () => this.startIntro(),
      onStartLevel: (id) => this.startLevel(id),
      onStartMode: (mode) => this.startMode(mode),
      onRestart: () => this.restartCurrentLevel(),
      onNextLevel: () => this.advanceNextLevel(),
      onPause: () => this.pauseGame(),
      onResume: () => this.resumeGame(),
      onExitToMenu: () => this.exitToMenu(),
      onHint: () => this.triggerHint(),
      onToggleMute: () => this.toggleMute(),
      onToggleFullscreen: () => this.toggleFullscreen(),
    });

    this._applyInitialSettings();
    this._bindGlobalInputs();
    this.startIntro();

    this.lastFrame = performance.now();
    requestAnimationFrame((now) => this.loop(now));
  }

  _applyInitialSettings() {
    const s = this.save.data.settings;
    this.sound.setSettings(s);
    document.body.classList.toggle('reduced-motion', Boolean(s.reducedMotion));
    this.ui.refreshMainMenuSummary();
  }

  _unlockAudioOnFirstGesture = () => {
    if (!this.sound.unlocked) {
      this.sound.unlock();
      document.getElementById('audioUnlockHint')?.classList.add('hidden');
      if (this.state === 'INTRO') {
        this.sound.playIntroAtmosphere();
      } else {
        this.sound.startAmbientMusic();
      }
    }
  };

  _bindGlobalInputs() {
    window.addEventListener('resize', () => this.renderer.resize());
    window.addEventListener('pointerdown', this._unlockAudioOnFirstGesture, { once: false });
    window.addEventListener('keydown', this._unlockAudioOnFirstGesture, { once: false });

    document.addEventListener('fullscreenchange', () => this.ui.syncSettingsUI());

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.state !== 'PLAYING' || !this.level) return;
      const node = this._hitTestNode(e.clientX, e.clientY);
      this.hoveredNodeId = node ? node.id : null;
      this.canvas.style.cursor = node && !node.locked ? 'pointer' : 'default';
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.state !== 'PLAYING' || !this.level) return;
      const node = this._hitTestNode(e.clientX, e.clientY);
      if (node) {
        this.selectedNodeId = node.id;
        if (!node.locked) {
          const reverse = e.button === 2 || e.shiftKey;
          this._adjustNode(node, reverse ? -1 : 1);
        }
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => {
      if (this.state === 'PLAYING') e.preventDefault();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.toggleMute();
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        this.toggleFullscreen();
        return;
      }

      if (this.state === 'INTRO') {
        if (e.key === 'Escape' || e.key === ' ') {
          e.preventDefault();
          this.finishIntro();
        }
        return;
      }

      if (this.state === 'PLAYING') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          this.pauseGame();
        } else if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          this.restartCurrentLevel();
        } else if (e.key === 'h' || e.key === 'H') {
          e.preventDefault();
          this.triggerHint();
        } else if (e.key === 'Tab' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          this._cycleSelectedNode(e.key === 'ArrowUp' || e.shiftKey ? -1 : 1);
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'e' || e.key === 'E') {
          e.preventDefault();
          const node = this._getSelectedNode();
          if (node && !node.locked) this._adjustNode(node, 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'q' || e.key === 'Q') {
          e.preventDefault();
          const node = this._getSelectedNode();
          if (node && !node.locked) this._adjustNode(node, -1);
        }
      } else if (this.state === 'PAUSED') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          this.resumeGame();
        }
      }
    });
  }

  // ========================================================================
  // CINEMATIC INTRO SEQUENCE
  // ========================================================================
  startIntro() {
    this._clearIntroTimers();
    this.state = 'INTRO';
    this.introTime = 0;
    this.ui.setHudVisible(false);
    this.ui.hideOverlay('mainMenuOverlay');
    this.ui.showOverlay('introOverlay');

    const brandWrap = document.getElementById('introBrand');
    const brandText = document.getElementById('brandText');
    const titleBlock = document.getElementById('introTitleBlock');

    brandWrap.classList.remove('visible', 'fade-out');
    titleBlock.classList.remove('visible');

    // Build per-letter spans for "AN ARVIND ORIGINAL"
    const phrase = 'AN ARVIND ORIGINAL';
    brandText.innerHTML = '';
    const letters = [];
    for (const ch of phrase) {
      const span = document.createElement('span');
      span.className = ch === ' ' ? 'brand-letter space' : 'brand-letter';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      brandText.appendChild(span);
      letters.push(span);
    }

    const reduced = this.save.data.settings.reducedMotion;
    const tScale = reduced ? 0.25 : 1;

    this.introTimers.push(setTimeout(() => {
      brandWrap.classList.add('visible');
      if (this.sound.unlocked) this.sound.playIntroAtmosphere();
      letters.forEach((el, idx) => {
        this.introTimers.push(setTimeout(() => {
          el.classList.add('lit');
        }, idx * 75 * tScale));
      });
    }, 500 * tScale));

    this.introTimers.push(setTimeout(() => {
      brandWrap.classList.add('fade-out');
    }, 3400 * tScale));

    this.introTimers.push(setTimeout(() => {
      titleBlock.classList.add('visible');
      if (this.sound.unlocked) this.sound.playIntroImpact();
    }, 4500 * tScale));
  }

  _clearIntroTimers() {
    for (const t of this.introTimers) clearTimeout(t);
    this.introTimers = [];
  }

  finishIntro() {
    this._clearIntroTimers();
    this.ui.hideOverlay('introOverlay');
    this.state = 'MENU';
    this.ui.refreshMainMenuSummary();
    this.ui.showOverlay('mainMenuOverlay');
    if (this.sound.unlocked) this.sound.startAmbientMusic();
  }

  // ========================================================================
  // LEVEL & MODE LAUNCHING
  // ========================================================================
  startLevel(levelId) {
    this._loadLevelObject(getLevelById(levelId));
  }

  startMode(mode) {
    this._loadLevelObject(generateModeLevel(mode));
  }

  _loadLevelObject(levelObj) {
    this.level = levelObj;
    this.state = 'PLAYING';
    this.moves = 0;
    this.elapsedLevelTime = 0;
    this.timeRemaining = levelObj.timeLimit ?? null;
    this.tidePhase = 'FLOOD';
    this.tideCountdown = levelObj.tideConfig?.enabled ? levelObj.tideConfig.cycleSeconds : 0;
    this.combo = 1.0;
    this.calmHoldTimer = 0;
    this.hintNodeId = null;

    const firstUnlocked = this.level.nodes.find((n) => !n.locked);
    this.selectedNodeId = firstUnlocked ? firstUnlocked.id : null;

    this.ui.hideOverlay('mainMenuOverlay');
    this.ui.hideOverlay('levelSelectOverlay');
    this.ui.hideOverlay('modesOverlay');
    this.ui.hideOverlay('winOverlay');
    this.ui.hideOverlay('loseOverlay');
    this.ui.hideOverlay('pauseOverlay');
    this.ui.setHudVisible(true);

    this.evalResult = evaluateInterference(this.level, this.tidePhase);
    this.ui.updateHud(this._hudSnapshot());
    if (this.sound.unlocked) this.sound.startAmbientMusic();
  }

  restartCurrentLevel() {
    if (!this.level) return;
    if (this.level.mode === 'endless') {
      this._loadLevelObject(generateEndlessWave(this.level.waveNum || 1));
    } else if (this.level.mode) {
      this._loadLevelObject(generateModeLevel(this.level.mode));
    } else {
      this._loadLevelObject(getLevelById(this.level.id));
    }
  }

  advanceNextLevel() {
    if (!this.level) return;
    if (this.level.mode === 'endless') {
      this._loadLevelObject(generateEndlessWave((this.level.waveNum || 1) + 1));
    } else if (typeof this.level.id === 'number' && this.level.id < 12) {
      this.startLevel(this.level.id + 1);
    } else {
      this.exitToMenu();
    }
  }

  pauseGame() {
    if (this.state !== 'PLAYING') return;
    this.state = 'PAUSED';
    this.ui.showOverlay('pauseOverlay');
  }

  resumeGame() {
    if (this.state !== 'PAUSED') return;
    this.ui.hideOverlay('pauseOverlay');
    this.state = 'PLAYING';
  }

  exitToMenu() {
    this.state = 'MENU';
    this.level = null;
    this.ui.setHudVisible(false);
    this.ui.refreshMainMenuSummary();
    this.ui.showOverlay('mainMenuOverlay');
  }

  // ========================================================================
  // NODE INTERACTION & WAVE ADJUSTMENT
  // ========================================================================
  _hitTestNode(clientX, clientY) {
    if (!this.level) return null;
    const hitRadius = 40;
    for (const node of this.level.nodes) {
      const nx = node.x * this.renderer.width;
      const ny = node.y * this.renderer.height;
      if (Math.hypot(clientX - nx, clientY - ny) <= hitRadius) {
        return node;
      }
    }
    return null;
  }

  _getSelectedNode() {
    if (!this.level) return null;
    return this.level.nodes.find((n) => n.id === this.selectedNodeId) || null;
  }

  _cycleSelectedNode(dir = 1) {
    if (!this.level) return;
    const unlocked = this.level.nodes.filter((n) => !n.locked);
    if (!unlocked.length) return;
    const idx = unlocked.findIndex((n) => n.id === this.selectedNodeId);
    const nextIdx = (idx + dir + unlocked.length) % unlocked.length;
    this.selectedNodeId = unlocked[nextIdx].id;
    this.sound.playClick();
  }

  _adjustNode(node, dir = 1) {
    if (this.state !== 'PLAYING' || !node || node.locked) return;
    const prevRes = this.evalResult.totalResAmp;

    if (node.kind === 'amplitude') {
      const step = node.multStep ?? 0.5;
      const minM = node.minMult ?? 0.5;
      const maxM = node.maxMult ?? 2.0;
      const rangeCount = Math.round((maxM - minM) / step) + 1;
      const curIdx = Math.round((node.amplitudeMult - minM) / step);
      const nextIdx = (curIdx + dir + rangeCount) % rangeCount;
      node.amplitudeMult = Math.round((minM + nextIdx * step) * 100) / 100;
    } else {
      const step = node.stepDeg || 45;
      node.phaseDeg = normalizeDeg(node.phaseDeg + dir * step);
    }

    this.moves += 1;
    this.hintNodeId = null;
    this.evalResult = evaluateInterference(this.level, this.tidePhase);

    const improved = this.evalResult.totalResAmp < prevRes - 0.02;
    if (improved) {
      this.combo = Math.min(3.0, Math.round((this.combo + 0.25) * 100) / 100);
      this.renderer.spawnBurst(node.x, node.y, '#66d9e8', 10);
      if (this.combo >= 2.5) {
        const ach = this.save.unlockAchievement('combo_master');
        if (ach) this.ui.showAchievementToast(ach);
      }
    } else {
      this.combo = Math.max(1.0, Math.round((this.combo - 0.25) * 100) / 100);
    }

    this.sound.playRotate(improved);
    this.ui.updateHud(this._hudSnapshot());

    // Check move limit failure (only if not solved on this move)
    if (this.level.moveLimit && this.moves >= this.level.moveLimit && !this.evalResult.allCalm) {
      this._triggerLose('You exhausted the maximum allowed mosaic moves before calming the waters.');
    }
  }

  triggerHint() {
    if (this.state !== 'PLAYING' || !this.level) return;
    const hint = computeBestHint(this.level, this.tidePhase);
    if (typeof hint === 'string') {
      this.ui.showHint(hint);
    } else {
      this.hintNodeId = hint.nodeId;
      this.ui.showHint(hint.text);
    }
  }

  // ========================================================================
  // WIN / LOSE & PROGRESSION
  // ========================================================================
  _triggerWin() {
    if (this.state !== 'PLAYING') return;
    this.state = 'WIN';
    this.sound.playWin();

    for (const t of this.level.targets) {
      this.renderer.spawnBurst(t.x, t.y, '#f4d37e', 42);
    }

    // Calculate stars (1-3)
    const par = this.level.parMoves || 6;
    let stars = 1;
    if (this.moves <= par + 3) stars = 2;
    if (this.moves <= par) stars = 3;

    const baseScore = Math.round((1000 + stars * 400) * this.combo - this.moves * 25);
    const score = Math.max(250, baseScore);
    const xpGained = 120 + stars * 60;

    let rewardNote = '';

    if (typeof this.level.id === 'number') {
      this.save.recordLevelWin(this.level.id, {
        stars,
        time: this.elapsedLevelTime,
        moves: this.moves,
        score,
        xpGained,
      });

      if (this.level.id === 1) {
        const a = this.save.unlockAchievement('first_calm');
        if (a) this.ui.showAchievementToast(a);
      }
      if (this.level.id === 3) {
        const a = this.save.unlockAchievement('world1_clear');
        if (a) this.ui.showAchievementToast(a);
      }
      if (this.level.id === 12) {
        const a = this.save.unlockAchievement('grand_master');
        if (a) this.ui.showAchievementToast(a);
      }
    } else {
      this.save.data.xp += xpGained;
      if (this.level.mode === 'daily') {
        const today = getTodayKey();
        if (this.save.data.daily.lastCompletedDate !== today) {
          this.save.data.daily.streak += 1;
          this.save.data.daily.lastCompletedDate = today;
        }
        const a = this.save.unlockAchievement('daily_solver');
        if (a) this.ui.showAchievementToast(a);
      } else if (this.level.mode === 'timetrial') {
        this.save.data.modes.timeTrialBestScore = Math.max(this.save.data.modes.timeTrialBestScore, score);
      } else if (this.level.mode === 'perfect') {
        this.save.data.modes.perfectClears += 1;
      } else if (this.level.mode === 'endless') {
        const w = this.level.waveNum || 1;
        this.save.data.modes.endlessBestWave = Math.max(this.save.data.modes.endlessBestWave, w);
        if (w >= 5) {
          const a = this.save.unlockAchievement('endless_5');
          if (a) this.ui.showAchievementToast(a);
        }
      }
      this.save.save();
    }

    if (this.level.tideConfig?.enabled) {
      const a = this.save.unlockAchievement('tide_tamer');
      if (a) this.ui.showAchievementToast(a);
    }
    if (this.level.timeLimit) {
      const a = this.save.unlockAchievement('beat_plaster');
      if (a) this.ui.showAchievementToast(a);
    }
    if (stars === 3) {
      const a = this.save.unlockAchievement('perfect_3star');
      if (a) this.ui.showAchievementToast(a);
    }

    const newUnlocks = this.save.checkUnlocks();
    if (newUnlocks.length) {
      rewardNote = `Unlocked: ${newUnlocks.join(' • ')}`;
    }

    const hasNext =
      this.level.mode === 'endless' ||
      (typeof this.level.id === 'number' && this.level.id < 12);

    this.ui.showWinModal({
      level: this.level,
      stars,
      score,
      moves: this.moves,
      time: this.elapsedLevelTime,
      xpGained,
      rewardNote,
      hasNext,
    });
  }

  _triggerLose(reason) {
    if (this.state !== 'PLAYING') return;
    this.state = 'LOSE';
    this.sound.playLose();
    this.ui.showLoseModal(reason);
  }

  // ========================================================================
  // AUDIO & FULLSCREEN HELPERS
  // ========================================================================
  toggleMute() {
    this.save.data.settings.muted = !this.save.data.settings.muted;
    this.sound.setSettings({ muted: this.save.data.settings.muted });
    this.save.save();
    this.ui.updateMuteButtons();
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  _hudSnapshot() {
    return {
      level: this.level,
      evalResult: this.evalResult,
      tidePhase: this.tidePhase,
      tideCountdown: this.tideCountdown,
      timeRemaining: this.timeRemaining,
      moves: this.moves,
      combo: this.combo,
    };
  }

  // ========================================================================
  // MAIN 60 FPS GAME LOOP
  // ========================================================================
  loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    this.totalTime += dt;

    const settings = this.save.data.settings;
    this.renderer.updateParticles(dt, settings.reducedMotion);

    if (this.state === 'INTRO') {
      this.introTime += dt;
      this.renderer.renderIntro(this.introTime, settings.reducedMotion);
    } else if (this.state === 'MENU') {
      this.renderer.renderMenuBackground(
        this.totalTime,
        this.save.data.equippedBackground,
        settings.quality
      );
    } else if (this.state === 'PLAYING' || this.state === 'PAUSED' || this.state === 'WIN' || this.state === 'LOSE') {
      if (this.state === 'PLAYING' && this.level) {
        this.elapsedLevelTime += dt;

        // Lime plaster timer
        if (this.level.timeLimit && typeof this.timeRemaining === 'number') {
          this.timeRemaining -= dt;
          if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this._triggerLose('The lime plaster dried before the destructive ripples were neutralized.');
          }
        }

        // Tide reversal cycle
        if (this.level.tideConfig?.enabled) {
          this.tideCountdown -= dt;
          if (this.tideCountdown <= 0) {
            this.tidePhase = this.tidePhase === 'FLOOD' ? 'EBB' : 'FLOOD';
            this.tideCountdown = this.level.tideConfig.cycleSeconds;
            this.sound.playTideReversal();
            this.evalResult = evaluateInterference(this.level, this.tidePhase);
          }
        }

        // Win stabilization check
        if (this.evalResult?.allCalm) {
          this.calmHoldTimer += dt;
          if (this.calmHoldTimer >= 0.45) {
            this._triggerWin();
          }
        } else {
          this.calmHoldTimer = 0;
        }

        if (this.state === 'PLAYING') {
          this.ui.updateHud(this._hudSnapshot());
        }
      }

      if (this.level && this.evalResult) {
        this.renderer.renderGameplay({
          level: this.level,
          evalResult: this.evalResult,
          time: this.totalTime,
          tidePhase: this.tidePhase,
          selectedNodeId: this.selectedNodeId,
          hoveredNodeId: this.hoveredNodeId,
          hintNodeId: this.hintNodeId,
          timeRemaining: this.timeRemaining,
          equippedMosaicId: this.save.data.equippedMosaic,
          equippedBgId: this.save.data.equippedBackground,
          quality: settings.quality,
        });
        this.renderer.renderOscilloscope(this.evalResult, this.totalTime);
      }
    }

    requestAnimationFrame((t) => this.loop(t));
  }
}

function initGame() {
  if (!window.__plasterMosaicGame) {
    window.__plasterMosaicGame = new PlasterMosaicGame();
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
