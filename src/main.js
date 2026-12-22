import { CHAMPIONS, CHAMP_BY_ID, ROLES, getChampIconUrl } from './data/champions.js';
import { OPPONENT_PROFILES, FEARLESS_PRESET_BO5, SAMPLE_GRID_JSON } from './data/scouting.js';
import { FearlessDraftEngine } from './engine/draftEngine.js';
import {
  evaluateTeamComp,
  estimateWinProbability,
  getCoachRecommendations,
  getFearlessPoolHealth,
  buildCoachDossierMarkdown
} from './engine/analytics.js';
import { parseGridScoutingJson } from './engine/gridParser.js';
import { renderCompRadarSvg, renderPowerCurveSvg, renderRiftTacticalMapSvg } from './ui/charts.js';

function champAvatarHtml(champ, sizeClass = 'av-md') {
  if (!champ) return '';
  const url = getChampIconUrl(champ.id);
  const initials = champ.name.slice(0, 2).toUpperCase();
  return `<span class="champ-av ${sizeClass}" data-initials="${initials}"><img src="${url}" alt="${champ.name}" loading="lazy" onerror="this.remove()" /></span>`;
}

const engine = new FearlessDraftEngine({ fearlessEnabled: true, maxGames: 5 });
const opponents = [...OPPONENT_PROFILES];
let activeOpponentId = opponents[0].id;
let selectedRole = 'ALL';
let searchQuery = '';
let hideLocked = false;
let activeTab = 'draft';
let activeMapLayer = 'jungle'; // 'jungle' | 'vision' | 'dives'

const opponentSelect = document.getElementById('opponentSelect');
const seriesGamesBar = document.getElementById('seriesGamesBar');
const fearlessCounter = document.getElementById('fearlessCounter');
const phaseIndicator = document.getElementById('phaseIndicator');
const btnAdvanceGame = document.getElementById('btnAdvanceGame');

function getActiveOpponent() {
  return opponents.find((o) => o.id === activeOpponentId) || opponents[0];
}

function renderOpponentOptions() {
  opponentSelect.innerHTML = opponents
    .map((o) => `<option value="${o.id}" ${o.id === activeOpponentId ? 'selected' : ''}>${o.name} (${o.region})</option>`)
    .join('');
}

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  document.getElementById('tab-draft').classList.toggle('hidden', tab !== 'draft');
  document.getElementById('tab-scouting').classList.toggle('hidden', tab !== 'scouting');
  document.getElementById('tab-grid').classList.toggle('hidden', tab !== 'grid');
  if (tab === 'scouting') renderScoutingTab();
}

function renderSeriesStrip() {
  const lockedMap = engine.getFearlessLockedMap();
  fearlessCounter.textContent = `🔒 ${lockedMap.size} FEARLESS LOCKED`;

  const step = engine.currentStep;
  phaseIndicator.textContent = step
    ? `${step.phase} · STEP ${step.index + 1} / 20`
    : `GAME ${engine.activeGameIndex + 1} DRAFT COMPLETE`;

  btnAdvanceGame.classList.toggle('hidden', !engine.isDraftComplete || engine.activeGameIndex >= 4);

  seriesGamesBar.innerHTML = engine.games
    .map((g, idx) => {
      const done = g.history.length >= 20;
      const badge = g.winner ? ` (${g.winner === 'BLUE' ? 'C9 W' : 'OPP W'})` : done ? ' (READY)' : ' (LIVE)';
      return `<button class="game-pill ${idx === engine.activeGameIndex ? 'active' : ''}" data-game-idx="${idx}" type="button">Game ${idx + 1}${badge}</button>`;
    })
    .join('');

  seriesGamesBar.querySelectorAll('.game-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.switchGame(Number(btn.dataset.gameIdx));
      renderAll();
    });
  });
}

