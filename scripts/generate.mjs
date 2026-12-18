import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchProfileData } from './fetch-data.mjs';
import { renderHeroSvg } from './render-hero.mjs';
import {
  renderAboutCard,
  renderActivityCard,
  renderProjectCard,
  renderProjectsHeaderSvg,
  renderStatsCard
} from './render-cards.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const ASSETS_DIR = resolve(ROOT, 'assets');

function buildReadme(data) {
  const projectLinks = data.projects
    .map(
      (proj, idx) =>
        `<a href="${proj.url}"><img src="./assets/project-${idx + 1}.svg" alt="${proj.name}" width="49%"/></a>`
    )
    .join('\n  ');

  return `<p align="center">
  <img src="./assets/hero-hacker.svg" alt="${data.username} Hacker Setup" width="100%"/>
</p>

<p align="center">
  <sub>Live hacker rig: center terminal scrolls my latest commits, the shelf stacks my top languages, and the window + clock track real weather &amp; time in ${data.weather.city}.</sub>
</p>

<p align="center">
  <img src="./assets/about.svg" alt="About ${data.displayName}" width="100%"/>
</p>

<p align="center">
  <img src="./assets/stats.svg" alt="${data.username} GitHub Stats" width="100%"/>
</p>

<p align="center">
  <img src="./assets/projects-header.svg" alt="Projects" width="100%"/>
</p>

<p align="center">
  ${projectLinks}
</p>

<p align="center">
  <img src="./assets/activity.svg" alt="${data.username} Activity" width="100%"/>
</p>
`;
}

async function main() {
  const rawConfig = await readFile(resolve(ROOT, 'profile.config.json'), 'utf8');
  const config = JSON.parse(rawConfig);

  const data = await fetchProfileData(config);
  await mkdir(ASSETS_DIR, { recursive: true });

  const outputs = [
    ['assets/hero-hacker.svg', renderHeroSvg(data)],
    ['assets/about.svg', renderAboutCard(data)],
    ['assets/stats.svg', renderStatsCard(data)],
    ['assets/projects-header.svg', renderProjectsHeaderSvg()],
    ['assets/activity.svg', renderActivityCard(data)],
    ['README.md', buildReadme(data)]
  ];

  data.projects.forEach((proj, idx) => {
    outputs.push([`assets/project-${idx + 1}.svg`, renderProjectCard(proj)]);
  });

  await Promise.all(
    outputs.map(([relPath, content]) => writeFile(resolve(ROOT, relPath), content, 'utf8'))
  );

  console.log(`Generated profile assets for @${data.username}:`);
  console.log(`  Commits=${data.commitCount} PRs=${data.prCount} Stars=${data.totalStars} BestStreak=${data.bestStreak}d`);
  console.log(`  Weather=${data.weather.city} ${data.weather.tempLabel} ${data.weather.conditionLabel} (${data.weather.hhmm})`);
  console.log(`  Projects=${data.projects.map((p) => p.name).join(', ')}`);
  console.log(`  Recent commits=${data.recentCommits.length}, Avatar=${data.avatarDataUri ? 'embedded' : 'fallback'}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
