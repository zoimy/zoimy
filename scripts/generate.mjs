import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchProfileData } from './fetch-data.mjs';
import { renderSakuraHeroSvg } from './render-sakura-hero.mjs';
import { renderActivityCard, renderStatsCard } from './render-cards.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const ASSETS_DIR = resolve(ROOT, 'assets');

function buildReadme(data) {
  return `<p align="center">
  <img src="./assets/hero-sakura.svg" alt="${data.username} Sakura Scene" width="100%"/>
</p>

<p align="center">
  <img src="./assets/stats.svg" alt="${data.username} GitHub Stats" width="100%"/>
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

  const basePng = await readFile(resolve(ASSETS_DIR, 'sakura-base.png'));
  const outputs = [
    ['assets/hero-sakura.svg', renderSakuraHeroSvg(data, basePng)],
    ['assets/stats.svg', renderStatsCard(data)],
    ['assets/activity.svg', renderActivityCard(data)],
    ['README.md', buildReadme(data)]
  ];

  await Promise.all(
    outputs.map(([relPath, content]) => writeFile(resolve(ROOT, relPath), content, 'utf8'))
  );

  console.log(`Generated profile assets for @${data.username}:`);
  console.log(`  Commits=${data.commitCount} PRs=${data.prCount} Stars=${data.totalStars} BestStreak=${data.bestStreak}d`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