function renderSideBoard(side) {
  const g = engine.activeGame;
  const step = engine.currentStep;
  const bans = side === 'BLUE' ? g.blueBans : g.redBans;
  const picks = side === 'BLUE' ? g.bluePicks : g.redPicks;

  const banEl = document.getElementById(side === 'BLUE' ? 'blueBans' : 'redBans');
  banEl.innerHTML = bans
    .map((cid, idx) => {
      const isTurn = step && step.side === side && step.action === 'BAN' && step.slot === idx;
      const c = cid ? CHAMP_BY_ID[cid] : null;
      return `<div class="ban-slot ${c ? 'filled' : ''} ${isTurn ? 'active-turn' : ''}" title="${c ? `Banned: ${c.name}` : `Ban ${idx + 1}`}">${c ? `${champAvatarHtml(c, 'av-ban')}<span class="ban-name">${c.name}</span>` : `B${idx + 1}`}</div>`;
    })
    .join('');

  const pickEl = document.getElementById(side === 'BLUE' ? 'bluePicks' : 'redPicks');
  pickEl.innerHTML = picks
    .map((cid, idx) => {
      const isTurn = step && step.side === side && step.action === 'PICK' && step.slot === idx;
      const c = cid ? CHAMP_BY_ID[cid] : null;
      const cls = c ? (side === 'BLUE' ? 'filled-blue' : 'filled-red') : '';
      return `
        <div class="pick-slot ${cls} ${isTurn ? 'active-turn' : ''}">
          <div class="pick-left">
            ${c ? champAvatarHtml(c, 'av-pick') : `<span class="champ-av av-pick empty-av">${idx + 1}</span>`}
            <div>
              <div class="pick-name">${c ? c.name : `${side === 'BLUE' ? 'C9' : getActiveOpponent().tag} PICK ${idx + 1}`}</div>
              <div class="pick-meta">${c ? `${c.roles.join('/')} · ${c.cls}` : isTurn ? 'SELECTING NOW...' : 'Pending'}</div>
            </div>
          </div>
          ${c ? `<span class="tier-pill">${c.tier}</span>` : ''}
        </div>
      `;
    })
    .join('');
}

function renderBlueDiagnostics(blueComp) {
  document.getElementById('blueDmgBar').innerHTML = `
    <div class="dmg-phys" style="width:${blueComp.dmg[0]}%"></div>
    <div class="dmg-mag" style="width:${blueComp.dmg[1]}%"></div>
    <div class="dmg-true" style="width:${blueComp.dmg[2]}%"></div>
  `;
  document.getElementById('blueDmgLegend').innerHTML = `
    <span>AD ${blueComp.dmg[0]}%</span>
    <span>AP ${blueComp.dmg[1]}%</span>
    <span>TRUE/UTIL ${blueComp.dmg[2]}%</span>
  `;

  const warnEl = document.getElementById('blueWarnings');
  if (blueComp.count === 0) {
    warnEl.innerHTML = '<li class="ok-item">Draft champions to activate real-time comp diagnostics.</li>';
  } else if (blueComp.warnings.length === 0) {
    warnEl.innerHTML = '<li class="ok-item">✓ Balanced damage split, engage &amp; win-condition profile.</li>';
  } else {
    warnEl.innerHTML = blueComp.warnings.map((w) => `<li class="warn-item">⚠ ${w}</li>`).join('');
  }
}

