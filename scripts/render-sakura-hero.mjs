import { renderPixelText } from './pixel-font.mjs';
import { escapeXml, getShortLang, truncate } from './utils.mjs';

function buildScrollingCommits(commits) {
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
        const msg = truncate(c.message, 38);
        return `
          <text x="34" y="${y}" font-family="'Cascadia Code','Fira Code','Consolas',monospace" font-size="8.6">
            <tspan fill="#ffadd1">${escapeXml(repoTag)}</tspan><tspan fill="#64748b">:</tspan> <tspan fill="#4ade80">${escapeXml(msg)}</tspan>
          </text>
        `;
      })
      .join('');

  return `
    <g clip-path="url(#sakuraTermClip)">
      <g class="commit-scroll" style="--scroll-h: -${blockHeight}px">
        ${renderGroup(105)}
        ${renderGroup(105 + blockHeight)}
      </g>
    </g>
  `;
}

function buildLanguagePill(topLanguages) {
  const langs = topLanguages.slice(0, 4);
  const items = langs
    .map((lang, idx) => {
      const ix = 648 + idx * 56;
      const shortName = getShortLang(lang.name);
      return `
        <rect x="${ix}" y="564" width="7" height="7" rx="1" fill="${lang.color}"/>
        <text x="${ix + 11}" y="571" font-family="'Consolas','Courier New',monospace" font-size="9.5" fill="#e2e8f0">${escapeXml(shortName)}</text>
      `;
    })
    .join('');

  return `
    <g>
      <rect x="636" y="556" width="240" height="24" rx="6" fill="#080c14" fill-opacity="0.80" stroke="#263449" stroke-width="1"/>
      ${items}
    </g>
  `;
}

