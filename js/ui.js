// ==========================================================================
// UI, Menus, 4-World Chapter Map, Collection, Achievements & HUD Manager
// ==========================================================================

import { WORLDS, LEVELS, getTodayKey } from './levels.js';
import {
  MOSAIC_DESIGNS,
  ARCHITECTURAL_BACKGROUNDS,
  ACHIEVEMENTS_LIST,
} from './storage.js';

export class UIManager {
  constructor(saveManager, soundEngine, callbacks) {
    this.save = saveManager;
    this.sound = soundEngine;
    this.cb = callbacks;
    this.toastTimer = null;
    this.hintTimer = null;

    this._bindEvents();
  }

  _bindEvents() {
    // Close panel buttons
    document.querySelectorAll('[data-close-overlay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.playClick();
        this.hideOverlay(btn.dataset.closeOverlay);
      });
    });

    // Intro buttons
    document.getElementById('btnStartFromIntro').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onFinishIntro();
    });
    document.getElementById('btnSkipIntro').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onFinishIntro();
    });

    // Main Menu buttons
    document.getElementById('btnContinue').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onStartLevel(this.save.data.highestUnlockedLevel || 1);
    });
    document.getElementById('btnNewGame').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onStartLevel(1);
    });
    document.getElementById('btnLevelSelect').addEventListener('click', () => {
      this.sound.playClick();
      this.renderChapterMap();
      this.showOverlay('levelSelectOverlay');
    });
    document.getElementById('btnDailyChallenge').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onStartMode('daily');
    });
    document.getElementById('btnExtraModes').addEventListener('click', () => {
      this.sound.playClick();
      this.refreshModesMeta();
      this.showOverlay('modesOverlay');
    });
    document.getElementById('btnCollection').addEventListener('click', () => {
      this.sound.playClick();
      this.renderCollection();
      this.showOverlay('collectionOverlay');
    });
    document.getElementById('btnAchievements').addEventListener('click', () => {
      this.sound.playClick();
      this.renderAchievements();
      this.showOverlay('achievementsOverlay');
    });
    document.getElementById('btnSettings').addEventListener('click', () => {
      this.sound.playClick();
      this.syncSettingsUI();
      this.showOverlay('settingsOverlay');
    });
    document.getElementById('btnHowToPlay').addEventListener('click', () => {
      this.sound.playClick();
      this.showOverlay('howToPlayOverlay');
    });

    // Footer links
    document.getElementById('btnReplayIntro').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onReplayIntro();
    });
    document.getElementById('btnMenuMute').addEventListener('click', () => {
      this.cb.onToggleMute();
    });
    document.getElementById('btnMenuFullscreen').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onToggleFullscreen();
    });

    // Mode launch cards
    document.querySelectorAll('.mode-launch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.playClick();
        this.hideOverlay('modesOverlay');
        this.cb.onStartMode(btn.dataset.launchMode);
      });
    });

    // Settings controls
    const musicSlider = document.getElementById('setMusicVol');
    const sfxSlider = document.getElementById('setSfxVol');
    musicSlider.addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      this.save.data.settings.musicVolume = v;
      document.getElementById('valMusicVol').textContent = `${e.target.value}%`;
      this.sound.setSettings({ musicVolume: v });
      this.save.save();
    });
    sfxSlider.addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      this.save.data.settings.sfxVolume = v;
      document.getElementById('valSfxVol').textContent = `${e.target.value}%`;
      this.sound.setSettings({ sfxVolume: v });
      this.save.save();
    });
    document.getElementById('btnToggleMute').addEventListener('click', () => {
      this.cb.onToggleMute();
    });
    document.getElementById('setQuality').addEventListener('change', (e) => {
      this.save.data.settings.quality = e.target.value;
      this.save.save();
    });
    document.getElementById('btnToggleReducedMotion').addEventListener('click', () => {
      const next = !this.save.data.settings.reducedMotion;
      this.save.data.settings.reducedMotion = next;
      document.body.classList.toggle('reduced-motion', next);
      this.save.save();
      this.syncSettingsUI();
    });
    document.getElementById('btnToggleFullscreen').addEventListener('click', () => {
      this.cb.onToggleFullscreen();
    });
    document.getElementById('btnResetProgress').addEventListener('click', () => {
      if (confirm('Reset all stars, XP, unlocks, and achievements?')) {
        this.save.reset();
        this.refreshMainMenuSummary();
        this.renderChapterMap();
        this.renderCollection();
        this.renderAchievements();
        this.sound.playClick();
      }
    });

    // Gameplay HUD buttons
    document.getElementById('btnHudHint').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onHint();
    });
    document.getElementById('btnHudRestart').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onRestart();
    });
    document.getElementById('btnHudMute').addEventListener('click', () => {
      this.cb.onToggleMute();
    });
    document.getElementById('btnHudPause').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onPause();
    });

    // Pause Modal
    document.getElementById('btnResumeGame').addEventListener('click', () => {
      this.sound.playClick();
      this.cb.onResume();
    });
    document.getElementById('btnPauseRestart').addEventListener('click', () => {
      this.sound.playClick();
      this.hideOverlay('pauseOverlay');
      this.cb.onRestart();
    });
    document.getElementById('btnPauseSettings').addEventListener('click', () => {
      this.sound.playClick();
      this.syncSettingsUI();
      this.showOverlay('settingsOverlay');
    });
    document.getElementById('btnPauseHowTo').addEventListener('click', () => {
      this.sound.playClick();
      this.showOverlay('howToPlayOverlay');
    });
    document.getElementById('btnPauseQuit').addEventListener('click', () => {
      this.sound.playClick();
      this.hideOverlay('pauseOverlay');
      this.cb.onExitToMenu();
    });

    // Win Modal
    document.getElementById('btnNextLevel').addEventListener('click', () => {
      this.sound.playClick();
      this.hideOverlay('winOverlay');
      this.cb.onNextLevel();
    });
    document.getElementById('btnWinReplay').addEventListener('click', () => {
      this.sound.playClick();
      this.hideOverlay('winOverlay');
      this.cb.onRestart();
    });
    document.getElementById('btnWinMenu').addEventListener('click', () => {
      this.sound.playClick();
      this.hideOverlay('winOverlay');
      this.cb.onExitToMenu();
    });

    // Lose Modal
    document.getElementById('btnLoseRetry').addEventListener('click', () => {
      this.sound.playClick();
      this.hideOverlay('loseOverlay');
      this.cb.onRestart();
    });
    document.getElementById('btnLoseMenu').addEventListener('click', () => {
      this.sound.playClick();
      this.hideOverlay('loseOverlay');
      this.cb.onExitToMenu();
    });
  }

  showOverlay(id) {
    document.getElementById(id)?.classList.add('active');
  }

  hideOverlay(id) {
    document.getElementById(id)?.classList.remove('active');
  }

  setHudVisible(visible) {
    document.getElementById('gameHud').classList.toggle('active', visible);
  }

  refreshMainMenuSummary() {
    const d = this.save.data;
    document.getElementById('summaryRank').textContent = this.save.getRank();
    document.getElementById('summaryStars').textContent = `${this.save.getTotalStars()} / 36`;
    document.getElementById('summaryXP').textContent = d.xp.toLocaleString();

    const nextLvl = LEVELS.find((l) => l.id === d.highestUnlockedLevel) || LEVELS[0];
    document.getElementById('continueSubtitle').textContent = `Resume Level ${nextLvl.id}: ${nextLvl.title}`;
    document.getElementById('achCountDesc').textContent = `${d.achievements.length} / ${ACHIEVEMENTS_LIST.length} Unlocked`;

    const today = getTodayKey();
    const dailyDone = d.daily.lastCompletedDate === today;
    document.getElementById('dailySubtitle').textContent = dailyDone
      ? `Completed Today (Streak: ${d.daily.streak})`
      : `Today's harmonic alignment (${today})`;

    this.updateMuteButtons();
  }

  updateMuteButtons() {
    const muted = this.save.data.settings.muted;
    document.getElementById('btnMenuMute').textContent = muted ? 'Sound: OFF' : 'Sound: ON';
    document.getElementById('btnHudMute').textContent = muted ? 'MUTED' : 'AUDIO';
    this.syncSettingsUI();
  }

  syncSettingsUI() {
    const s = this.save.data.settings;
    document.getElementById('setMusicVol').value = Math.round(s.musicVolume * 100);
    document.getElementById('valMusicVol').textContent = `${Math.round(s.musicVolume * 100)}%`;
    document.getElementById('setSfxVol').value = Math.round(s.sfxVolume * 100);
    document.getElementById('valSfxVol').textContent = `${Math.round(s.sfxVolume * 100)}%`;
    document.getElementById('setQuality').value = s.quality;

    const muteBtn = document.getElementById('btnToggleMute');
    muteBtn.textContent = s.muted ? 'ON' : 'OFF';
    muteBtn.classList.toggle('on', s.muted);

    const rmBtn = document.getElementById('btnToggleReducedMotion');
    rmBtn.textContent = s.reducedMotion ? 'ON' : 'OFF';
    rmBtn.classList.toggle('on', s.reducedMotion);

    const fsBtn = document.getElementById('btnToggleFullscreen');
    const isFs = Boolean(document.fullscreenElement);
    fsBtn.textContent = isFs ? 'ON' : 'OFF';
    fsBtn.classList.toggle('on', isFs);
  }

  refreshModesMeta() {
    const d = this.save.data;
    const today = getTodayKey();
    document.getElementById('modeDailyMeta').textContent =
      d.daily.lastCompletedDate === today
        ? `Cleared Today! Streak: ${d.daily.streak}`
        : `Ready • Streak: ${d.daily.streak}`;
    document.getElementById('modeTimeTrialMeta').textContent = `Best Score: ${d.modes.timeTrialBestScore}`;
    document.getElementById('modePerfectMeta').textContent = `Cleared: ${d.modes.perfectClears}`;
    document.getElementById('modeEndlessMeta').textContent = `Best Wave: ${d.modes.endlessBestWave}`;
  }

  renderChapterMap() {
    const grid = document.getElementById('worldsGrid');
    grid.innerHTML = '';
    const highest = this.save.data.highestUnlockedLevel;

    for (const world of WORLDS) {
      const firstId = world.levelIds[0];
      const worldUnlocked = highest >= firstId;
      const worldStars = world.levelIds.reduce(
        (sum, id) => sum + (this.save.data.levels[id]?.stars || 0),
        0
      );

      const card = document.createElement('div');
      card.className = `world-card ${worldUnlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = `
        <div class="world-header">
          <span class="world-num">WORLD ${world.id}</span>
          <span class="world-stars">&#9733; ${worldStars} / 9</span>
        </div>
        <h3 class="world-name">${world.name.replace(/^World [IVX]+:\s*/, '')}</h3>
        <p class="world-desc">${world.desc}</p>
        <div class="world-levels"></div>
      `;

      const listEl = card.querySelector('.world-levels');
      for (const lid of world.levelIds) {
        const lvl = LEVELS.find((l) => l.id === lid);
        const unlocked = lid <= highest;
        const rec = this.save.data.levels[lid];
        const stars = rec?.stars || 0;
        const starStr = [1, 2, 3].map((i) => (i <= stars ? '&#9733;' : '&#9734;')).join('');

        const btn = document.createElement('button');
        btn.className = 'level-node-btn';
        btn.disabled = !unlocked;
        btn.innerHTML = `
          <div>
            <div class="level-node-title">${lid}. ${lvl.title}</div>
            <div class="level-node-meta">${
              rec ? `Best: ${rec.minMoves} moves &bull; ${rec.bestTime.toFixed(1)}s` : unlocked ? 'Ready to Enter' : 'Locked'
            }</div>
          </div>
          <span class="level-node-stars">${starStr}</span>
        `;
        btn.addEventListener('click', () => {
          this.sound.playClick();
          this.hideOverlay('levelSelectOverlay');
          this.cb.onStartLevel(lid);
        });
        listEl.appendChild(btn);
      }

      grid.appendChild(card);
    }
  }

  renderCollection() {
    const mosaicGrid = document.getElementById('mosaicCollectionGrid');
    const bgGrid = document.getElementById('bgCollectionGrid');
    mosaicGrid.innerHTML = '';
    bgGrid.innerHTML = '';

    for (const m of MOSAIC_DESIGNS) {
      const unlocked = this.save.data.unlockedMosaics.includes(m.id);
      const equipped = this.save.data.equippedMosaic === m.id;
      const card = document.createElement('div');
      card.className = `collection-card ${unlocked ? 'unlocked' : 'locked'} ${equipped ? 'equipped' : ''}`;
      card.innerHTML = `
        <div class="swatch-preview" style="background: linear-gradient(135deg, ${m.secondary}, ${m.primary});"></div>
        <h4>${m.name}</h4>
        <p>${m.desc}</p>
        <p><strong>${unlocked ? (equipped ? 'Equipped' : 'Unlocked') : `Unlock: ${m.unlockCondition}`}</strong></p>
      `;
      if (unlocked && !equipped) {
        const btn = document.createElement('button');
        btn.className = 'btn-secondary';
        btn.textContent = 'EQUIP';
        btn.addEventListener('click', () => {
          this.sound.playClick();
          this.save.data.equippedMosaic = m.id;
          this.save.save();
          this.renderCollection();
        });
        card.appendChild(btn);
      }
      mosaicGrid.appendChild(card);
    }

    for (const b of ARCHITECTURAL_BACKGROUNDS) {
      const unlocked = this.save.data.unlockedBackgrounds.includes(b.id);
      const equipped = this.save.data.equippedBackground === b.id;
      const card = document.createElement('div');
      card.className = `collection-card ${unlocked ? 'unlocked' : 'locked'} ${equipped ? 'equipped' : ''}`;
      card.innerHTML = `
        <div class="swatch-preview" style="background: linear-gradient(180deg, ${b.bgTop}, ${b.bgBottom});"></div>
        <h4>${b.name}</h4>
        <p>${b.desc}</p>
        <p><strong>${unlocked ? (equipped ? 'Active Sanctuary' : 'Unlocked') : `Unlock: ${b.unlockCondition}`}</strong></p>
      `;
      if (unlocked && !equipped) {
        const btn = document.createElement('button');
        btn.className = 'btn-secondary';
        btn.textContent = 'EQUIP';
        btn.addEventListener('click', () => {
          this.sound.playClick();
          this.save.data.equippedBackground = b.id;
          this.save.save();
          this.renderCollection();
        });
        card.appendChild(btn);
      }
      bgGrid.appendChild(card);
    }
  }

  renderAchievements() {
    const grid = document.getElementById('achievementsGrid');
    grid.innerHTML = '';
    for (const ach of ACHIEVEMENTS_LIST) {
      const unlocked = this.save.data.achievements.includes(ach.id);
      const card = document.createElement('div');
      card.className = `ach-card ${unlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = `
        <h4>${unlocked ? '&#10022; ' : '&#128274; '}${ach.title}</h4>
        <p>${ach.desc}</p>
      `;
      grid.appendChild(card);
    }
  }

  updateHud(state) {
    const { level, evalResult, tidePhase, tideCountdown, timeRemaining, moves, combo } = state;

    document.getElementById('hudWorldLabel').textContent = level.mode
      ? level.mode.toUpperCase()
      : `WORLD ${level.worldId}`;
    document.getElementById('hudLevelTitle').textContent =
      typeof level.id === 'number' ? `${level.id}. ${level.title}` : level.title;
    document.getElementById('hudObjective').textContent = level.objective;

    const tideEl = document.getElementById('hudTideValue');
    if (level.tideConfig?.enabled) {
      tideEl.textContent = `${tidePhase} (${Math.ceil(tideCountdown)}s)`;
    } else {
      tideEl.textContent = 'STEADY';
    }

    const timerEl = document.getElementById('hudTimerValue');
    const timerPill = document.getElementById('hudTimerPill');
    if (level.timeLimit && typeof timeRemaining === 'number') {
      timerEl.textContent = `${Math.max(0, timeRemaining).toFixed(1)}s`;
      timerPill.classList.toggle('warning', timeRemaining <= 10);
    } else {
      timerEl.textContent = '∞';
      timerPill.classList.remove('warning');
    }

    document.getElementById('hudMovesValue').textContent = level.moveLimit
      ? `${moves} / ${level.moveLimit}`
      : `${moves}`;

    document.getElementById('hudComboValue').textContent = `x${combo.toFixed(1)}`;
    document.getElementById('hudInterferencePct').textContent = `${Math.round(evalResult.avgCancelPct)}% Cancelled`;

    const statusEl = document.getElementById('hudTargetStatus');
    statusEl.textContent = evalResult.allCalm ? 'HARMONIC CALM' : 'UNSTABLE';
    statusEl.classList.toggle('calm', evalResult.allCalm);
  }

  showHint(text) {
    const banner = document.getElementById('hudHintBanner');
    banner.textContent = text;
    banner.classList.add('visible');
    if (this.hintTimer) clearTimeout(this.hintTimer);
    this.hintTimer = setTimeout(() => {
      banner.classList.remove('visible');
    }, 5500);
  }

  showWinModal({ level, stars, score, moves, time, xpGained, rewardNote, hasNext }) {
    document.getElementById('winTitle').textContent =
      level.mode === 'endless' ? `WAVE ${level.waveNum} CLEARED` : 'HARMONY ACHIEVED';
    document.getElementById('winScore').textContent = score.toLocaleString();
    document.getElementById('winMoves').textContent = moves;
    document.getElementById('winTime').textContent = `${time.toFixed(1)}s`;
    document.getElementById('winXP').textContent = `+${xpGained}`;
    document.getElementById('winRewardNote').textContent = rewardNote || '';

    const starEls = document.querySelectorAll('#winStars .star');
    starEls.forEach((el, idx) => el.classList.toggle('lit', idx < stars));

    const nextBtn = document.getElementById('btnNextLevel');
    nextBtn.style.display = hasNext ? 'block' : 'none';
    nextBtn.textContent = level.mode === 'endless' ? 'NEXT WAVE' : 'NEXT CHAMBER';

    this.showOverlay('winOverlay');
  }

  showLoseModal(reason) {
    document.getElementById('loseReason').textContent = reason;
    this.showOverlay('loseOverlay');
  }

  showAchievementToast(ach) {
    if (!ach) return;
    document.getElementById('toastTitle').textContent = ach.title;
    document.getElementById('toastDesc').textContent = ach.desc;
    const toast = document.getElementById('achievementToast');
    toast.classList.add('visible');
    this.sound.playAchievement();
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 4000);
  }
}