function renderCoPilot() {
  const opp = getActiveOpponent();
  const step = engine.currentStep;
  const recList = document.getElementById('recList');
  const turnBanner = document.getElementById('turnBanner');

  if (!step) {
    turnBanner.textContent = `GAME ${engine.activeGameIndex + 1} COMPLETE · LOCK TO ADVANCE`;
    recList.innerHTML = `<div class="ok-item" style="grid-column: 1 / -1">All 20 picks &amp; bans locked. Click <strong>Lock &amp; Start Next Game →</strong> to carry all 10 picked champions into the Hard Fearless lockout pool for Game ${engine.activeGameIndex + 2}.</div>`;
    return;
  }

  const sideLabel = step.side === 'BLUE' ? 'C9 BLUE' : `${opp.tag} RED`;
  turnBanner.textContent = `${sideLabel} · ${step.action} ${step.slot + 1}`;

  const recs = getCoachRecommendations(engine, opp, 5);
  recList.innerHTML = recs
    .map((r) => `
      <div class="rec-item" data-champ="${r.champ.id}">
        <div>
          <div class="rec-top">
            <div class="rec-head-left">
              ${champAvatarHtml(r.champ, 'av-sm')}
              <div>
                <div class="rec-name">${r.champ.name}</div>
                <div class="champ-tile-sub">${r.champ.roles.join('/')} · ${r.champ.tier}</div>
              </div>
            </div>
            <span class="rec-delta">${r.winDelta >= 0 ? '+' : ''}${r.winDelta}%</span>
          </div>
          <div class="rec-reason">${r.reason}</div>
        </div>
        <button class="rec-cta" type="button">${step.action} NOW</button>
      </div>
    `)
    .join('');

  recList.querySelectorAll('.rec-item').forEach((el) => {
    el.addEventListener('click', () => {
      engine.selectChampion(el.dataset.champ);
      renderAll();
    });
  });
}

function renderChampionPool() {
  const used = engine.getActiveUsedSet();
  const locked = engine.getFearlessLockedMap();
  const q = searchQuery.trim().toLowerCase();

  const filtered = CHAMPIONS.filter((c) => {
    if (selectedRole !== 'ALL' && !c.roles.includes(selectedRole)) return false;
    if (q && !c.name.toLowerCase().includes(q) && !c.cls.toLowerCase().includes(q)) return false;
    if (hideLocked && (used.has(c.id) || locked.has(c.id))) return false;
    return true;
  });

  const grid = document.getElementById('champGrid');
  grid.innerHTML = filtered
    .map((c) => {
      const lockedGame = locked.get(c.id);
      const isUsed = used.has(c.id);
      const disabled = isUsed || Boolean(lockedGame) || engine.isDraftComplete;
      const stamp = lockedGame ? `<span class="lock-stamp">🔒 G${lockedGame}</span>` : isUsed ? `<span class="lock-stamp">USED</span>` : `<span class="tier-pill">${c.tier}</span>`;
      return `
        <button class="champ-tile ${lockedGame ? 'fearless-locked' : ''}" data-champ="${c.id}" type="button" ${disabled ? 'disabled' : ''}>
          <div class="champ-tile-row">
            ${champAvatarHtml(c, 'av-grid')}
            <div class="champ-tile-info">
              <div class="champ-tile-top">
                <span class="champ-tile-name">${c.name}</span>
                ${stamp}
              </div>
              <div class="champ-tile-sub">${c.roles.join('/')} · ${c.cls}</div>
            </div>
          </div>
        </button>
      `;
    })
    .join('');

  grid.querySelectorAll('.champ-tile').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.selectChampion(btn.dataset.champ);
      renderAll();
    });
  });
}

function renderRightAnalytics(blueComp, redComp) {
  document.getElementById('radarMount').innerHTML = renderCompRadarSvg(blueComp.axes, redComp.axes);
  document.getElementById('curveMount').innerHTML = renderPowerCurveSvg(blueComp.curve, redComp.curve);

  const health = getFearlessPoolHealth(engine);
  document.getElementById('poolHealthList').innerHTML = health
    .map((h) => `
      <div class="health-row">
        <span>${h.role}</span>
        <div class="health-track"><div class="health-fill" style="width:${h.pressurePct}%"></div></div>
        <span>${h.remaining}/${h.total} left</span>
      </div>
    `)
    .join('');
}

