import { renderPixelText } from './pixel-font.mjs';
import { escapeXml, getShortLang, truncate } from './utils.mjs';

function buildWeatherLayer(weather) {
  const cond = weather.condition;
  const parts = [];

  if (cond === 'clear') {
    const stars = [
      [48, 52, 0],
      [74, 46, 0.8],
      [104, 58, 1.5],
      [130, 44, 0.4],
      [182, 52, 1.2],
      [62, 74, 1.9],
      [118, 72, 0.6]
    ];
    for (const [sx, sy, delay] of stars) {
      parts.push(
        `<rect x="${sx}" y="${sy}" width="2" height="2" fill="#cbd5e1" class="twinkle" style="animation-delay:${delay}s"/>`
      );
    }
    // Pixel crescent moon
    parts.push(`
      <g transform="translate(158, 50)" shape-rendering="crispEdges">
        <rect x="4" y="0" width="8" height="2" fill="#fde68a"/>
        <rect x="2" y="2" width="6" height="2" fill="#fde68a"/>
        <rect x="0" y="4" width="6" height="6" fill="#fde68a"/>
        <rect x="2" y="10" width="6" height="2" fill="#fde68a"/>
        <rect x="4" y="12" width="8" height="2" fill="#fde68a"/>
      </g>
    `);
  }

  if (cond === 'cloudy' || cond === 'fog' || cond === 'rain' || cond === 'storm' || cond === 'snow') {
    const cloudColor = cond === 'storm' ? '#1e293b' : '#334155';
    parts.push(`
      <g class="cloud-drift" shape-rendering="crispEdges">
        <rect x="52" y="54" width="34" height="8" fill="${cloudColor}" opacity="0.85"/>
        <rect x="58" y="48" width="20" height="6" fill="${cloudColor}" opacity="0.85"/>
        <rect x="128" y="60" width="40" height="8" fill="${cloudColor}" opacity="0.75"/>
        <rect x="136" y="54" width="22" height="6" fill="${cloudColor}" opacity="0.75"/>
      </g>
    `);
  }

  if (cond === 'rain' || cond === 'storm') {
    const drops = [46, 62, 78, 94, 110, 126, 142, 158, 174, 190];
    drops.forEach((dx, i) => {
      const dy = 48 + (i % 3) * 18;
      const delay = ((i * 0.23) % 1.2).toFixed(2);
      parts.push(
        `<line x1="${dx}" y1="${dy}" x2="${dx - 6}" y2="${dy + 14}" stroke="#38bdf8" stroke-width="1.5" opacity="0.7" class="rain-drop" style="animation-delay:${delay}s"/>`
      );
    });
    if (cond === 'storm') {
      parts.push(`<rect x="38" y="40" width="162" height="154" fill="#38bdf8" class="lightning-flash"/>`);
    }
  }

  if (cond === 'snow') {
    const flakes = [48, 68, 88, 108, 128, 148, 168, 186];
    flakes.forEach((fx, i) => {
      const fy = 46 + (i % 4) * 14;
      const delay = ((i * 0.35) % 2.1).toFixed(2);
      parts.push(
        `<rect x="${fx}" y="${fy}" width="3" height="3" fill="#e2e8f0" class="snow-flake" style="animation-delay:${delay}s"/>`
      );
    });
  }

  return parts.join('');
}

function buildSkylineLayer() {
  const buildings = [
    // Back layer
    { x: 38, y: 112, w: 22, h: 82, fill: '#0b1626', lit: '#1d4ed8' },
    { x: 64, y: 98, w: 26, h: 96, fill: '#0e1b2e', lit: '#0891b2' },
    { x: 96, y: 118, w: 24, h: 76, fill: '#0b1626', lit: '#22c55e' },
    { x: 126, y: 92, w: 28, h: 102, fill: '#0d1a2c', lit: '#38bdf8' },
    { x: 158, y: 106, w: 24, h: 88, fill: '#0b1626', lit: '#06b6d4' },
    { x: 184, y: 120, w: 18, h: 74, fill: '#0d1a2c', lit: '#f59e0b' }
  ];

  const frontBuildings = [
    { x: 44, y: 132, w: 26, h: 62, fill: '#060d17', win: '#22c55e' },
    { x: 76, y: 122, w: 30, h: 72, fill: '#050b14', win: '#38bdf8' },
    { x: 112, y: 138, w: 28, h: 56, fill: '#070f1a', win: '#22c55e' },
    { x: 146, y: 118, w: 32, h: 76, fill: '#050b14', win: '#facc15' },
    { x: 180, y: 134, w: 22, h: 60, fill: '#070f1a', win: '#38bdf8' }
  ];

  const out = [];
  for (const b of buildings) {
    out.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${b.fill}"/>`);
    for (let wy = b.y + 8; wy < 186; wy += 10) {
      for (let wx = b.x + 4; wx < b.x + b.w - 4; wx += 7) {
        if ((wx + wy) % 3 !== 0) {
          out.push(`<rect x="${wx}" y="${wy}" width="3" height="4" fill="${b.lit}" opacity="0.28"/>`);
        }
      }
    }
  }

  for (const b of frontBuildings) {
    out.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${b.fill}"/>`);
    for (let wy = b.y + 8; wy < 188; wy += 9) {
      for (let wx = b.x + 5; wx < b.x + b.w - 5; wx += 7) {
        if ((wx * 3 + wy) % 5 < 2) {
          out.push(`<rect x="${wx}" y="${wy}" width="3" height="4" fill="${b.win}" opacity="0.72"/>`);
        }
      }
    }
  }

  // Rooftop antenna with blinking red warning light
  out.push(`
    <rect x="76" y="84" width="2" height="14" fill="#334155"/>
    <rect x="75" y="82" width="4" height="3" fill="#ef4444" class="beacon-blink"/>
    <rect x="139" y="80" width="2" height="12" fill="#334155"/>
    <rect x="138" y="78" width="4" height="3" fill="#22c55e" class="beacon-blink-alt"/>
  `);

  return out.join('');
}

