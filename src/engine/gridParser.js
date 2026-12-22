import { CHAMP_BY_ID } from '../data/champions.js';

/**
 * Parses GRID Series State / Team Scouting JSON feeds into a normalized Opponent Profile.
 * Supports official GRID-style exports while remaining 100% functional offline.
 */
export function parseGridScoutingJson(rawText) {
  let data;
  try {
    data = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
  } catch (err) {
    return { ok: false, error: `Invalid JSON: ${err.message}` };
  }

  if (!data || typeof data !== 'object' || !data.team?.name) {
    return { ok: false, error: 'Missing required "team.name" field in GRID payload.' };
  }

  const m = data.metrics || {};
  const validIds = (arr) => (Array.isArray(arr) ? arr.filter((id) => Boolean(CHAMP_BY_ID[id])) : []);

  const profile = {
    id: `grid-${Date.now()}`,
    name: String(data.team.name).slice(0, 48),
    tag: String(data.team.tag || 'GRID').toUpperCase().slice(0, 6),
    region: String(data.team.region || 'PRO'),
    patch: String(data.team.patch || '15.2'),
    sampleGames: Number(m.sampleGames) || 10,
    blueWinRate: Number(m.blueWinRate) || 55,
    redWinRate: Number(m.redWinRate) || 48,
    avgGameTimeMin: Number(m.avgGameTimeMin) || 31.0,
    firstBloodRate: Number(m.firstBloodRate) || 50,
    objectives: {
      voidgrubsPct: Number(m.voidgrubsPct) || 50,
      firstDrakePct: Number(m.firstDrakePct) || 50,
      heraldPct: Number(m.heraldPct) || 50,
      baronFirstPct: Number(m.baronFirstPct) || 50
    },
    jungleTendency: {
      botPathPct: Number(m.botPathPct) || 50,
      topPathPct: Number(m.topPathPct) || 50,
      note: String(m.note || 'Imported from GRID JSON feed.')
    },
    priorityPicks: validIds(data.priorityPicks),
    comfortPools: {
      TOP: validIds(data.comfortPools?.TOP),
      JGL: validIds(data.comfortPools?.JGL),
      MID: validIds(data.comfortPools?.MID),
      BOT: validIds(data.comfortPools?.BOT),
      SUP: validIds(data.comfortPools?.SUP)
    },
    fearlessRisk: String(data.fearlessRisk || 'Analyze Games 3–5 comfort-pool exhaustion.'),
    isGridImport: true
  };

  return { ok: true, profile };
}
