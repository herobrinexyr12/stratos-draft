import { CHAMP_BY_ID } from '../data/champions.js';

/**
 * Official 20-step LCS/LCK Tournament Draft sequence.
 * Side: 'BLUE' | 'RED', Action: 'BAN' | 'PICK', Phase: 1..4
 */
export const DRAFT_SEQUENCE = [
  // Ban Phase 1 (6)
  { index: 0, side: 'BLUE', action: 'BAN', slot: 0, phase: 'BAN PHASE 1' },
  { index: 1, side: 'RED', action: 'BAN', slot: 0, phase: 'BAN PHASE 1' },
  { index: 2, side: 'BLUE', action: 'BAN', slot: 1, phase: 'BAN PHASE 1' },
  { index: 3, side: 'RED', action: 'BAN', slot: 1, phase: 'BAN PHASE 1' },
  { index: 4, side: 'BLUE', action: 'BAN', slot: 2, phase: 'BAN PHASE 1' },
  { index: 5, side: 'RED', action: 'BAN', slot: 2, phase: 'BAN PHASE 1' },
  // Pick Phase 1 (6)
  { index: 6, side: 'BLUE', action: 'PICK', slot: 0, phase: 'PICK PHASE 1' },
  { index: 7, side: 'RED', action: 'PICK', slot: 0, phase: 'PICK PHASE 1' },
  { index: 8, side: 'RED', action: 'PICK', slot: 1, phase: 'PICK PHASE 1' },
  { index: 9, side: 'BLUE', action: 'PICK', slot: 1, phase: 'PICK PHASE 1' },
  { index: 10, side: 'BLUE', action: 'PICK', slot: 2, phase: 'PICK PHASE 1' },
  { index: 11, side: 'RED', action: 'PICK', slot: 2, phase: 'PICK PHASE 1' },
  // Ban Phase 2 (4)
  { index: 12, side: 'RED', action: 'BAN', slot: 3, phase: 'BAN PHASE 2' },
  { index: 13, side: 'BLUE', action: 'BAN', slot: 3, phase: 'BAN PHASE 2' },
  { index: 14, side: 'RED', action: 'BAN', slot: 4, phase: 'BAN PHASE 2' },
  { index: 15, side: 'BLUE', action: 'BAN', slot: 4, phase: 'BAN PHASE 2' },
  // Pick Phase 2 (4)
  { index: 16, side: 'RED', action: 'PICK', slot: 3, phase: 'PICK PHASE 2' },
  { index: 17, side: 'BLUE', action: 'PICK', slot: 3, phase: 'PICK PHASE 2' },
  { index: 18, side: 'BLUE', action: 'PICK', slot: 4, phase: 'PICK PHASE 2' },
  { index: 19, side: 'RED', action: 'PICK', slot: 4, phase: 'PICK PHASE 2' }
];

function createEmptyGame() {
  return {
    blueBans: [null, null, null, null, null],
    redBans: [null, null, null, null, null],
    bluePicks: [null, null, null, null, null],
    redPicks: [null, null, null, null, null],
    history: [], // stack of { stepIndex, champId }
    winner: null
  };
}

/**
 * Deterministic Bo5 Fearless Draft State Machine.
 * Supports Hard Fearless rules (all champions picked in prior games of the series
 * are locked out for both teams in subsequent games).
 */
export class FearlessDraftEngine {
  constructor({ fearlessEnabled = true, maxGames = 5 } = {}) {
    this.fearlessEnabled = fearlessEnabled;
    this.maxGames = maxGames;
    this.resetSeries();
  }

  resetSeries() {
    this.games = [createEmptyGame()];
    this.activeGameIndex = 0;
  }

  get activeGame() {
    return this.games[this.activeGameIndex];
  }

  get currentStepIndex() {
    return this.activeGame.history.length;
  }

  get isDraftComplete() {
    return this.currentStepIndex >= DRAFT_SEQUENCE.length;
  }

  get currentStep() {
    if (this.isDraftComplete) return null;
    return DRAFT_SEQUENCE[this.currentStepIndex];
  }

  /**
   * Returns Map<champId, gameNumber (1-based)> for all champions locked out
   * by Hard Fearless Draft from earlier games in the Bo5 series.
   */
  getFearlessLockedMap(upToGameIndex = this.activeGameIndex) {
    const locked = new Map();
    if (!this.fearlessEnabled) return locked;
    for (let g = 0; g < upToGameIndex; g++) {
      const game = this.games[g];
      if (!game) continue;
      for (const cid of [...game.bluePicks, ...game.redPicks]) {
        if (cid && !locked.has(cid)) {
          locked.set(cid, g + 1);
        }
      }
    }
    return locked;
  }