function buildMainMonitorCommits(commits) {
  const lines = commits.slice(0, 8);
  while (lines.length < 8) {
    lines.push({ repo: 'zoimy', sha: '0000000', message: 'sync: listening for next push' });
  }
  const lineHeight = 14;
  const blockHeight = lines.length * lineHeight;

  const renderGroup = (yOffset) =>
    lines
      .map((c, idx) => {
        const y = yOffset + idx * lineHeight;
        const repoTag = truncate(c.repo, 13);
        const msg = truncate(c.message, 32);
        return `
          <text x="322" y="${y}" font-family="'Cascadia Code','Fira Code','Consolas',monospace" font-size="8.4">
            <tspan fill="#38bdf8">${escapeXml(repoTag)}</tspan><tspan fill="#475569">:</tspan> <tspan fill="#4ade80">${escapeXml(msg)}</tspan>
          </text>
        `;
      })
      .join('');

  return `
    <g clip-path="url(#mainScreenClip)">
      <g class="commit-scroll" style="--scroll-h: -${blockHeight}px">
        ${renderGroup(149)}
        ${renderGroup(149 + blockHeight)}
      </g>
    </g>
  `;
}

function buildLeftMatrixMonitor() {
  const cols = [
    { x: 215, cls: 'matrix-col-a', tokens: ['0x7F', 'A9E2', '1011', 'ROOT', 'EXEC', '0x3C', 'SYNC', 'PIPE', '0x9A', 'MEM0'] },
    { x: 243, cls: 'matrix-col-b', tokens: ['SSH:', '22/T', 'TLS1', 'AUTH', '0xFF', 'HASH', 'KEY!', 'NET1', 'ACK>', '443!'] },
    { x: 270, cls: 'matrix-col-c', tokens: ['1101', '0110', 'PID7', 'SYS!', '0x04', 'NODE', 'PORT', '0x88', 'PING', 'OK!!'] }
  ];

  const colMarkup = cols
    .map((col) => {
      const renderCol = (baseY) =>
        col.tokens
          .map((tok, i) => {
            const fill = i === col.tokens.length - 1 ? '#86efac' : i % 3 === 0 ? '#22c55e' : '#15803d';
            return `<text x="${col.x}" y="${baseY + i * 11}" font-family="'Consolas','Courier New',monospace" font-size="7.5" fill="${fill}">${tok}</text>`;
          })
          .join('');
      return `
        <g class="${col.cls}">
          ${renderCol(146)}
          ${renderCol(146 + col.tokens.length * 11)}
        </g>
      `;
    })
    .join('');

  return `
    <g clip-path="url(#leftScreenClip)">
      ${colMarkup}
    </g>
    <rect x="210" y="244" width="82" height="20" fill="#06120d"/>
    <line x1="210" y1="244" x2="292" y2="244" stroke="#14532d" stroke-width="1"/>
    ${renderPixelText('SYS', { x: 214, y: 247, pixelSize: 1, fill: '#22c55e' })}
    <rect x="234" y="248" width="52" height="4" fill="#0f291e"/>
    <rect x="234" y="248" width="38" height="4" fill="#22c55e" class="bar-pulse"/>
    ${renderPixelText('NET', { x: 214, y: 255, pixelSize: 1, fill: '#38bdf8' })}
    <rect x="234" y="256" width="52" height="4" fill="#0c2432"/>
    <rect x="234" y="256" width="44" height="4" fill="#38bdf8" class="bar-pulse-alt"/>
  `;
}

function buildRightStatsMonitor(topLanguages) {
  const eqHeights = [14, 24, 18, 30, 22, 34, 20, 28, 16, 26];
  const eqBars = eqHeights
    .map((h, i) => {
      const bx = 613 + i * 8;
      const by = 190 - h;
      const fill = i % 3 === 0 ? '#38bdf8' : '#22c55e';
      return `<rect x="${bx}" y="${by}" width="5" height="${h}" fill="${fill}" opacity="0.88" class="eq-bar eq-${(i % 5) + 1}"/>`;
    })
    .join('');

  const langs = topLanguages.slice(0, 4);
  const langBars = langs
    .map((lang, i) => {
      const ly = 212 + i * 14;
      const maxW = 50;
      const fillW = Math.max(8, Math.round((lang.pct / 100) * maxW));
      const shortName = getShortLang(lang.name);
      return `
        <text x="612" y="${ly + 6}" font-family="'Consolas','Courier New',monospace" font-size="7.5" fill="#94a3b8">${escapeXml(shortName)}</text>
        <rect x="638" y="${ly}" width="${maxW}" height="6" fill="#0f172a"/>
        <rect x="638" y="${ly}" width="${fillW}" height="6" fill="${lang.color}"/>
      `;
    })
    .join('');

  return `
    ${renderPixelText('TRAFFIC', { x: 612, y: 145, pixelSize: 1, fill: '#38bdf8' })}
    <line x1="608" y1="191" x2="694" y2="191" stroke="#14532d" stroke-width="1"/>
    ${eqBars}
    ${renderPixelText('STACK', { x: 612, y: 198, pixelSize: 1, fill: '#22c55e' })}
    ${langBars}
  `;
}

