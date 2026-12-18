import { renderPixelText } from './pixel-font.mjs';
import { escapeXml, hashString, truncate } from './utils.mjs';

const CARD_BG = '#0f141b';
const CARD_BORDER = '#21262d';

const HEATMAP_PALETTE = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'];

function renderCornerBrackets(x, y, size, color = '#22c55e') {
  const len = 12;
  const x2 = x + size;
  const y2 = y + size;
  return `
    <g stroke="${color}" stroke-width="2" fill="none" shape-rendering="crispEdges">
      <polyline points="${x},${y + len} ${x},${y} ${x + len},${y}"/>
      <polyline points="${x2 - len},${y} ${x2},${y} ${x2},${y + len}"/>
      <polyline points="${x},${y2 - len} ${x},${y2} ${x + len},${y2}"/>
      <polyline points="${x2 - len},${y2} ${x2},${y2} ${x2},${y2 - len}"/>
    </g>
  `;
}

export function renderAboutCard(data) {
  const stack = (data.stack || []).slice(0, 8);
  let pillX = 28;
  const pills = stack
    .map((item) => {
      const label = truncate(item, 14);
      const w = Math.max(48, label.length * 7.2 + 18);
      if (pillX + w > 720) return '';
      const out = `
        <g>
          <rect x="${pillX}" y="106" width="${w.toFixed(0)}" height="22" rx="5" fill="#131c28" stroke="#223044" stroke-width="1"/>
          <text x="${(pillX + w / 2).toFixed(1)}" y="120.5" text-anchor="middle" font-family="'Consolas','Courier New',monospace" font-size="11" fill="#cbd5e1">${escapeXml(label)}</text>
        </g>
      `;
      pillX += w + 8;
      return out;
    })
    .join('');

  const avatarBlock = data.avatarDataUri
    ? `<image href="${data.avatarDataUri}" x="752" y="28" width="120" height="120" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)"/>`
    : `<rect x="752" y="28" width="120" height="120" fill="#131c28"/>${renderPixelText(data.username.slice(0, 2), { x: 812, y: 74, pixelSize: 4, fill: '#22c55e', align: 'center' })}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 180" width="900" height="180" role="img" aria-label="About ${escapeXml(data.displayName)}">
  <defs>
    <clipPath id="avatarClip">
      <rect x="752" y="28" width="120" height="120" rx="6"/>
    </clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="899" height="179" rx="12" fill="${CARD_BG}" stroke="${CARD_BORDER}" stroke-width="1"/>
  ${renderPixelText('> ABOUT', { x: 28, y: 24, pixelSize: 2, fill: '#22c55e' })}

  <text x="28" y="64" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="22" font-weight="700" fill="#f0f6fc">${escapeXml(data.displayName)}</text>
  <text x="${34 + data.displayName.length * 12}" y="64" font-family="'Consolas','Courier New',monospace" font-size="13" fill="#38bdf8">@${escapeXml(data.username)}</text>

  <text x="28" y="90" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="13.5" fill="#94a3b8">${escapeXml(truncate(data.bio, 76))}</text>

  ${pills}

  <text x="28" y="156" font-family="'Consolas','Courier New',monospace" font-size="12" fill="#64748b">
    <tspan fill="#cbd5e1">${data.followers}</tspan> followers  ·  <tspan fill="#cbd5e1">${data.publicRepos}</tspan> repositories  ·  <tspan fill="#22c55e">★</tspan> <tspan fill="#cbd5e1">${data.totalStars}</tspan> stars
  </text>

  <rect x="752" y="28" width="120" height="120" rx="6" fill="#090d14" stroke="#263449" stroke-width="1"/>
  ${avatarBlock}
  ${renderCornerBrackets(748, 24, 128, '#22c55e')}
</svg>
`;
}

