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