function buildLanguageShelfBooks(topLanguages) {
  const defaults = [
    { name: 'TypeScript', color: '#3178c6' },
    { name: 'Python', color: '#3572a5' },
    { name: 'JavaScript', color: '#f1e05a' },
    { name: 'Java', color: '#b07219' },
    { name: 'HTML', color: '#e34c26' }
  ];
  const list = topLanguages.length ? topLanguages.slice(0, 5) : defaults;
  let cursorX = 724;
  const heights = [44, 38, 46, 34, 40];
  const widths = [16, 14, 15, 13, 14];

  return list
    .map((lang, i) => {
      const w = widths[i % widths.length];
      const h = heights[i % heights.length];
      const y = 150 - h;
      const bx = cursorX;
      cursorX += w + 3;
      return `
        <g shape-rendering="crispEdges">
          <rect x="${bx}" y="${y}" width="${w}" height="${h}" fill="${lang.color}"/>
          <rect x="${bx}" y="${y}" width="3" height="${h}" fill="#ffffff" opacity="0.22"/>
          <rect x="${bx + 2}" y="${y + 7}" width="${w - 4}" height="3" fill="#0f172a" opacity="0.45"/>
          <rect x="${bx + 2}" y="${y + h - 9}" width="${w - 4}" height="2" fill="#ffffff" opacity="0.35"/>
        </g>
      `;
    })
    .join('');
}

function buildKeyboard() {
  const keys = [];
  const rows = [
    { y: 277, count: 13 },
    { y: 280, count: 13 },
    { y: 283, count: 11 }
  ];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].count; c++) {
      const kx = 348 + c * 9;
      const isAccent = (r === 0 && c === 0) || (r === 1 && c === 12);
      const fill = isAccent ? '#22c55e' : '#334155';
      const w = r === 2 && c === 4 ? 26 : 7;
      if (r === 2 && (c === 5 || c === 6)) continue;
      keys.push(`<rect x="${kx}" y="${rows[r].y}" width="${w}" height="2" fill="${fill}"/>`);
    }
  }
  return `
    <g shape-rendering="crispEdges">
      <rect x="342" y="275" width="128" height="13" rx="1" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
      <rect x="343" y="287" width="126" height="2" fill="url(#rgbDeskGrad)" class="rgb-glow"/>
      ${keys.join('')}
    </g>
  `;
}

function buildWallClock(weather) {
  const hourAngle = ((weather.hour % 12) + weather.minute / 60) * 30;
  const minAngle = weather.minute * 6;
  const cx = 656;
  const cy = 48;

  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    const x1 = +(cx + Math.sin(a) * 18).toFixed(1);
    const y1 = +(cy - Math.cos(a) * 18).toFixed(1);
    const x2 = +(cx + Math.sin(a) * 21).toFixed(1);
    const y2 = +(cy - Math.cos(a) * 21).toFixed(1);
    ticks.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 3 === 0 ? '#22c55e' : '#334155'}" stroke-width="1.5"/>`);
  }

  return `
    <g>
      <circle cx="${cx}" cy="${cy}" r="25" fill="#0b1017" stroke="#243244" stroke-width="2.5"/>
      ${ticks.join('')}
      <g transform="rotate(${hourAngle.toFixed(1)} ${cx} ${cy})">
        <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 11}" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="square"/>
      </g>
      <g transform="rotate(${minAngle.toFixed(1)} ${cx} ${cy})">
        <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 16}" stroke="#4ade80" stroke-width="1.6" stroke-linecap="square"/>
      </g>
      <g class="clock-sec" style="transform-origin:${cx}px ${cy}px">
        <line x1="${cx}" y1="${cy + 4}" x2="${cx}" y2="${cy - 18}" stroke="#38bdf8" stroke-width="1"/>
      </g>
      <circle cx="${cx}" cy="${cy}" r="2" fill="#22c55e"/>
      <rect x="633" y="77" width="46" height="13" rx="2" fill="#0b1017" stroke="#1e293b" stroke-width="1"/>
      ${renderPixelText(weather.hhmm, { x: 656, y: 80, pixelSize: 1, fill: '#38bdf8', align: 'center' })}
    </g>
  `;
}

