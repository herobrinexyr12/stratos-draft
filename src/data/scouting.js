/**
 * Opponent Macro Scouting Profiles + Sample GRID Series State JSON for import testing.
 * Gives coaches immediate pro-style opponent telemetry out of the box AND supports
 * uploading/pasting real GRID API JSON feeds.
 */

export const OPPONENT_PROFILES = [
  {
    id: 'tl',
    name: 'Team Liquid Honda',
    tag: 'TL',
    region: 'LCS',
    patch: '15.2',
    sampleGames: 18,
    blueWinRate: 64,
    redWinRate: 51,
    avgGameTimeMin: 31.4,
    firstBloodRate: 56,
    objectives: {
      voidgrubsPct: 68,
      firstDrakePct: 49,
      heraldPct: 62,
      baronFirstPct: 61
    },
    jungleTendency: {
      botPathPct: 42,
      topPathPct: 58,
      note: 'Heavily prioritizes Top-Side 6-Grub timing (5:45–6:30) with lane-swap pressure.'
    },
    priorityPicks: ['ksante', 'sejuani', 'azir', 'varus', 'rell', 'rumble'],
    comfortPools: {
      TOP: ['ksante', 'rumble', 'ornn', 'gnar'],
      JGL: ['sejuani', 'maokai', 'vi', 'xin'],
      MID: ['azir', 'taliyah', 'ori', 'corki'],
      BOT: ['varus', 'kalista', 'ashe', 'ezreal'],
      SUP: ['rell', 'nautilus', 'renata', 'braum']
    },
    fearlessRisk: 'MID & SUP pools narrow sharply in Games 4–5 once Azir/Taliyah and Rell/Nautilus are locked out.'
  },
  {
    id: 'fly',
    name: 'FlyQuest',
    tag: 'FLY',
    region: 'LCS',
    patch: '15.2',
    sampleGames: 20,
    blueWinRate: 67,
    redWinRate: 58,
    avgGameTimeMin: 33.1,
    firstBloodRate: 52,
    objectives: {
      voidgrubsPct: 54,
      firstDrakePct: 66,
      heraldPct: 55,
      baronFirstPct: 64
    },
    jungleTendency: {
      botPathPct: 65,
      topPathPct: 35,
      note: 'Paths bot-side for Drake stacking and 2v2 skirmish setups around level 6.'
    },
    priorityPicks: ['rumble', 'viego', 'ori', 'jinx', 'rakan', 'nautilus'],
    comfortPools: {
      TOP: ['rumble', 'gnar', 'jax', 'aatrox'],
      JGL: ['viego', 'xin', 'vi', 'zyra'],
      MID: ['ori', 'yone', 'ahri', 'corki'],
      BOT: ['jinx', 'kaisa', 'ezreal', 'varus'],
      SUP: ['rakan', 'nautilus', 'braum', 'alistar']
    },
    fearlessRisk: 'JGL carry pool drops off after Viego/Xin/Vi are exhausted; force tank-jungle bans in Game 3+.'
  },
  {
    id: '100t',
    name: '100 Thieves',
    tag: '100T',
    region: 'LCS',
    patch: '15.2',
    sampleGames: 16,
    blueWinRate: 56,
    redWinRate: 46,
    avgGameTimeMin: 29.8,
    firstBloodRate: 63,
    objectives: {
      voidgrubsPct: 61,
      firstDrakePct: 58,
      heraldPct: 59,
      baronFirstPct: 48
    },
    jungleTendency: {
      botPathPct: 57,
      topPathPct: 43,
      note: 'High early skirmish tempo (63% FB); looks for level-3 mid/bot dive plays.'
    },
    priorityPicks: ['renekton', 'vi', 'ahri', 'kalista', 'nautilus', 'leblanc'],
    comfortPools: {
      TOP: ['renekton', 'jax', 'aatrox', 'camille'],
      JGL: ['vi', 'lee', 'nidalee', 'jarvan'],
      MID: ['ahri', 'leblanc', 'sylas', 'yone'],
      BOT: ['kalista', 'kaisa', 'jhin', 'caitlyn'],
      SUP: ['nautilus', 'leona', 'rakan', 'karma']
    },
    fearlessRisk: 'Relies heavily on dive/pick early tempo; anti-dive peel (Renata/Braum/Taliyah) neutralizes their win-con.'
  }
];

/**
 * Realistic Bo5 Game 3 Fearless Preset (Cloud9 vs TL) so judges can click once
 * and immediately experience a high-stakes Game 3 Fearless Draft pinch.
 */
export const FEARLESS_PRESET_BO5 = {
  opponentId: 'tl',
  seriesName: 'LCS Playoffs Bo5 · C9 vs TL (Game 3 Fearless Pinch)',
  games: [
    {
      winner: 'BLUE',
      blueBans: ['rumble', 'kalista', 'vi', 'braum', 'gnar'],
      redBans: ['azir', 'rell', 'maokai', 'jax', 'alistar'],
      bluePicks: ['ksante', 'sejuani', 'ori', 'varus', 'nautilus'],
      redPicks: ['ornn', 'viego', 'taliyah', 'kaisa', 'rakan']
    },
    {
      winner: 'RED',
      blueBans: ['rumble', 'kalista', 'yone', 'jhin', 'leona'],
      redBans: ['vi', 'maokai', 'corki', 'camille', 'tahm'],
      bluePicks: ['gnar', 'xin', 'ahri', 'ezreal', 'karma'],
      redPicks: ['renekton', 'jarvan', 'azir', 'jinx', 'renata']
    }
  ],
  // Game 3 active in-progress draft (17 steps done, 3 steps remaining — Pick Phase 2!)
  activeGameBansBlue: ['rumble', 'kalista', 'vi', 'braum', 'leona'],
  activeGameBansRed: ['maokai', 'rell', 'yone', 'jax', 'alistar'],
  activeGamePicksBlue: ['aatrox', 'lee', 'corki'],
  activeGamePicksRed: ['camille', 'nidalee', 'sylas', 'ashe']
};

/**
 * Sample GRID Central/Series State JSON payload for instant Coach Import demo.
 */
export const SAMPLE_GRID_JSON = {
  seriesId: 'grid-lcs-2026-w7-c9-g2',
  format: 'GRID_SERIES_STATE_V1',
  team: {
    name: 'G2 Esports (GRID Import)',
    tag: 'G2',
    region: 'LEC',
    patch: '15.2'
  },
  metrics: {
    sampleGames: 14,
    blueWinRate: 71,
    redWinRate: 57,
    avgGameTimeMin: 30.2,
    firstBloodRate: 64,
    voidgrubsPct: 72,
    firstDrakePct: 55,
    heraldPct: 68,
    baronFirstPct: 69,
    botPathPct: 48,
    topPathPct: 52,
    note: 'Imported from GRID Series State feed: aggressive mid-jungle 2v2 skirmishes & creative flex picks.'
  },
  priorityPicks: ['jayce', 'maokai', 'yone', 'kalista', 'rell', 'taliyah'],
  comfortPools: {
    TOP: ['jayce', 'ksante', 'jax', 'rumble'],
    JGL: ['maokai', 'zyra', 'vi', 'nidalee'],
    MID: ['yone', 'taliyah', 'azir', 'leblanc'],
    BOT: ['kalista', 'varus', 'kaisa', 'caitlyn'],
    SUP: ['rell', 'rakan', 'nautilus', 'renata']
  },
  fearlessRisk: 'Flex-pick heavy (Jayce/Maokai/Taliyah); ban flex anchors early to force predictable Game 4–5 drafts.'
};
