import { CHAMPIONS, CHAMP_BY_ID, ROLES } from '../data/champions.js';

/**
 * Explainable Coach Co-Pilot Analytics & Composition Evaluator.
 * Computes live win probability, 5-axis comp radar, damage split, power curves,
 * coach risk warnings, and Top-5 explainable Ban/Pick recommendations.
 */

const TIER_SCORE = { 'S+': 14, S: 10, A: 6, B: 3 };

export function evaluateTeamComp(pickIds) {
  const champs = pickIds.filter(Boolean).map((id) => CHAMP_BY_ID[id]).filter(Boolean);
  if (champs.length === 0) {
    return {
      count: 0,
      axes: [0, 0, 0, 0, 0], // Engage, Poke, Teamfight, Early, Scaling
      dmg: [34, 33, 33],     // Phys, Magic, True/Util
      curve: [50, 50, 50],   // Early, Mid, Late
      warnings: []
    };
  }

  const avg = (fn) => Math.round(champs.reduce((sum, c) => sum + fn(c), 0) / champs.length);
  const axes = [0, 1, 2, 3, 4].map((i) => avg((c) => c.axes[i]));
  const dmgRaw = [0, 1, 2].map((i) => avg((c) => c.dmg[i]));
  const dmgSum = dmgRaw[0] + dmgRaw[1] + dmgRaw[2] || 100;
  const dmg = [
    Math.round((dmgRaw[0] / dmgSum) * 100),
    Math.round((dmgRaw[1] / dmgSum) * 100),
    Math.max(0, 100 - Math.round((dmgRaw[0] / dmgSum) * 100) - Math.round((dmgRaw[1] / dmgSum) * 100))
  ];
  const curve = [0, 1, 2].map((i) => avg((c) => c.curve[i]));

  const warnings = [];
  if (champs.length >= 3 && dmg[0] >= 75) {
    warnings.push(`Heavy AD (${dmg[0]}% Phys) — vulnerable to armor stacking; prioritize AP flex.`);
  }
  if (champs.length >= 3 && dmg[1] >= 75) {
    warnings.push(`Heavy AP (${dmg[1]}% Magic) — vulnerable to Force of Nature / Kaenic Rookern.`);
  }
  if (champs.length >= 3 && axes[0] < 55) {
    warnings.push(`Low Hard Engage (${axes[0]}/100) — add engage anchor (Rell / Nautilus / Vi / Ornn).`);
  }
  if (champs.length >= 4 && axes[4] < 66 && axes[3] < 78) {
    warnings.push('No clear win-condition timing — neither early snowball nor late-game hyper-scaling.');
  }

  return { count: champs.length, axes, dmg, curve, warnings };
}

export function estimateWinProbability(bluePickIds, redPickIds, opponentProfile = null) {
  const blue = bluePickIds.filter(Boolean).map((id) => CHAMP_BY_ID[id]).filter(Boolean);
  const red = redPickIds.filter(Boolean).map((id) => CHAMP_BY_ID[id]).filter(Boolean);

  // Subtle Blue-side baseline edge (+1.5%)
  let scoreDelta = 1.5;

  const sideStrength = (allies, enemies) => {
    let pts = 0;
    for (const c of allies) {
      pts += (TIER_SCORE[c.tier] || 5) * 0.45;
      for (const ally of allies) {
        if (ally.id !== c.id && c.synergies.includes(ally.id)) pts += 2.2;
      }
      for (const enemy of enemies) {
        if (c.counters.includes(enemy.id)) pts += 2.6;
      }
    }
    const comp = evaluateTeamComp(allies.map((a) => a.id));
    pts -= comp.warnings.length * 2.4;
    return pts;
  };

  scoreDelta += sideStrength(blue, red) - sideStrength(red, blue);

  if (opponentProfile) {
    const redComfortHits = red.filter((c) => opponentProfile.priorityPicks.includes(c.id)).length;
    scoreDelta -= redComfortHits * 1.1;
  }

  const blueProb = Math.max(22, Math.min(78, Math.round((50 + scoreDelta) * 10) / 10));
  return {
    blue: blueProb,
    red: Math.round((100 - blueProb) * 10) / 10
  };
}