export function renderHeroSvg(data) {
  const { weather, recentCommits, topLanguages, signText } = data;
  const weatherSummary = `${weather.city} ${weather.tempLabel} ${weather.conditionLabel}`;

  const acousticTiles = [];
  for (let ay = 20; ay < 280; ay += 24) {
    for (let ax = 250; ax < 626; ax += 24) {
      acousticTiles.push(
        `<rect x="${ax}" y="${ay}" width="20" height="20" fill="#0d141f" stroke="#111b29" stroke-width="1"/>`
      );
    }
  }

  const floorPlanks = [];
  for (let fy = 314; fy < 440; fy += 18) {
    floorPlanks.push(`<line x1="0" y1="${fy}" x2="900" y2="${fy}" stroke="#06090e" stroke-width="1.5"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440" width="900" height="440" role="img" aria-label="${escapeXml(signText)} Hacker Setup">
  <defs>
    <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#080c12"/>
      <stop offset="100%" stop-color="#0c121c"/>
    </linearGradient>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050b14"/>
      <stop offset="65%" stop-color="#0b1829"/>
      <stop offset="100%" stop-color="#102238"/>
    </linearGradient>
    <linearGradient id="deskLedGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="50%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#22c55e"/>
    </linearGradient>
    <linearGradient id="rgbDeskGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="50%" stop-color="#06b6d4"/>
      <stop offset="100%" stop-color="#4ade80"/>
    </linearGradient>
    <radialGradient id="ambientDeskGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#22c55e" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#22c55e" stop-opacity="0"/>
    </radialGradient>
    <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="2" fill="#000000" opacity="0.22"/>
    </pattern>
    <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="2.6" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <clipPath id="windowClip">
      <rect x="38" y="40" width="162" height="154"/>
    </clipPath>
    <clipPath id="leftScreenClip">
      <rect x="210" y="144" width="82" height="100"/>
    </clipPath>
    <clipPath id="mainScreenClip">
      <rect x="318" y="138" width="248" height="108"/>
    </clipPath>
  </defs>

  <style>
    .commit-scroll {
      animation: scrollCommits 22s linear infinite;
    }
    .matrix-col-a {
      animation: matrixFall 9s linear infinite;
    }
    .matrix-col-b {
      animation: matrixFall 12s linear infinite;
      animation-delay: -4s;
    }
    .matrix-col-c {
      animation: matrixFall 10.5s linear infinite;
      animation-delay: -2s;
    }
    .cursor-blink {
      animation: blinkStep 1s steps(2, start) infinite;
    }
    .beacon-blink {
      animation: blinkSoft 1.8s ease-in-out infinite;
    }
    .beacon-blink-alt {
      animation: blinkSoft 2.4s ease-in-out infinite;
      animation-delay: 0.9s;
    }
    .led-a { animation: blinkStep 1.2s steps(2, start) infinite; }
    .led-b { animation: blinkStep 0.8s steps(2, start) infinite; animation-delay: 0.3s; }
    .led-c { animation: blinkStep 1.6s steps(2, start) infinite; animation-delay: 0.7s; }
    .neon-pulse {
      animation: neonPulse 4.5s ease-in-out infinite;
    }
    .twinkle {
      animation: twinkleAnim 3s ease-in-out infinite;
    }
    .cloud-drift {
      animation: cloudMove 14s ease-in-out infinite alternate;
    }
    .rain-drop {
      animation: rainAnim 1.1s linear infinite;
    }
    .snow-flake {
      animation: snowAnim 3.2s linear infinite;
    }
    .lightning-flash {
      opacity: 0;
      animation: flashAnim 6s linear infinite;
    }
    .steam-1 { animation: steamUp 2.6s ease-out infinite; }
    .steam-2 { animation: steamUp 2.6s ease-out infinite; animation-delay: 0.9s; }
    .steam-3 { animation: steamUp 2.6s ease-out infinite; animation-delay: 1.8s; }
    .fan-spin {
      animation: spin360 1.4s linear infinite;
    }
    .clock-sec {
      animation: spin360 60s linear infinite;
    }
    .zzz-1 { animation: zzzRise 3s ease-out infinite; }
    .zzz-2 { animation: zzzRise 3s ease-out infinite; animation-delay: 1.5s; }
    .eq-bar { transform-box: fill-box; transform-origin: bottom; }
    .eq-1 { animation: eqPulse 1.1s ease-in-out infinite alternate; }
    .eq-2 { animation: eqPulse 0.8s ease-in-out infinite alternate; animation-delay: 0.2s; }
    .eq-3 { animation: eqPulse 1.3s ease-in-out infinite alternate; animation-delay: 0.4s; }
    .eq-4 { animation: eqPulse 0.9s ease-in-out infinite alternate; animation-delay: 0.1s; }
    .eq-5 { animation: eqPulse 1.2s ease-in-out infinite alternate; animation-delay: 0.6s; }
    .bar-pulse { animation: widthPulse 3s ease-in-out infinite alternate; }
    .bar-pulse-alt { animation: widthPulse 2.4s ease-in-out infinite alternate; animation-delay: 0.8s; }
    .rgb-glow { animation: rgbPulse 2.5s ease-in-out infinite alternate; }

    @keyframes scrollCommits {
      0% { transform: translateY(0); }
      100% { transform: translateY(var(--scroll-h, -112px)); }
    }
    @keyframes matrixFall {
      0% { transform: translateY(-110px); }
      100% { transform: translateY(0px); }
    }
    @keyframes blinkStep {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0.15; }
    }
    @keyframes blinkSoft {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.2; }
    }
    @keyframes neonPulse {
      0%, 100% { opacity: 1; }
      48% { opacity: 1; }
      50% { opacity: 0.72; }
      52% { opacity: 1; }
    }
    @keyframes twinkleAnim {
      0%, 100% { opacity: 0.9; }
      50% { opacity: 0.25; }
    }
    @keyframes cloudMove {
      0% { transform: translateX(-6px); }
      100% { transform: translateX(8px); }
    }
    @keyframes rainAnim {
      0% { transform: translate(0, -14px); opacity: 0; }
      20% { opacity: 0.75; }
      100% { transform: translate(-24px, 140px); opacity: 0; }
    }
    @keyframes snowAnim {
      0% { transform: translate(0, -10px); opacity: 0; }
      20% { opacity: 0.9; }
      100% { transform: translate(12px, 145px); opacity: 0; }
    }
    @keyframes flashAnim {
      0%, 93%, 96%, 100% { opacity: 0; }
      94% { opacity: 0.28; }
      95% { opacity: 0.08; }
    }
    @keyframes steamUp {
      0% { transform: translateY(0); opacity: 0.7; }
      100% { transform: translateY(-18px); opacity: 0; }
    }
    @keyframes spin360 {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes zzzRise {
      0% { transform: translate(0, 0); opacity: 0; }
      25% { opacity: 0.9; }
      100% { transform: translate(8px, -18px); opacity: 0; }
    }
    @keyframes eqPulse {
      0% { transform: scaleY(0.45); }
      100% { transform: scaleY(1); }
    }
    @keyframes widthPulse {
      0% { opacity: 0.75; }
      100% { opacity: 1; }
    }
    @keyframes rgbPulse {
      0% { opacity: 0.65; }
      100% { opacity: 1; }
    }
  </style>

  <!-- Room Wall & Floor -->
  <rect width="900" height="314" fill="url(#wallGrad)"/>
  <g opacity="0.55">
    <line x1="120" y1="0" x2="120" y2="314" stroke="#0f1724" stroke-width="1"/>
    <line x1="230" y1="0" x2="230" y2="314" stroke="#0f1724" stroke-width="1"/>
    <line x1="696" y1="0" x2="696" y2="314" stroke="#0f1724" stroke-width="1"/>
    <line x1="810" y1="0" x2="810" y2="314" stroke="#0f1724" stroke-width="1"/>
  </g>
  <!-- Acoustic foam wall zone -->
  <g>${acousticTiles.join('')}</g>

  <!-- Floor & Baseboard -->
  <rect x="0" y="306" width="900" height="8" fill="#131b27"/>
  <rect x="0" y="314" width="900" height="126" fill="#0b1017"/>
  <g>${floorPlanks.join('')}</g>
  <ellipse cx="450" cy="310" rx="280" ry="70" fill="url(#ambientDeskGlow)"/>

  <!-- Left Wall: Night Cyberpunk Window -->
  <g>
    <rect x="32" y="34" width="174" height="166" rx="2" fill="#162030" stroke="#263449" stroke-width="2"/>
    <g clip-path="url(#windowClip)">
      <rect x="38" y="40" width="162" height="154" fill="url(#skyGrad)"/>
      ${buildWeatherLayer(weather)}
      ${buildSkylineLayer()}
      <!-- Top venetian blind slats -->
      <rect x="38" y="40" width="162" height="4" fill="#1e293b"/>
      <rect x="38" y="46" width="162" height="2" fill="#1e293b" opacity="0.7"/>
      <rect x="38" y="50" width="162" height="2" fill="#1e293b" opacity="0.45"/>
    </g>
    <!-- Window mullions -->
    <rect x="118" y="40" width="3" height="154" fill="#162030"/>
    <rect x="38" y="114" width="162" height="3" fill="#162030"/>
    <!-- Window sill -->
    <rect x="24" y="198" width="190" height="11" rx="1" fill="#1e293b" stroke="#2c3c54" stroke-width="1"/>
    <!-- Pixel cactus in pot -->
    <g shape-rendering="crispEdges">
      <rect x="44" y="182" width="18" height="16" fill="#9a3412"/>
      <rect x="42" y="180" width="22" height="4" fill="#c2410c"/>
      <rect x="50" y="158" width="6" height="22" fill="#16a34a"/>
      <rect x="44" y="164" width="6" height="4" fill="#22c55e"/>
      <rect x="44" y="158" width="4" height="6" fill="#22c55e"/>
      <rect x="56" y="168" width="6" height="4" fill="#15803d"/>
      <rect x="58" y="162" width="4" height="6" fill="#22c55e"/>
    </g>
    <!-- Glowing USB key on sill -->
    <g shape-rendering="crispEdges">
      <rect x="172" y="193" width="18" height="5" fill="#0f172a"/>
      <rect x="190" y="194" width="6" height="3" fill="#94a3b8"/>
      <rect x="176" y="194" width="3" height="3" fill="#22c55e" class="led-a"/>
    </g>
    <!-- Weather HUD badge -->
    <rect x="34" y="213" width="170" height="15" rx="3" fill="#0b1017" stroke="#1e293b" stroke-width="1"/>
    ${renderPixelText(weatherSummary, { x: 119, y: 217, pixelSize: 1, fill: '#38bdf8', align: 'center' })}
  </g>

  <!-- Lower-left wall circuit schematic poster -->
  <g shape-rendering="crispEdges">
    <rect x="34" y="242" width="122" height="52" fill="#0b1017" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="40" y="248" width="110" height="40" fill="#070c12"/>
    <path d="M46 260 H74 L80 254 H108 M46 274 H88 L96 280 H142 M74 260 L82 268 H130" stroke="#15803d" stroke-width="1.5" fill="none"/>
    <rect x="44" y="258" width="4" height="4" fill="#22c55e"/>
    <rect x="106" y="252" width="6" height="4" fill="#38bdf8"/>
    <rect x="128" y="266" width="4" height="4" fill="#22c55e"/>
    <rect x="140" y="278" width="6" height="4" fill="#22c55e" class="led-b"/>
    ${renderPixelText('NETMAP', { x: 112, y: 250, pixelSize: 1, fill: '#22c55e', opacity: 0.75 })}
  </g>

  <!-- Neon Wall Sign: ZOIMY -->
  <g>
    <path d="M532 46 Q548 46 548 66 L548 112" stroke="#1e293b" stroke-width="2" fill="none"/>
    <rect x="366" y="20" width="168" height="50" rx="4" fill="#0a0f16" stroke="#223044" stroke-width="1.5"/>
    <circle cx="373" cy="27" r="1.8" fill="#334155"/>
    <circle cx="527" cy="27" r="1.8" fill="#334155"/>
    <circle cx="373" cy="63" r="1.8" fill="#334155"/>
    <circle cx="527" cy="63" r="1.8" fill="#334155"/>
    <g class="neon-pulse">
      ${renderPixelText(signText, { x: 450, y: 31, pixelSize: 4, fill: '#22c55e', glow: 'neonGlow', align: 'center' })}
      ${renderPixelText(signText, { x: 450, y: 31, pixelSize: 4, fill: '#86efac', align: 'center', opacity: 0.55 })}
    </g>
  </g>

  <!-- Wall Clock -->
  ${buildWallClock(weather)}

  <!-- Ergonomic Chair Silhouette (behind desk/monitors) -->
  <g shape-rendering="crispEdges">
    <rect x="424" y="246" width="52" height="50" rx="6" fill="#131a26" stroke="#1e293b" stroke-width="1.5"/>
    <rect x="434" y="232" width="32" height="14" rx="4" fill="#161f2e" stroke="#1e293b" stroke-width="1"/>
    <rect x="412" y="280" width="10" height="22" fill="#1a2434"/>
    <rect x="478" y="280" width="10" height="22" fill="#1a2434"/>
    <!-- Under-desk chair cylinder & caster base -->
    <rect x="446" y="316" width="8" height="52" fill="#1e293b"/>
    <rect x="416" y="366" width="68" height="6" fill="#263348"/>
    <rect x="410" y="372" width="8" height="7" fill="#0f172a"/>
    <rect x="446" y="372" width="8" height="7" fill="#0f172a"/>
    <rect x="482" y="372" width="8" height="7" fill="#0f172a"/>
  </g>

  <!-- Monitor Stand Arms & Cables -->
  <g>
    <rect x="246" y="274" width="10" height="14" fill="#1e293b"/>
    <rect x="234" y="284" width="34" height="4" fill="#334155"/>
    <rect x="440" y="274" width="20" height="13" fill="#1e293b"/>
    <rect x="406" y="284" width="88" height="4" fill="#334155"/>
    <rect x="646" y="274" width="10" height="14" fill="#1e293b"/>
    <rect x="634" y="284" width="34" height="4" fill="#334155"/>
  </g>

  <!-- Left Vertical Monitor (Matrix Code Rain) -->
  <g>
    <rect x="204" y="126" width="94" height="144" rx="3" fill="#0f172a" stroke="#263449" stroke-width="2"/>
    <rect x="210" y="132" width="82" height="132" fill="#040a07"/>
    ${buildLeftMatrixMonitor()}
    <rect x="210" y="132" width="82" height="11" fill="#0a1611"/>
    ${renderPixelText('MATRIX', { x: 214, y: 134, pixelSize: 1, fill: '#22c55e' })}
    <rect x="210" y="132" width="82" height="132" fill="url(#scanlines)" opacity="0.5"/>
  </g>

  <!-- Center Main Ultrawide Monitor (Live Git Commits) -->
  <g>
    <!-- Monitor lightbar & ambient cone -->
    <polygon points="372,114 514,114 548,266 338,266" fill="#22c55e" opacity="0.035"/>
    <rect x="376" y="109" width="134" height="5" rx="2" fill="#1e293b" stroke="#334155" stroke-width="1"/>
    <rect x="386" y="113" width="114" height="1.5" fill="#86efac" opacity="0.7"/>

    <!-- Main Monitor Chassis -->
    <rect x="308" y="114" width="266" height="160" rx="4" fill="#0f172a" stroke="#2b3b52" stroke-width="2.2"/>
    <!-- Webcam dot -->
    <circle cx="441" cy="118" r="1.5" fill="#22c55e"/>
    <!-- Screen -->
    <rect x="316" y="122" width="250" height="144" fill="#040907"/>
    <!-- Terminal title bar -->
    <rect x="316" y="122" width="250" height="15" fill="#0b1712"/>
    <circle cx="324" cy="129.5" r="2.2" fill="#ef4444"/>
    <circle cx="332" cy="129.5" r="2.2" fill="#eab308"/>
    <circle cx="340" cy="129.5" r="2.2" fill="#22c55e"/>
    <text x="352" y="132" font-family="'Consolas','Courier New',monospace" font-size="8" fill="#64748b">zoimy@hackbox:~/dev — zsh</text>

    <!-- Scrolling commits -->
    ${buildMainMonitorCommits(recentCommits)}

    <!-- Bottom prompt bar -->
    <rect x="316" y="249" width="250" height="17" fill="#07130e"/>
    <line x1="316" y1="249" x2="566" y2="249" stroke="#14532d" stroke-width="1"/>
    <text x="322" y="260" font-family="'Consolas','Courier New',monospace" font-size="8.5" fill="#22c55e">$ git log --oneline -f</text>
    <rect x="439" y="253" width="5.5" height="9" fill="#4ade80" class="cursor-blink"/>

    <!-- CRT scanlines + glass highlight -->
    <rect x="316" y="122" width="250" height="144" fill="url(#scanlines)" opacity="0.5"/>
    <polygon points="316,122 363,122 316,175" fill="#ffffff" opacity="0.03"/>

    <!-- Sticky note on acoustic wall beside monitor -->
    <rect x="579" y="120" width="16" height="16" fill="#eab308"/>
    <rect x="581" y="124" width="10" height="2" fill="#713f12"/>
    <rect x="581" y="128" width="8" height="2" fill="#713f12"/>
  </g>

  <!-- Right Monitor (Traffic + Stack) -->
  <g>
    <rect x="602" y="134" width="98" height="140" rx="3" fill="#0f172a" stroke="#263449" stroke-width="2"/>
    <rect x="608" y="140" width="86" height="128" fill="#040a07"/>
    ${buildRightStatsMonitor(topLanguages)}
    <rect x="608" y="140" width="86" height="128" fill="url(#scanlines)" opacity="0.45"/>
  </g>

  <!-- Right Wall Shelves -->
  <g>
    <!-- Top Shelf: Language Books -->
    ${buildLanguageShelfBooks(topLanguages)}
    <!-- Mini pixel alien/cube figurine -->
    <g shape-rendering="crispEdges">
      <rect x="836" y="134" width="14" height="16" fill="#1e293b"/>
      <rect x="839" y="137" width="3" height="3" fill="#22c55e"/>
      <rect x="844" y="137" width="3" height="3" fill="#22c55e"/>
      <rect x="839" y="143" width="8" height="2" fill="#38bdf8"/>
    </g>
    <rect x="716" y="150" width="152" height="7" fill="#1e293b" stroke="#2d3c52" stroke-width="1"/>

    <!-- Lower Shelf: Home-lab Router + Mini Oscilloscope -->
    <g shape-rendering="crispEdges">
      <!-- Dual antenna router -->
      <rect x="734" y="176" width="3" height="22" fill="#334155"/>
      <rect x="786" y="176" width="3" height="22" fill="#334155"/>
      <rect x="726" y="198" width="72" height="24" rx="2" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <rect x="732" y="205" width="4" height="4" fill="#22c55e" class="led-a"/>
      <rect x="740" y="205" width="4" height="4" fill="#22c55e" class="led-b"/>
      <rect x="748" y="205" width="4" height="4" fill="#38bdf8" class="led-c"/>
      <rect x="756" y="205" width="4" height="4" fill="#f59e0b" class="led-a"/>
      <rect x="770" y="204" width="20" height="6" fill="#1e293b"/>
      <!-- Mini scope -->
      <rect x="810" y="196" width="48" height="26" rx="2" fill="#0f172a" stroke="#263449" stroke-width="1.5"/>
      <rect x="814" y="200" width="28" height="16" fill="#04120c"/>
      <polyline points="815,208 820,203 824,212 829,202 834,211 840,207" fill="none" stroke="#22c55e" stroke-width="1.5"/>
      <rect x="846" y="202" width="6" height="4" fill="#38bdf8"/>
      <rect x="846" y="210" width="6" height="4" fill="#22c55e"/>
    </g>
    <rect x="716" y="222" width="152" height="7" fill="#1e293b" stroke="#2d3c52" stroke-width="1"/>
  </g>

  <!-- Desk & Peripherals -->
  <g>
    <!-- Rear LED light strip -->
    <rect x="166" y="285" width="548" height="3" fill="url(#deskLedGrad)" filter="url(#neonGlow)" opacity="0.85"/>
    <!-- Carbon Desk Slab -->
    <rect x="162" y="288" width="556" height="14" rx="2" fill="#161f2c" stroke="#263449" stroke-width="1.5"/>
    <rect x="162" y="300" width="556" height="4" fill="#0d131d"/>
    <!-- Desk Legs -->
    <rect x="180" y="304" width="14" height="108" fill="#131b27" stroke="#1e293b" stroke-width="1"/>
    <rect x="690" y="304" width="14" height="108" fill="#131b27" stroke="#1e293b" stroke-width="1"/>
    <!-- Under-desk dark floor mat -->
    <rect x="348" y="378" width="204" height="24" rx="4" fill="#0e1622" stroke="#172334" stroke-width="1" opacity="0.9"/>

    <!-- Under-desk cable tray & power strip -->
    <rect x="224" y="304" width="128" height="10" fill="#0b1017" stroke="#1e293b" stroke-width="1"/>
    <rect x="232" y="307" width="5" height="4" fill="#ef4444" class="beacon-blink"/>
    <path d="M260 314 Q276 334 294 314 M308 314 Q326 330 342 314" stroke="#1e293b" stroke-width="2" fill="none"/>

    <!-- Headset on Stand (cleanly left of vertical monitor) -->
    <g shape-rendering="crispEdges">
      <rect x="172" y="284" width="22" height="4" fill="#334155"/>
      <rect x="181" y="246" width="4" height="38" fill="#334155"/>
      <rect x="174" y="242" width="18" height="4" fill="#475569"/>
      <rect x="168" y="246" width="8" height="16" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
      <rect x="190" y="246" width="8" height="16" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
    </g>

    <!-- Hardware Debugger / Flipper Gadget -->
    <g shape-rendering="crispEdges">
      <rect x="266" y="278" width="28" height="10" fill="#0f172a" stroke="#263449" stroke-width="1"/>
      <rect x="270" y="280" width="12" height="6" fill="#f97316"/>
      <rect x="286" y="281" width="4" height="4" fill="#22c55e" class="led-b"/>
    </g>

    <!-- Desk Mat -->
    <rect x="320" y="286" width="248" height="4" fill="#090d14" stroke="#14532d" stroke-width="1"/>

    <!-- 65% Mechanical Keyboard -->
    ${buildKeyboard()}

    <!-- Mouse + braided cable -->
    <path d="M500 279 Q504 268 518 268" stroke="#1e293b" stroke-width="1.5" fill="none"/>
    <rect x="490" y="279" width="22" height="9" rx="3" fill="#0f172a" stroke="#334155" stroke-width="1"/>
    <rect x="499" y="280" width="3" height="4" fill="#38bdf8"/>

    <!-- Steaming Coffee Mug (in clear channel between center & right monitors) -->
    <g shape-rendering="crispEdges">
      <rect x="577" y="268" width="18" height="20" fill="#1e293b" stroke="#334155" stroke-width="1"/>
      <rect x="595" y="272" width="5" height="11" fill="none" stroke="#334155" stroke-width="2"/>
      <rect x="582" y="275" width="8" height="4" fill="#22c55e" opacity="0.85"/>
      <!-- Rising steam -->
      <rect x="580" y="258" width="3" height="6" fill="#94a3b8" class="steam-1"/>
      <rect x="585" y="254" width="3" height="7" fill="#cbd5e1" class="steam-2"/>
      <rect x="590" y="259" width="3" height="5" fill="#94a3b8" class="steam-3"/>
    </g>

    <!-- Mini Server / SSD Box on right of desk -->
    <g shape-rendering="crispEdges">
      <rect x="614" y="274" width="42" height="14" fill="#0f172a" stroke="#263449" stroke-width="1"/>
      <rect x="619" y="279" width="4" height="4" fill="#22c55e" class="led-a"/>
      <rect x="626" y="279" width="4" height="4" fill="#38bdf8" class="led-c"/>
      <rect x="636" y="278" width="15" height="6" fill="#1e293b"/>
    </g>
  </g>

  <!-- Tempered-Glass Hacker PC Tower -->
  <g>
    <rect x="716" y="286" width="76" height="126" rx="3" fill="#0d131d" stroke="#263449" stroke-width="2"/>
    <rect x="722" y="293" width="58" height="106" fill="#060a10" stroke="#1e293b" stroke-width="1"/>
    <!-- Top IO & Power LED -->
    <rect x="724" y="288" width="14" height="3" fill="#22c55e"/>
    <!-- 3 RGB Ring Fans -->
    ${[314, 344, 374]
      .map(
        (fy, idx) => `
      <g>
        <circle cx="770" cy="${fy}" r="11" fill="#0a1219" stroke="${idx === 1 ? '#38bdf8' : '#22c55e'}" stroke-width="1.8"/>
        <g class="fan-spin" style="transform-origin:770px ${fy}px">
          <line x1="762" y1="${fy}" x2="778" y2="${fy}" stroke="#4ade80" stroke-width="1.5" opacity="0.75"/>
          <line x1="770" y1="${fy - 8}" x2="770" y2="${fy + 8}" stroke="#38bdf8" stroke-width="1.5" opacity="0.75"/>
        </g>
      </g>`
      )
      .join('')}
    <!-- CPU Cooler & GPU Bar -->
    <rect x="728" y="310" width="22" height="22" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
    <rect x="734" y="316" width="10" height="10" fill="#22c55e" opacity="0.8"/>
    <rect x="726" y="346" width="32" height="9" fill="#1e293b"/>
    <rect x="726" y="346" width="32" height="3" fill="#22c55e" filter="url(#neonGlow)"/>
    <!-- PSU shroud -->
    <rect x="722" y="382" width="58" height="17" fill="#0b111b"/>
    ${renderPixelText('RIG', { x: 730, y: 387, pixelSize: 1, fill: '#38bdf8' })}
  </g>

  <!-- Sleeping Hacker Cat -->
  <g shape-rendering="crispEdges">
    <!-- Tail -->
    <rect x="798" y="398" width="14" height="5" fill="#d97706"/>
    <rect x="794" y="394" width="6" height="5" fill="#b45309"/>
    <!-- Body -->
    <rect x="812" y="388" width="36" height="16" fill="#f59e0b"/>
    <rect x="816" y="384" width="28" height="6" fill="#d97706"/>
    <!-- Cyber cyan collar -->
    <rect x="844" y="387" width="3" height="14" fill="#38bdf8"/>
    <!-- Head & Ears -->
    <rect x="846" y="378" width="16" height="18" fill="#f59e0b"/>
    <rect x="846" y="372" width="5" height="6" fill="#d97706"/>
    <rect x="857" y="372" width="5" height="6" fill="#d97706"/>
    <rect x="851" y="385" width="4" height="2" fill="#78350f"/>
    <rect x="857" y="385" width="4" height="2" fill="#78350f"/>
    <!-- Floating Zzz -->
    <g class="zzz-1">${renderPixelText('Z', { x: 862, y: 362, pixelSize: 1.4, fill: '#38bdf8' })}</g>
    <g class="zzz-2">${renderPixelText('Z', { x: 870, y: 354, pixelSize: 1.1, fill: '#22c55e' })}</g>
  </g>

  <!-- Bottom right rig tag -->
  ${renderPixelText('ZOIMY // LIVE RIG', { x: 884, y: 422, pixelSize: 1, fill: '#334155', align: 'right' })}
</svg>
`;
}