  /**
   * Returns Set<champId> already banned or picked in the active game.
   */
  getActiveUsedSet() {
    const g = this.activeGame;
    return new Set([...g.blueBans, ...g.redBans, ...g.bluePicks, ...g.redPicks].filter(Boolean));
  }

  canSelect(champId) {
    if (this.isDraftComplete) return { ok: false, reason: 'Draft complete' };
    if (!CHAMP_BY_ID[champId]) return { ok: false, reason: 'Unknown champion' };
    if (this.getActiveUsedSet().has(champId)) {
      return { ok: false, reason: 'Already banned or picked in this game' };
    }
    const lockedMap = this.getFearlessLockedMap();
    if (lockedMap.has(champId)) {
      return { ok: false, reason: `Fearless Locked (Played in Game ${lockedMap.get(champId)})` };
    }
    return { ok: true };
  }

  selectChampion(champId) {
    const check = this.canSelect(champId);
    if (!check.ok) return check;

    const step = this.currentStep;
    const g = this.activeGame;
    if (step.action === 'BAN') {
      if (step.side === 'BLUE') g.blueBans[step.slot] = champId;
      else g.redBans[step.slot] = champId;
    } else {
      if (step.side === 'BLUE') g.bluePicks[step.slot] = champId;
      else g.redPicks[step.slot] = champId;
    }
    g.history.push({ stepIndex: step.index, champId });
    return { ok: true, step, champId };
  }

  undoLast() {
    const g = this.activeGame;
    if (g.history.length === 0) return false;
    const last = g.history.pop();
    const step = DRAFT_SEQUENCE[last.stepIndex];
    if (step.action === 'BAN') {
      if (step.side === 'BLUE') g.blueBans[step.slot] = null;
      else g.redBans[step.slot] = null;
    } else {
      if (step.side === 'BLUE') g.bluePicks[step.slot] = null;
      else g.redPicks[step.slot] = null;
    }
    return true;
  }

  resetActiveGame() {
    this.games[this.activeGameIndex] = createEmptyGame();
  }

  lockGameAndAdvance(winner = 'BLUE') {
    if (!this.isDraftComplete) {
      return { ok: false, reason: 'Finish all 20 draft steps before advancing to the next game' };
    }
    this.activeGame.winner = winner;
    if (this.activeGameIndex + 1 < this.maxGames) {
      if (!this.games[this.activeGameIndex + 1]) {
        this.games.push(createEmptyGame());
      }
      this.activeGameIndex += 1;
      return { ok: true, newGameNumber: this.activeGameIndex + 1 };
    }
    return { ok: false, reason: 'Bo5 series limit (5 games) reached' };
  }

  switchGame(index) {
    if (index >= 0 && index < this.games.length) {
      this.activeGameIndex = index;
      return true;
    }
    return false;
  }

  loadPreset(preset) {
    this.games = preset.games.map((pg) => {
      const g = createEmptyGame();
      g.blueBans = [...pg.blueBans];
      g.redBans = [...pg.redBans];
      g.bluePicks = [...pg.bluePicks];
      g.redPicks = [...pg.redPicks];
      g.winner = pg.winner;
      // Populate 20-step history so draft counts as complete
      g.history = DRAFT_SEQUENCE.map((step) => {
        const cid = step.action === 'BAN'
          ? (step.side === 'BLUE' ? g.blueBans[step.slot] : g.redBans[step.slot])
          : (step.side === 'BLUE' ? g.bluePicks[step.slot] : g.redPicks[step.slot]);
        return { stepIndex: step.index, champId: cid };
      });
      return g;
    });

    // Build active in-progress game (Game 3)
    const active = createEmptyGame();
    this.games.push(active);
    this.activeGameIndex = this.games.length - 1;

    const seqValues = [
      preset.activeGameBansBlue[0], preset.activeGameBansRed[0],
      preset.activeGameBansBlue[1], preset.activeGameBansRed[1],
      preset.activeGameBansBlue[2], preset.activeGameBansRed[2],
      preset.activeGamePicksBlue[0], preset.activeGamePicksRed[0],
      preset.activeGamePicksRed[1], preset.activeGamePicksBlue[1],
      preset.activeGamePicksBlue[2], preset.activeGamePicksRed[2],
      preset.activeGameBansRed[3], preset.activeGameBansBlue[3],
      preset.activeGameBansRed[4], preset.activeGameBansBlue[4],
      preset.activeGamePicksRed[3]
    ];

    for (const cid of seqValues) {
      if (cid) this.selectChampion(cid);
    }
  }
}