function renderScoutingTab() {
  const opp = getActiveOpponent();
  const locked = engine.getFearlessLockedMap();

  const comfortHtml = ROLES.map((role) => {
    const ids = opp.comfortPools[role] || [];
    const pills = ids
      .map((id) => {
        const c = CHAMP_BY_ID[id];
        const name = c?.name || id;
        const gNum = locked.get(id);
        return `<span class="c-pill ${gNum ? 'locked' : ''}">${c ? champAvatarHtml(c, 'av-xs') : ''}${name}${gNum ? ` (G${gNum} 🔒)` : ''}</span>`;
      })
      .join('');
    return `<div class="comfort-row"><span class="comfort-role">${role}</span><div class="comfort-pills">${pills}</div></div>`;
  }).join('');

  document.getElementById('scoutingContent').innerHTML = `
    <div class="panel">
      <div class="box-title">OPPONENT MACRO DOSSIER · ${opp.name.toUpperCase()} (${opp.region} · PATCH ${opp.patch})</div>
      <div class="kpi-row">
        <div class="kpi-box"><span>BLUE SIDE WR</span><strong style="color:#00AEEF">${opp.blueWinRate}%</strong></div>
        <div class="kpi-box"><span>RED SIDE WR</span><strong style="color:#F43F5E">${opp.redWinRate}%</strong></div>
        <div class="kpi-box"><span>AVG GAME TIME</span><strong>${opp.avgGameTimeMin}m</strong></div>
        <div class="kpi-box"><span>FIRST BLOOD</span><strong style="color:#FBBF24">${opp.firstBloodRate}%</strong></div>
      </div>

      <div class="scouting-visual-split">
        <div>
          <div class="box-title">
            <span>SUMMONER'S RIFT TACTICAL MAP</span>
          </div>
          <div class="role-tabs" style="margin-bottom:8px">
            <button class="role-btn map-layer-btn ${activeMapLayer === 'jungle' ? 'active' : ''}" data-layer="jungle" type="button">Jungle &amp; Obj</button>
            <button class="role-btn map-layer-btn ${activeMapLayer === 'vision' ? 'active' : ''}" data-layer="vision" type="button">Vision Wards</button>
            <button class="role-btn map-layer-btn ${activeMapLayer === 'dives' ? 'active' : ''}" data-layer="dives" type="button">Swap &amp; Dives</button>
          </div>
          ${renderRiftTacticalMapSvg(opp, activeMapLayer)}
        </div>
        <div>
          <div class="box-title">OBJECTIVE PRIORITY (${opp.sampleGames} PRO GAMES)</div>
          <div class="obj-bars">
            <div class="obj-row"><span>Voidgrubs</span><div class="obj-track"><div class="obj-fill" style="width:${opp.objectives.voidgrubsPct}%"></div></div><strong>${opp.objectives.voidgrubsPct}%</strong></div>
            <div class="obj-row"><span>First Drake</span><div class="obj-track"><div class="obj-fill" style="width:${opp.objectives.firstDrakePct}%"></div></div><strong>${opp.objectives.firstDrakePct}%</strong></div>
            <div class="obj-row"><span>Rift Herald</span><div class="obj-track"><div class="obj-fill" style="width:${opp.objectives.heraldPct}%"></div></div><strong>${opp.objectives.heraldPct}%</strong></div>
            <div class="obj-row"><span>First Baron</span><div class="obj-track"><div class="obj-fill" style="width:${opp.objectives.baronFirstPct}%"></div></div><strong>${opp.objectives.baronFirstPct}%</strong></div>
          </div>
          <div class="comp-box" style="margin-top:14px">
            <div class="box-title">JUNGLE PATHING (TOP ${opp.jungleTendency.topPathPct}% / BOT ${opp.jungleTendency.botPathPct}%)</div>
            <p style="color:#cbd5e1;line-height:1.5;font-size:12px">${opp.jungleTendency.note}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="box-title">COMFORT POOLS VS ACTIVE BO5 FEARLESS LOCKOUTS</div>
      <div class="comfort-table">${comfortHtml}</div>
      <div class="comp-box" style="margin-top:14px">
        <div class="box-title">FEARLESS SERIES VULNERABILITY</div>
        <div class="warn-item">⚠ ${opp.fearlessRisk}</div>
      </div>
    </div>
  `;

  document.querySelectorAll('.map-layer-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeMapLayer = btn.dataset.layer;
      renderScoutingTab();
    });
  });
}