/**
 * Computes which roles are still likely unfilled for a team so recommendations
 * prioritize needed roles in Pick phases.
 */
function inferCoveredRoles(pickIds) {
  const covered = new Set();
  const champs = pickIds.filter(Boolean).map((id) => CHAMP_BY_ID[id]).filter(Boolean);
  for (const c of champs) {
    const firstUncovered = c.roles.find((r) => !covered.has(r));
    covered.add(firstUncovered || c.roles[0]);
  }
  return covered;
}

/**
 * Returns Top 5 explainable recommendations for the current draft step (BAN or PICK).
 */
export function getCoachRecommendations(engine, opponentProfile = null, limit = 5) {
  const step = engine.currentStep;
  if (!step) return [];

  const activeUsed = engine.getActiveUsedSet();
  const fearlessLocked = engine.getFearlessLockedMap();
  const available = CHAMPIONS.filter((c) => !activeUsed.has(c.id) && !fearlessLocked.has(c.id));

  const g = engine.activeGame;
  const allyPicks = (step.side === 'BLUE' ? g.bluePicks : g.redPicks).filter(Boolean);
  const enemyPicks = (step.side === 'BLUE' ? g.redPicks : g.bluePicks).filter(Boolean);
  const allyRoles = inferCoveredRoles(allyPicks);
  const enemyRoles = inferCoveredRoles(enemyPicks);
  const allyComp = evaluateTeamComp(allyPicks);

  const scored = available.map((champ) => {
    let score = TIER_SCORE[champ.tier] || 5;
    const reasons = [];

    if (step.action === 'BAN') {
      // Ban logic: deny opponent priority, counter-threats to our locked picks, & pinch depleted Fearless roles
      if (opponentProfile && opponentProfile.priorityPicks.includes(champ.id)) {
        score += 18;
        reasons.push(`${opponentProfile.tag} high-priority comfort`);
      }
      const countersUs = allyPicks.filter((aid) => champ.counters.includes(aid));
      if (countersUs.length > 0) {
        score += countersUs.length * 14;
        reasons.push(`Counters our ${countersUs.map((id) => CHAMP_BY_ID[id].name).join(', ')}`);
      }
      const enemyNeedsRole = champ.roles.some((r) => !enemyRoles.has(r));
      if (enemyNeedsRole && engine.activeGameIndex >= 1) {
        // Fearless pinch value: check how many champions in this role are already locked
        const role = champ.roles.find((r) => !enemyRoles.has(r));
        const lockedInRole = [...fearlessLocked.keys()].filter((id) => CHAMP_BY_ID[id]?.roles.includes(role)).length;
        if (lockedInRole >= 2) {
          score += 12 + lockedInRole * 2;
          reasons.push(`Fearless ${role} pinch (${lockedInRole} locked)`);
        }
      }
      if (reasons.length === 0) reasons.push(`Meta ${champ.tier} denial`);
    } else {
      // Pick logic: role fill, synergy, counter-matchup, damage balance, flex value
      const fillsNeededRole = champ.roles.some((r) => !allyRoles.has(r));
      if (fillsNeededRole) {
        score += 16;
      } else if (allyPicks.length > 0) {
        score -= 22; // Avoid double-picking same role
      }

      const synMatches = allyPicks.filter((aid) => champ.synergies.includes(aid) || CHAMP_BY_ID[aid]?.synergies.includes(champ.id));
      if (synMatches.length > 0) {
        score += synMatches.length * 11;
        reasons.push(`Synergy w/ ${synMatches.map((id) => CHAMP_BY_ID[id].name).join(', ')}`);
      }

      const counterMatches = enemyPicks.filter((eid) => champ.counters.includes(eid));
      if (counterMatches.length > 0) {
        score += counterMatches.length * 13;
        reasons.push(`Counters ${counterMatches.map((id) => CHAMP_BY_ID[id].name).join(', ')}`);
      }

      // Damage balance bonus
      if (allyPicks.length >= 2 && allyComp.dmg[0] >= 70 && champ.dmg[1] >= 75) {
        score += 11;
        reasons.push('Balances AD-heavy comp (AP threat)');
      }
      if (allyPicks.length >= 2 && allyComp.axes[0] < 58 && champ.axes[0] >= 84) {
        score += 10;
        reasons.push('Solves hard-engage deficit');
      }
      if (champ.roles.length > 1 && allyPicks.length <= 2) {
        score += 7;
        reasons.push(`Flex (${champ.roles.join('/')})`);
      }
      if (reasons.length === 0) reasons.push(`${champ.tier} pro-meta anchor`);
    }

    const winDelta = Math.round(((score - 18) / 8) * 10) / 10;
    return {
      champ,
      score: Math.round(score),
      winDelta,
      reason: reasons.slice(0, 2).join(' · ')
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

/**
 * Computes remaining Fearless pool health per role across the Bo5 series.
 */
export function getFearlessPoolHealth(engine) {
  const locked = engine.getFearlessLockedMap();
  return ROLES.map((role) => {
    const total = CHAMPIONS.filter((c) => c.roles.includes(role)).length;
    const used = [...locked.keys()].filter((id) => CHAMP_BY_ID[id]?.roles.includes(role)).length;
    return {
      role,
      total,
      used,
      remaining: total - used,
      pressurePct: Math.round((used / total) * 100)
    };
  });
}

/**
 * Generates a Markdown Opponent & Draft Coaching Dossier for export.
 */
export function buildCoachDossierMarkdown(engine, opponentProfile) {
  const g = engine.activeGame;
  const prob = estimateWinProbability(g.bluePicks, g.redPicks, opponentProfile);
  const blueComp = evaluateTeamComp(g.bluePicks);
  const redComp = evaluateTeamComp(g.redPicks);
  const locked = engine.getFearlessLockedMap();

  const fmtList = (ids) => ids.filter(Boolean).map((id) => CHAMP_BY_ID[id]?.name || id).join(', ') || 'None';

  return [
    `# Stratos Draft · Coach Brief (Game ${engine.activeGameIndex + 1} Bo5 Fearless)`,
    ``,
    `- **Opponent**: ${opponentProfile.name} (${opponentProfile.region} · Patch ${opponentProfile.patch})`,
    `- **Projected Draft Win Prob**: Blue **${prob.blue}%** vs Red **${prob.red}%**`,
    `- **Fearless Locked Champions (${locked.size})**: ${[...locked.entries()].map(([id, gn]) => `${CHAMP_BY_ID[id]?.name} (G${gn})`).join(', ') || 'None'}`,
    ``,
    `## Active Draft Board`,
    `- **Blue Bans**: ${fmtList(g.blueBans)}`,
    `- **Red Bans**: ${fmtList(g.redBans)}`,
    `- **Blue Picks**: ${fmtList(g.bluePicks)} (Phys ${blueComp.dmg[0]}% / Mag ${blueComp.dmg[1]}%)`,
    `- **Red Picks**: ${fmtList(g.redPicks)} (Phys ${redComp.dmg[0]}% / Mag ${redComp.dmg[1]}%)`,
    ``,
    `## Coach Warnings`,
    ...(blueComp.warnings.length ? blueComp.warnings.map((w) => `- [Blue] ${w}`) : ['- [Blue] Balanced composition profile']),
    ...(redComp.warnings.length ? redComp.warnings.map((w) => `- [Red] ${w}`) : ['- [Red] Balanced composition profile']),
    ``,
    `## Opponent Macro Scouting (${opponentProfile.tag})`,
    `- **Side Split**: Blue ${opponentProfile.blueWinRate}% WR / Red ${opponentProfile.redWinRate}% WR`,
    `- **Objectives**: Voidgrubs ${opponentProfile.objectives.voidgrubsPct}% | 1st Drake ${opponentProfile.objectives.firstDrakePct}% | Herald ${opponentProfile.objectives.heraldPct}% | 1st Baron ${opponentProfile.objectives.baronFirstPct}%`,
    `- **Jungle Pathing**: ${opponentProfile.jungleTendency.note}`,
    `- **Fearless Series Vulnerability**: ${opponentProfile.fearlessRisk}`
  ].join('\n');
}