export function renderSakuraHeroSvg(data, basePngBuffer) {
  const b64 = basePngBuffer.toString('base64');
  const { weather, recentCommits, topLanguages, signText } = data;

  const petals = [
    { x: 720, y: 110, w: 4, h: 4, c: '#ffadd1', d: '0s', dur: '9s' },
    { x: 640, y: 140, w: 6, h: 4, c: '#ff7eb6', d: '-2s', dur: '11s' },
    { x: 780, y: 80, w: 4, h: 4, c: '#ffd4e8', d: '-4.5s', dur: '10s' },
    { x: 580, y: 170, w: 4, h: 4, c: '#ffadd1', d: '-1.2s', dur: '8.5s' },
    { x: 690, y: 210, w: 6, h: 4, c: '#ff7eb6', d: '-6s', dur: '12s' },
    { x: 520, y: 120, w: 4, h: 4, c: '#ffd4e8', d: '-3.4s', dur: '9.5s' },
    { x: 820, y: 160, w: 4, h: 4, c: '#ffadd1', d: '-5.2s', dur: '10.5s' },
    { x: 610, y: 95, w: 6, h: 4, c: '#ff7eb6', d: '-7.5s', dur: '11.5s' },
    { x: 460, y: 195, w: 4, h: 4, c: '#ffadd1', d: '-2.8s', dur: '9.2s' },
    { x: 750, y: 250, w: 4, h: 4, c: '#ffd4e8', d: '-4.1s', dur: '8.8s' },
    { x: 550, y: 260, w: 6, h: 4, c: '#ff7eb6', d: '-0.7s', dur: '10.2s' },
    { x: 660, y: 60, w: 4, h: 4, c: '#ffadd1', d: '-8.1s', dur: '12.4s' },
    { x: 495, y: 155, w: 4, h: 4, c: '#ffd4e8', d: '-1.9s', dur: '10.8s' },
    { x: 790, y: 205, w: 6, h: 4, c: '#ff7eb6', d: '-6.7s', dur: '9.8s' }
  ]
    .map(
      (p) =>
        `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${p.c}" class="petal" style="animation-duration:${p.dur};animation-delay:${p.d}"/>`
    )
    .join('');

  const stars = [
    { x: 388, y: 22, d: '0s' },
    { x: 428, y: 40, d: '1.1s' },
    { x: 468, y: 18, d: '2.2s' },
    { x: 504, y: 34, d: '0.6s' },
    { x: 538, y: 24, d: '1.7s' },
    { x: 406, y: 58, d: '2.7s' }
  ]
    .map(
      (s) =>
        `<rect x="${s.x}" y="${s.y}" width="4" height="4" fill="#ffe785" class="star" style="animation-delay:${s.d}"/>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600" role="img" aria-label="${escapeXml(signText)} Sakura Terminal Profile">
  <defs>
    <clipPath id="frameClip">
      <rect x="0" y="0" width="900" height="600" rx="12"/>
    </clipPath>
    <clipPath id="sakuraTermClip">
      <rect x="28" y="94" width="336" height="86"/>
    </clipPath>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff8cc" stop-opacity="0.34"/>
      <stop offset="60%" stop-color="#ffc44d" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#f7983b" stop-opacity="0"/>
    </radialGradient>
    <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="2.2" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <style>
    .petal {
      animation-name: driftPetal;
      animation-timing-function: linear;
      animation-iteration-count: infinite;
    }
    .star {
      animation: twinkle 3.2s ease-in-out infinite;
    }
    .sun-halo {
      animation: sunPulse 4.5s ease-in-out infinite;
    }
    .commit-scroll {
      animation: scrollCommits 22s linear infinite;
    }
    .cursor-blink {
      animation: blinkStep 1s steps(2, start) infinite;
    }
    @keyframes driftPetal {
      0% { transform: translate(0px, 0px); opacity: 0; }
      10% { opacity: 0.95; }
      85% { opacity: 0.85; }
      100% { transform: translate(-260px, 280px); opacity: 0; }
    }
    @keyframes twinkle {
      0%, 100% { opacity: 0.85; }
      50% { opacity: 0.15; }
    }
    @keyframes sunPulse {
      0%, 100% { opacity: 0.72; }
      50% { opacity: 1; }
    }
    @keyframes scrollCommits {
      0% { transform: translateY(0); }
      100% { transform: translateY(var(--scroll-h, -112px)); }
    }
    @keyframes blinkStep {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0.15; }
    }
  </style>

  <g clip-path="url(#frameClip)">
    <!-- 16-bit Pixel Landscape -->
    <image href="data:image/png;base64,${b64}" x="0" y="0" width="900" height="600" preserveAspectRatio="none" style="image-rendering:pixelated;image-rendering:crisp-edges"/>

    <!-- Pulsing Sun Halo -->
    <circle cx="222" cy="316" r="78" fill="url(#sunGlow)" class="sun-halo"/>

    <!-- Twinkling Stars & Drifting Sakura Petals -->
    <g shape-rendering="crispEdges">
      ${stars}
      ${petals}
    </g>

    <!-- Upper-Left Neon Sign + Weather/Clock Badge -->
    <g>
      <rect x="24" y="20" width="344" height="46" rx="8" fill="#080c14" fill-opacity="0.78" stroke="#263449" stroke-width="1"/>
      ${renderPixelText(signText, { x: 38, y: 32, pixelSize: 3, fill: '#22c55e', glow: 'neonGlow' })}
      ${renderPixelText(signText, { x: 38, y: 32, pixelSize: 3, fill: '#86efac', opacity: 0.5 })}
      ${renderPixelText(`${weather.city} ${weather.tempLabel}`, { x: 354, y: 31, pixelSize: 1, fill: '#ffadd1', align: 'right' })}
      ${renderPixelText(`${weather.hhmm} ${weather.conditionLabel}`, { x: 354, y: 44, pixelSize: 1, fill: '#38bdf8', align: 'right' })}
    </g>

    <!-- Upper-Left Live Commits Terminal HUD -->
    <g>
      <rect x="24" y="74" width="344" height="128" rx="8" fill="#070b12" fill-opacity="0.82" stroke="#263449" stroke-width="1"/>
      <!-- Title bar -->
      <path d="M24 82 Q24 74 32 74 L360 74 Q368 74 368 82 L368 90 L24 90 Z" fill="#0c131f" fill-opacity="0.9"/>
      <circle cx="36" cy="82" r="2.5" fill="#ef4444"/>
      <circle cx="45" cy="82" r="2.5" fill="#eab308"/>
      <circle cx="54" cy="82" r="2.5" fill="#22c55e"/>
      <text x="66" y="85" font-family="'Consolas','Courier New',monospace" font-size="8.5" fill="#94a3b8">${escapeXml(data.username)}@sakura:~/dev — zsh</text>

      <!-- Scrolling commits -->
      ${buildScrollingCommits(recentCommits)}

      <!-- Bottom prompt bar -->
      <line x1="25" y1="183" x2="367" y2="183" stroke="#1e293b" stroke-width="1"/>
      <text x="34" y="195" font-family="'Consolas','Courier New',monospace" font-size="8.5" fill="#4ade80">$ git log --oneline -f</text>
      <rect x="151" y="188" width="5.5" height="9" fill="#4ade80" class="cursor-blink"/>
    </g>

    <!-- Bottom-Right Top Languages Pill -->
    ${buildLanguagePill(topLanguages)}
  </g>

  <rect x="0.5" y="0.5" width="899" height="599" rx="12" fill="none" stroke="#21262d" stroke-width="1"/>
</svg>
`;
}
