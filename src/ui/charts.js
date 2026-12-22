/**
 * Pure SVG data visualizations for the Stratos Draft Broadcast War Room:
 * 1. 5-Axis Team Composition Radar (Blue vs Red)
 * 2. Early / Mid / Late Power Spike Curve (Blue vs Red)
 */

const RADAR_LABELS = ['ENGAGE', 'POKE', 'TEAMFIGHT', 'EARLY', 'SCALING'];

export function renderCompRadarSvg(blueAxes, redAxes) {
  const cx = 140;
  const cy = 122;
  const maxR = 82;

  const pointAt = (axisIdx, valuePct) => {
    const angle = -Math.PI / 2 + (axisIdx * 2 * Math.PI) / 5;
    const r = (Math.max(0, Math.min(100, valuePct)) / 100) * maxR;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };

  const ringPolys = [25, 50, 75, 100]
    .map((lvl) => {
      const pts = [0, 1, 2, 3, 4].map((i) => pointAt(i, lvl).map((n) => n.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="1" />`;
    })
    .join('');

  const spokes = [0, 1, 2, 3, 4]
    .map((i) => {
      const [x, y] = pointAt(i, 100);
      const [lx, ly] = pointAt(i, 122);
      return `
        <line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.22)" stroke-width="1" />
        <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" fill="#94A3B8" font-size="9" font-weight="800" letter-spacing="0.06em">${RADAR_LABELS[i]}</text>
      `;
    })
    .join('');

  const toPoly = (axes) => axes.map((v, i) => pointAt(i, v).map((n) => n.toFixed(1)).join(',')).join(' ');

  return `
    <svg viewBox="0 0 280 242" class="radar-svg" role="img" aria-label="Blue vs Red Composition Radar">
      ${ringPolys}
      ${spokes}
      <polygon points="${toPoly(redAxes)}" fill="rgba(244,63,94,0.22)" stroke="#F43F5E" stroke-width="2.2" />
      <polygon points="${toPoly(blueAxes)}" fill="rgba(0,174,239,0.26)" stroke="#00AEEF" stroke-width="2.4" />
    </svg>
  `;
}

export function renderPowerCurveSvg(blueCurve, redCurve) {
  const w = 280;
  const h = 112;
  const padX = 44;
  const padTop = 16;
  const padBot = 24;
  const innerH = h - padTop - padBot;
  const xs = [padX, w / 2, w - padX];
  const yFor = (val) => padTop + innerH * (1 - Math.max(20, Math.min(100, val)) / 100);

  const linePath = (vals) => vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xs[i].toFixed(1)} ${yFor(v).toFixed(1)}`).join(' ');
  const dots = (vals, color) => vals
    .map((v, i) => `<circle cx="${xs[i].toFixed(1)}" cy="${yFor(v).toFixed(1)}" r="4" fill="${color}" stroke="#050B16" stroke-width="1.5" />`)
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" class="curve-svg" role="img" aria-label="Early Mid Late Power Curve">
      <line x1="${padX}" y1="${padTop}" x2="${w - padX}" y2="${padTop}" stroke="rgba(148,163,184,0.14)" stroke-dasharray="3 3" />
      <line x1="${padX}" y1="${padTop + innerH * 0.5}" x2="${w - padX}" y2="${padTop + innerH * 0.5}" stroke="rgba(148,163,184,0.18)" stroke-dasharray="3 3" />
      <line x1="${padX}" y1="${padTop + innerH}" x2="${w - padX}" y2="${padTop + innerH}" stroke="rgba(148,163,184,0.25)" />
      <path d="${linePath(redCurve)}" fill="none" stroke="#F43F5E" stroke-width="2.5" stroke-linecap="round" />
      <path d="${linePath(blueCurve)}" fill="none" stroke="#00AEEF" stroke-width="2.8" stroke-linecap="round" />
      ${dots(redCurve, '#F43F5E')}
      ${dots(blueCurve, '#00AEEF')}
      <text x="${xs[0]}" y="${h - 6}" text-anchor="middle" fill="#94A3B8" font-size="9" font-weight="800">EARLY (0-15m)</text>
      <text x="${xs[1]}" y="${h - 6}" text-anchor="middle" fill="#94A3B8" font-size="9" font-weight="800">MID (15-28m)</text>
      <text x="${xs[2]}" y="${h - 6}" text-anchor="middle" fill="#94A3B8" font-size="9" font-weight="800">LATE (28m+)</text>
    </svg>
  `;
}

/**
 * FIFA-style Summoner's Rift Tactical Macro Map SVG showing jungle pathing flow
 * and Voidgrub / Baron / Drake objective control heat zones.
 */
export function renderRiftTacticalMapSvg(opp, layer = 'jungle') {
  const topW = Math.max(2.5, (opp.jungleTendency.topPathPct / 100) * 7.5);
  const botW = Math.max(2.5, (opp.jungleTendency.botPathPct / 100) * 7.5);
  const grubR = 16 + (opp.objectives.voidgrubsPct / 100) * 14;
  const drakeR = 16 + (opp.objectives.firstDrakePct / 100) * 14;

  let overlaySvg = '';
  if (layer === 'vision') {
    overlaySvg = `
      <!-- Deep Ward & Control Ward Heat Zones -->
      <circle cx="152" cy="118" r="24" fill="rgba(56,189,248,0.24)" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="3 3" />
      <circle cx="152" cy="118" r="5" fill="#38BDF8" />
      <text x="152" y="90" text-anchor="middle" fill="#7DD3FC" font-size="9" font-weight="900">PIXEL BUSH 74%</text>

      <circle cx="206" cy="198" r="22" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="3 3" />
      <circle cx="206" cy="198" r="5" fill="#38BDF8" />
      <text x="206" y="232" text-anchor="middle" fill="#7DD3FC" font-size="9" font-weight="900">BOT TRI-BRUSH 68%</text>

      <circle cx="106" cy="166" r="18" fill="rgba(251,191,36,0.22)" stroke="#FBBF24" stroke-width="1.8" />
      <circle cx="106" cy="166" r="4.5" fill="#FBBF24" />
      <text x="106" y="196" text-anchor="middle" fill="#FDE68A" font-size="8.5" font-weight="900">RAPTOR WARD 62%</text>

      <circle cx="256" cy="138" r="16" fill="rgba(244,63,94,0.22)" stroke="#F43F5E" stroke-width="1.8" />
      <circle cx="256" cy="138" r="4.5" fill="#F43F5E" />
      <text x="256" y="120" text-anchor="middle" fill="#FDA4AF" font-size="8.5" font-weight="900">SWEEP ZONE</text>
    `;
  } else if (layer === 'dives') {
    overlaySvg = `
      <!-- Lv.3-6 Lane-Swap & Tower Dive Threat Zones -->
      <circle cx="72" cy="52" r="22" fill="rgba(244,63,94,0.28)" stroke="#F43F5E" stroke-width="2" />
      <text x="122" y="42" fill="#FDA4AF" font-size="9.5" font-weight="900">TOP DIVE RISK ${opp.jungleTendency.topPathPct}%</text>

      <circle cx="298" cy="262" r="24" fill="rgba(251,191,36,0.24)" stroke="#FBBF24" stroke-width="2" />
      <text x="234" y="266" text-anchor="end" fill="#FDE68A" font-size="9.5" font-weight="900">BOT 3v2 DIVE ${opp.jungleTendency.botPathPct}%</text>

      <!-- Lane-Swap Rotation Arc -->
      <path d="M 294 246 Q 178 242 78 72" fill="none" stroke="#FBBF24" stroke-width="2.6" stroke-dasharray="6 4" marker-end="url(#arrowGold)" />
      <text x="166" y="210" text-anchor="middle" fill="#FBBF24" font-size="9" font-weight="900">LANE-SWAP WINDOW (3:30–5:30)</text>
    `;
  } else {
    overlaySvg = `
      <!-- Objective Heat Zones: Voidgrubs / Baron (Top River) -->
      <circle cx="122" cy="108" r="${grubR.toFixed(1)}" fill="rgba(251,191,36,0.22)" stroke="#FBBF24" stroke-width="2" stroke-dasharray="4 3" />
      <circle cx="122" cy="108" r="5" fill="#FBBF24" />
      <text x="122" y="80" text-anchor="middle" fill="#FDE68A" font-size="9.5" font-weight="900">GRUBS ${opp.objectives.voidgrubsPct}% · BARON ${opp.objectives.baronFirstPct}%</text>

      <!-- Objective Heat Zones: Drake (Bot River) -->
      <circle cx="238" cy="214" r="${drakeR.toFixed(1)}" fill="rgba(0,174,239,0.24)" stroke="#00AEEF" stroke-width="2" stroke-dasharray="4 3" />
      <circle cx="238" cy="214" r="5" fill="#00AEEF" />
      <text x="238" y="250" text-anchor="middle" fill="#7DD3FC" font-size="9.5" font-weight="900">1ST DRAKE ${opp.objectives.firstDrakePct}%</text>

      <!-- Jungle Pathing Flow Arrows -->
      <path d="M 278 72 Q 210 56 146 96" fill="none" stroke="#FBBF24" stroke-width="${topW.toFixed(1)}" stroke-linecap="round" marker-end="url(#arrowGold)" opacity="0.9" />
      <text x="218" y="54" text-anchor="middle" fill="#FBBF24" font-size="9" font-weight="900">TOP PATH ${opp.jungleTendency.topPathPct}%</text>

      <path d="M 284 92 Q 292 162 254 198" fill="none" stroke="#00AEEF" stroke-width="${botW.toFixed(1)}" stroke-linecap="round" marker-end="url(#arrowBlue)" opacity="0.9" />
      <text x="288" y="168" text-anchor="middle" fill="#38BDF8" font-size="9" font-weight="900">BOT ${opp.jungleTendency.botPathPct}%</text>
    `;
  }

  return `
    <svg viewBox="0 0 360 320" class="rift-svg" role="img" aria-label="Summoner's Rift Tactical Macro Map">
      <defs>
        <linearGradient id="riftBg" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#07192F" />
          <stop offset="50%" stop-color="#0A1526" />
          <stop offset="100%" stop-color="#1E0C1B" />
        </linearGradient>
        <marker id="arrowBlue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#00AEEF" />
        </marker>
        <marker id="arrowGold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
        </marker>
      </defs>

      <!-- Rift Frame -->
      <rect x="8" y="8" width="344" height="304" rx="14" fill="url(#riftBg)" stroke="rgba(0,174,239,0.35)" stroke-width="1.5" />

      <!-- River diagonal -->
      <path d="M 38 42 Q 180 160 322 278" fill="none" stroke="rgba(56,189,248,0.22)" stroke-width="26" stroke-linecap="round" />

      <!-- Lanes (Top, Mid, Bot) -->
      <path d="M 42 270 L 42 42 L 318 42" fill="none" stroke="rgba(148,163,184,0.28)" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" />
      <path d="M 48 272 L 312 48" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="9" stroke-linecap="round" />
      <path d="M 42 278 L 318 278 L 318 48" fill="none" stroke="rgba(148,163,184,0.28)" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" />

      <!-- Blue & Red Nexus Bases -->
      <circle cx="42" cy="276" r="16" fill="rgba(0,174,239,0.28)" stroke="#00AEEF" stroke-width="2" />
      <text x="42" y="280" text-anchor="middle" fill="#E0F2FE" font-size="9" font-weight="900">BLUE</text>

      <circle cx="318" cy="44" r="16" fill="rgba(244,63,94,0.28)" stroke="#F43F5E" stroke-width="2" />
      <text x="318" y="48" text-anchor="middle" fill="#FFE4E6" font-size="9" font-weight="900">RED</text>

      ${overlaySvg}

      <!-- Lane Labels -->
      <text x="64" y="34" fill="#94A3B8" font-size="9" font-weight="800">TOP LANE</text>
      <text x="180" y="156" text-anchor="middle" fill="#94A3B8" font-size="9" font-weight="800">MID</text>
      <text x="274" y="298" fill="#94A3B8" font-size="9" font-weight="800">BOT LANE</text>
    </svg>
  `;
}