export function renderStatsCard(data) {
  const items = [
    { value: String(data.commitCount), label: 'COMMITS' },
    { value: String(data.prCount), label: 'PULL REQS' },
    { value: String(data.totalStars), label: 'STARS' },
    { value: `${data.bestStreak}D`, label: 'BEST STREAK' }
  ];

  const cols = items
    .map((item, idx) => {
      const cx = 36 + idx * 220;
      const divider =
        idx > 0
          ? `<line x1="${cx - 22}" y1="22" x2="${cx - 22}" y2="86" stroke="#1e293b" stroke-width="1"/>`
          : '';
      return `
        ${divider}
        ${renderPixelText(item.value, { x: cx, y: 24, pixelSize: 4, fill: '#f8fafc' })}
        ${renderPixelText(item.label, { x: cx, y: 70, pixelSize: 1.5, fill: '#8b949e' })}
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 108" width="900" height="108" role="img" aria-label="GitHub Stats">
  <rect x="0.5" y="0.5" width="899" height="107" rx="12" fill="${CARD_BG}" stroke="${CARD_BORDER}" stroke-width="1"/>
  ${cols}
</svg>
`;
}

export function renderProjectsHeaderSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 36" width="900" height="36" role="img" aria-label="Projects">
  ${renderPixelText('> PROJECTS', { x: 4, y: 10, pixelSize: 2, fill: '#22c55e' })}
  <line x1="154" y1="17" x2="896" y2="17" stroke="#1e3a2f" stroke-width="1.5" stroke-dasharray="4 4"/>
</svg>
`;
}

function buildPixelIdenticon(seedName, color) {
  const cell = 9;
  const startX = 12;
  const startY = 12;
  const rects = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 4; col++) {
      const bit = (hashString(`${seedName}:r${row}:c${col}`) >>> 13) & 1;
      if (!bit) continue;
      const mirrorCol = 7 - col;
      rects.push(`<rect x="${startX + col * cell}" y="${startY + row * cell}" width="${cell}" height="${cell}" fill="${color}"/>`);
      if (mirrorCol !== col) {
        rects.push(`<rect x="${startX + mirrorCol * cell}" y="${startY + row * cell}" width="${cell}" height="${cell}" fill="${color}"/>`);
      }
    }
  }

  return `
    <rect x="20" y="21" width="96" height="96" rx="8" fill="#090e15" stroke="#1f2d3d" stroke-width="1"/>
    <rect x="20" y="21" width="96" height="96" rx="8" fill="${color}" opacity="0.09"/>
    <g transform="translate(20, 21)" shape-rendering="crispEdges">
      ${rects.join('')}
    </g>
  `;
}

export function renderProjectCard(project) {
  const name = truncate(project.name, 26);
  const desc = truncate(project.description || 'Active repository on GitHub.', 45);
  const lang = project.language || 'Code';
  const langColor = project.languageColor || '#22c55e';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 442 138" width="442" height="138" role="img" aria-label="${escapeXml(project.name)}">
  <rect x="0.5" y="0.5" width="441" height="137" rx="12" fill="${CARD_BG}" stroke="${CARD_BORDER}" stroke-width="1"/>
  ${buildPixelIdenticon(project.name, langColor)}
  <text x="134" y="42" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="16" font-weight="700" fill="#f0f6fc">${escapeXml(name)}</text>
  <text x="134" y="66" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="12.5" fill="#8b949e">${escapeXml(desc)}</text>

  ${renderPixelText(`★ ${project.stars}`, { x: 134, y: 102, pixelSize: 1.8, fill: '#22c55e' })}

  <rect x="330" y="103" width="10" height="10" rx="2" fill="${langColor}"/>
  <text x="346" y="112" font-family="'Consolas','Courier New',monospace" font-size="12" fill="#cbd5e1">${escapeXml(truncate(lang, 12))}</text>
</svg>
`;
}

export function renderActivityCard(data) {
  const days = data.calendarDays || [];
  const totalCols = 26;
  const cells = [];

  for (let i = 0; i < totalCols * 7; i++) {
    const col = Math.floor(i / 7);
    const row = i % 7;
    const day = days[i];
    const lvl = Math.min(4, Math.max(0, Number(day?.level ?? 0)));
    const x = 28 + col * 20;
    const y = 54 + row * 20;
    const fill = HEATMAP_PALETTE[lvl];
    cells.push(`<rect x="${x}" y="${y}" width="15" height="15" rx="2.5" fill="${fill}"/>`);
  }

  const dayUnit = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 220" width="900" height="220" role="img" aria-label="GitHub Activity">
  <rect x="0.5" y="0.5" width="899" height="219" rx="12" fill="${CARD_BG}" stroke="${CARD_BORDER}" stroke-width="1"/>
  ${renderPixelText('> ACTIVITY', { x: 28, y: 22, pixelSize: 2, fill: '#22c55e' })}
  <text x="872" y="34" text-anchor="end" font-family="'Consolas','Courier New',monospace" font-size="10" fill="#475569">SYNCED ${escapeXml(data.updatedAt)}</text>

  <g>${cells.join('')}</g>

  <line x1="566" y1="54" x2="566" y2="190" stroke="#1e293b" stroke-width="1"/>

  <g transform="translate(594, 54)">
    ${renderPixelText('CURRENT STREAK', { x: 0, y: 0, pixelSize: 1.5, fill: '#8b949e' })}
    <text x="0" y="29" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="18" font-weight="700" fill="#f0f6fc">${dayUnit(data.currentStreak)}</text>

    ${renderPixelText('BEST STREAK', { x: 0, y: 50, pixelSize: 1.5, fill: '#8b949e' })}
    <text x="0" y="79" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="18" font-weight="700" fill="#f0f6fc">${dayUnit(data.bestStreak)}</text>

    ${renderPixelText('LAST 12M', { x: 0, y: 100, pixelSize: 1.5, fill: '#8b949e' })}
    <text x="0" y="129" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="18" font-weight="700" fill="#22c55e">${data.totalContributions}</text>
  </g>
</svg>
`;
}