function renderAll() {
  const opp = getActiveOpponent();
  const g = engine.activeGame;
  const prob = estimateWinProbability(g.bluePicks, g.redPicks, opp);
  const blueComp = evaluateTeamComp(g.bluePicks);
  const redComp = evaluateTeamComp(g.redPicks);

  document.getElementById('redTeamName').textContent = opp.name.toUpperCase();
  document.getElementById('oppTagLabel').textContent = opp.tag;
  document.getElementById('blueProbText').textContent = `${prob.blue}%`;
  document.getElementById('redProbText').textContent = `${prob.red}%`;
  document.getElementById('barBluePct').textContent = `${prob.blue}%`;
  document.getElementById('barRedPct').textContent = `${prob.red}%`;
  document.getElementById('tugBlueFill').style.width = `${prob.blue}%`;

  renderSeriesStrip();
  renderSideBoard('BLUE');
  renderSideBoard('RED');
  renderBlueDiagnostics(blueComp);
  renderCoPilot();
  renderChampionPool();
  renderRightAnalytics(blueComp, redComp);
  if (activeTab === 'scouting') renderScoutingTab();
}

// Event listeners
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

opponentSelect.addEventListener('change', (e) => {
  activeOpponentId = e.target.value;
  renderAll();
});

document.getElementById('btnLoadPreset').addEventListener('click', () => {
  activeOpponentId = FEARLESS_PRESET_BO5.opponentId;
  renderOpponentOptions();
  engine.loadPreset(FEARLESS_PRESET_BO5);
  switchTab('draft');
  renderAll();
});

document.getElementById('btnResetSeries').addEventListener('click', () => {
  engine.resetSeries();
  switchTab('draft');
  renderAll();
});

document.getElementById('btnUndo').addEventListener('click', () => {
  engine.undoLast();
  renderAll();
});

btnAdvanceGame.addEventListener('click', () => {
  engine.lockGameAndAdvance('BLUE');
  renderAll();
});

document.getElementById('btnExportBrief').addEventListener('click', () => {
  const md = buildCoachDossierMarkdown(engine, getActiveOpponent());
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `stratos-draft-game${engine.activeGameIndex + 1}-${getActiveOpponent().tag.toLowerCase()}.md`;
  a.click();
  URL.revokeObjectURL(url);
});

document.querySelectorAll('.role-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedRole = btn.dataset.role;
    document.querySelectorAll('.role-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderChampionPool();
  });
});

document.getElementById('champSearch').addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderChampionPool();
});

document.getElementById('hideLockedCheck').addEventListener('change', (e) => {
  hideLocked = e.target.checked;
  renderChampionPool();
});

document.getElementById('btnLoadSampleGrid').addEventListener('click', () => {
  document.getElementById('gridJsonInput').value = JSON.stringify(SAMPLE_GRID_JSON, null, 2);
  document.getElementById('gridStatusMsg').textContent = 'Sample GRID payload loaded. Click "Import Into War Room".';
});

document.getElementById('btnParseGrid').addEventListener('click', () => {
  const raw = document.getElementById('gridJsonInput').value;
  const res = parseGridScoutingJson(raw);
  const statusEl = document.getElementById('gridStatusMsg');
  if (!res.ok) {
    statusEl.style.color = '#fda4af';
    statusEl.textContent = `Error: ${res.error}`;
    return;
  }
  opponents.unshift(res.profile);
  activeOpponentId = res.profile.id;
  renderOpponentOptions();
  statusEl.style.color = '#4ade80';
  statusEl.textContent = `✓ Imported ${res.profile.name} (${res.profile.sampleGames} games) into Scouting & Co-Pilot!`;
  renderAll();
});

// Initialize with live Bo5 Game 3 Fearless Preset so judges immediately see full power
renderOpponentOptions();
engine.loadPreset(FEARLESS_PRESET_BO5);
renderAll();

// Optional ?tab= query param for QA & automated screenshots
const initialTab = new URLSearchParams(window.location.search).get('tab');
if (initialTab === 'scouting' || initialTab === 'grid') {
  if (initialTab === 'grid') {
    document.getElementById('gridJsonInput').value = JSON.stringify(SAMPLE_GRID_JSON, null, 2);
  }
  switchTab(initialTab);
}
