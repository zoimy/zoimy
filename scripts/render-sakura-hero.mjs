import { escapeXml } from './utils.mjs';

export function renderSakuraHeroSvg(data, basePngBuffer) {
  const b64 = basePngBuffer.toString('base64');
  const { signText } = data;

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
    { x: 56, y: 28, d: '0s' },
    { x: 132, y: 44, d: '1.4s' },
    { x: 208, y: 24, d: '2.2s' },
    { x: 296, y: 38, d: '0.6s' },
    { x: 388, y: 22, d: '1.8s' },
    { x: 468, y: 34, d: '2.7s' }
  ]
    .map(
      (s) =>
        `<rect x="${s.x}" y="${s.y}" width="4" height="4" fill="#ffe785" class="star" style="animation-delay:${s.d}"/>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600" role="img" aria-label="${escapeXml(signText)} Sakura Pixel Art">
  <defs>
    <clipPath id="frameClip">
      <rect x="0" y="0" width="900" height="600" rx="12"/>
    </clipPath>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff8cc" stop-opacity="0.34"/>
      <stop offset="60%" stop-color="#ffc44d" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#f7983b" stop-opacity="0"/>
    </radialGradient>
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
  </style>

  <g clip-path="url(#frameClip)">
    <image href="data:image/png;base64,${b64}" x="0" y="0" width="900" height="600" preserveAspectRatio="none" style="image-rendering:pixelated;image-rendering:crisp-edges"/>
    <circle cx="222" cy="316" r="78" fill="url(#sunGlow)" class="sun-halo"/>
    <g shape-rendering="crispEdges">
      ${stars}
      ${petals}
    </g>
  </g>

  <rect x="0.5" y="0.5" width="899" height="599" rx="12" fill="none" stroke="#21262d" stroke-width="1"/>
</svg>
`;
}
