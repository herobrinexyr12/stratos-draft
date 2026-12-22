import test from 'node:test';
import assert from 'node:assert/strict';
import { FearlessDraftEngine, DRAFT_SEQUENCE } from '../src/engine/draftEngine.js';
import {
  evaluateTeamComp,
  estimateWinProbability,
  getCoachRecommendations,
  buildCoachDossierMarkdown
} from '../src/engine/analytics.js';
import { parseGridScoutingJson } from '../src/engine/gridParser.js';
import { OPPONENT_PROFILES, FEARLESS_PRESET_BO5, SAMPLE_GRID_JSON } from '../src/data/scouting.js';

test('Official 20-step draft sequence enforces bans/picks and supports undo', () => {
  const engine = new FearlessDraftEngine();
  assert.equal(DRAFT_SEQUENCE.length, 20);
  assert.equal(engine.currentStep.side, 'BLUE');
  assert.equal(engine.currentStep.action, 'BAN');

  const r1 = engine.selectChampion('rumble');
  assert.equal(r1.ok, true);
  assert.equal(engine.activeGame.blueBans[0], 'rumble');

  // Duplicate selection rejected
  const dup = engine.selectChampion('rumble');
  assert.equal(dup.ok, false);

  // Undo restores step
  assert.equal(engine.undoLast(), true);
  assert.equal(engine.activeGame.blueBans[0], null);
  assert.equal(engine.currentStepIndex, 0);
});

test('Hard Fearless Draft locks all 20 prior-game picks in Game 3 preset', () => {
  const engine = new FearlessDraftEngine();
  engine.loadPreset(FEARLESS_PRESET_BO5);

  assert.equal(engine.activeGameIndex, 2);
  const locked = engine.getFearlessLockedMap();
  assert.equal(locked.size, 20);

  // K'Sante was picked in Game 1 -> must be rejected in Game 3
  const check = engine.canSelect('ksante');
  assert.equal(check.ok, false);
  assert.match(check.reason, /Fearless Locked \(Played in Game 1\)/);

  // Azir was picked in Game 2 -> must be rejected in Game 3
  const check2 = engine.canSelect('azir');
  assert.equal(check2.ok, false);
  assert.match(check2.reason, /Fearless Locked \(Played in Game 2\)/);
});

test('Coach Co-Pilot returns 5 valid non-locked recommendations with reasons', () => {
  const engine = new FearlessDraftEngine();
  engine.loadPreset(FEARLESS_PRESET_BO5);
  const opp = OPPONENT_PROFILES[0];

  const recs = getCoachRecommendations(engine, opp, 5);
  assert.equal(recs.length, 5);
  const locked = engine.getFearlessLockedMap();
  const used = engine.getActiveUsedSet();

  for (const r of recs) {
    assert.equal(locked.has(r.champ.id), false);
    assert.equal(used.has(r.champ.id), false);
    assert.ok(r.reason.length > 0);
  }
});

test('Composition evaluator detects heavy AD and low hard-engage warnings', () => {
  const heavyAd = evaluateTeamComp(['renekton', 'viego', 'corki', 'jinx']);
  assert.ok(heavyAd.dmg[0] >= 75);
  assert.ok(heavyAd.warnings.some((w) => w.includes('Heavy AD')));

  const lowEngage = evaluateTeamComp(['jayce', 'nidalee', 'ezreal', 'karma']);
  assert.ok(lowEngage.axes[0] < 55);
  assert.ok(lowEngage.warnings.some((w) => w.includes('Low Hard Engage')));

  const prob = estimateWinProbability(['ksante', 'vi', 'ori'], ['renekton', 'lee', 'ahri'], OPPONENT_PROFILES[0]);
  assert.equal(Math.round((prob.blue + prob.red) * 10) / 10, 100);
});

test('GRID Series State JSON parser normalizes payload and rejects invalid JSON', () => {
  const bad = parseGridScoutingJson('{not-valid');
  assert.equal(bad.ok, false);

  const ok = parseGridScoutingJson(JSON.stringify(SAMPLE_GRID_JSON));
  assert.equal(ok.ok, true);
  assert.equal(ok.profile.tag, 'G2');
  assert.equal(ok.profile.isGridImport, true);
  assert.ok(ok.profile.priorityPicks.includes('jayce'));
});

test('Coach Dossier Markdown export includes Fearless lockouts and opponent scouting', () => {
  const engine = new FearlessDraftEngine();
  engine.loadPreset(FEARLESS_PRESET_BO5);
  const md = buildCoachDossierMarkdown(engine, OPPONENT_PROFILES[0]);
  assert.match(md, /Game 3 Bo5 Fearless/);
  assert.match(md, /Team Liquid Honda/);
  assert.match(md, /Fearless Locked Champions \(20\)/);
});
