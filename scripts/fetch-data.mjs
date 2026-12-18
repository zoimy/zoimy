import { getLangColor } from './utils.mjs';

const GITHUB_API = 'https://api.github.com';
const USER_AGENT = 'zoimy-hacker-profile-generator';

function githubHeaders(token) {
  const headers = {
    'User-Agent': USER_AGENT,
    Accept: 'application/vnd.github+json'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} for ${url}: ${body.slice(0, 160)}`);
  }
  return res.json();
}

function mapWeatherCode(code) {
  if (code === 0 || code === 1) return 'clear';
  if (code === 2 || code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'clear';
}

function getLocalClock(timezone) {
  try {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone || 'Europe/Chisinau',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    const parts = fmt.formatToParts(new Date());
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '23');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '42');
    return {
      hour: Number.isFinite(hour) ? hour : 23,
      minute: Number.isFinite(minute) ? minute : 42,
      hhmm: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
    };
  } catch {
    return { hour: 23, minute: 42, hhmm: '23:42' };
  }
}

async function fetchWeather(location) {
  const clock = getLocalClock(location?.timezone);
  try {
    const lat = location?.lat ?? 47.0105;
    const lon = location?.lon ?? 28.8638;
    const tz = encodeURIComponent(location?.timezone || 'Europe/Chisinau');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&timezone=${tz}`;
    const data = await fetchJson(url);
    const cur = data.current || {};
    const temp = Math.round(Number(cur.temperature_2m ?? 8));
    const condition = mapWeatherCode(Number(cur.weather_code ?? 0));
    return {
      city: (location?.city || 'CHISINAU').toUpperCase(),
      tempC: temp,
      tempLabel: `${temp >= 0 ? '' : '-'}${Math.abs(temp)}°C`,
      condition,
      conditionLabel: condition.toUpperCase(),
      isDay: Boolean(cur.is_day),
      ...clock
    };
  } catch {
    return {
      city: (location?.city || 'CHISINAU').toUpperCase(),
      tempC: 4,
      tempLabel: '4°C',
      condition: 'clear',
      conditionLabel: 'CLEAR',
      isDay: false,
      ...clock
    };
  }
}

async function fetchAvatarDataUri(avatarUrl) {
  if (!avatarUrl) return null;
  try {
    const sep = avatarUrl.includes('?') ? '&' : '?';
    const res = await fetch(`${avatarUrl}${sep}s=160`, {
      headers: { 'User-Agent': USER_AGENT }
    });
    if (!res.ok) return null;
    const mime = res.headers.get('content-type') || 'image/jpeg';
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

function computeStreaks(days) {
  if (!days.length) {
    return { currentStreak: 0, bestStreak: 0 };
  }
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let best = 0;
  let run = 0;
  for (const d of sorted) {
    if (d.count > 0) {
      run++;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }

  let idx = sorted.length - 1;
  if (idx >= 0 && sorted[idx].count === 0) {
    idx--;
  }
  let current = 0;
  while (idx >= 0 && sorted[idx].count > 0) {
    current++;
    idx--;
  }
  return { currentStreak: current, bestStreak: best };
}

function levelFromCount(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

async function fetchPublicContributions(username) {
  try {
    const data = await fetchJson(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`);
    const days = (data.contributions || []).map((d) => ({
      date: d.date,
      count: Number(d.count || 0),
      level: Number(d.level ?? levelFromCount(Number(d.count || 0)))
    }));
    const currentYear = String(new Date().getUTCFullYear());
    const thisYearTotal = days
      .filter((d) => d.date.startsWith(currentYear))
      .reduce((acc, d) => acc + d.count, 0);
    const totalLastYear = Number(data.total?.lastYear ?? days.reduce((a, d) => a + d.count, 0));
    return { days, totalContributions: thisYearTotal || totalLastYear };
  } catch {
    try {
      const res = await fetch(`https://github.com/users/${username}/contributions`, {
        headers: { 'User-Agent': USER_AGENT }
      });
      if (!res.ok) throw new Error('contributions HTML failed');
      const html = await res.text();
      const days = [];
      const tdRegex = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"/g;
      let match;
      while ((match = tdRegex.exec(html)) !== null) {
        const level = Number(match[2]);
        days.push({
          date: match[1],
          count: level === 0 ? 0 : level * 2,
          level
        });
      }
      if (days.length > 0) {
        return {
          days,
          totalContributions: days.reduce((a, d) => a + d.count, 0)
        };
      }
    } catch {
      // Fall through to deterministic empty grid
    }
    const days = [];
    const today = new Date();
    for (let i = 181; i >= 0; i--) {
      const dt = new Date(today.getTime() - i * 86400000);
      days.push({
        date: dt.toISOString().slice(0, 10),
        count: 0,
        level: 0
      });
    }
    return { days, totalContributions: 0 };
  }
}

async function fetchRepoCommitsRest(username, repos, token) {
  const headers = githubHeaders(token);
  const targets = repos.slice(0, 4);
  const results = await Promise.all(
    targets.map(async (repo) => {
      try {
        const commits = await fetchJson(
          `${GITHUB_API}/repos/${username}/${repo.name}/commits?per_page=4`,
          { headers }
        );
        return commits.map((c) => ({
          repo: repo.name,
          sha: String(c.sha || '').slice(0, 7),
          message: String(c.commit?.message || '').split('\n')[0].trim(),
          date: c.commit?.author?.date || ''
        }));
      } catch {
        return [];
      }
    })
  );
  return results
    .flat()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10);
}

async function fetchViaGraphQL(username, token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        name
        bio
        avatarUrl
        followers { totalCount }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, orderBy: { field: PUSHED_AT, direction: DESC }) {
          totalCount
          nodes {
            name
            description
            url
            stargazerCount
            pushedAt
            primaryLanguage { name color }
            languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name color }
              }
            }
          }
        }
        pinnedItems(first: 4, types: REPOSITORY) {
          nodes {
            ... on Repository {
              name
              description
              url
              stargazerCount
              primaryLanguage { name color }
            }
          }
        }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch(`${GITHUB_API}/graphql`, {
    method: 'POST',
    headers: {
      ...githubHeaders(token),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query, variables: { login: username } })
  });
  if (!res.ok) {
    throw new Error(`GraphQL HTTP ${res.status}`);
  }
  const json = await res.json();
  if (json.errors?.length || !json.data?.user) {
    throw new Error(json.errors?.[0]?.message || 'GraphQL returned no user');
  }
  const u = json.data.user;
  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4
  };
  const days = [];
  for (const w of u.contributionsCollection.contributionCalendar.weeks) {
    for (const d of w.contributionDays) {
      days.push({
        date: d.date,
        count: d.contributionCount,
        level: levelMap[d.contributionLevel] ?? levelFromCount(d.contributionCount)
      });
    }
  }

  const langTotals = new Map();
  for (const repo of u.repositories.nodes) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node.name;
      const prev = langTotals.get(name) || { name, color: edge.node.color || getLangColor(name), size: 0 };
      prev.size += edge.size;
      langTotals.set(name, prev);
    }
  }

  return {
    name: (u.name || username).trim(),
    bio: u.bio || '',
    avatarUrl: u.avatarUrl,
    followers: u.followers.totalCount,
    publicRepos: u.repositories.totalCount,
    repos: u.repositories.nodes.map((r) => ({
      name: r.name,
      description: r.description || '',
      url: r.url,
      stars: r.stargazerCount,
      language: r.primaryLanguage?.name || 'Code',
      languageColor: r.primaryLanguage?.color || getLangColor(r.primaryLanguage?.name),
      pushedAt: r.pushedAt
    })),
    pinnedRepos: (u.pinnedItems?.nodes || []).filter((n) => n?.name).map((r) => ({
      name: r.name,
      description: r.description || '',
      url: r.url,
      stars: r.stargazerCount,
      language: r.primaryLanguage?.name || 'Code',
      languageColor: r.primaryLanguage?.color || getLangColor(r.primaryLanguage?.name)
    })),
    languages: [...langTotals.values()].sort((a, b) => b.size - a.size),
    commitCount:
      u.contributionsCollection.totalCommitContributions +
      u.contributionsCollection.restrictedContributionsCount,
    prCount: u.contributionsCollection.totalPullRequestContributions,
    totalContributions: u.contributionsCollection.contributionCalendar.totalContributions,
    days
  };
}

async function fetchViaRest(username, token) {
  const headers = githubHeaders(token);
  const [user, rawRepos, contrib] = await Promise.all([
    fetchJson(`${GITHUB_API}/users/${username}`, { headers }),
    fetchJson(`${GITHUB_API}/users/${username}/repos?per_page=100&sort=pushed`, { headers }),
    fetchPublicContributions(username)
  ]);

  const ownRepos = rawRepos
    .filter((r) => !r.fork && r.name.toLowerCase() !== username.toLowerCase())
    .map((r) => ({
      name: r.name,
      description: r.description || '',
      url: r.html_url,
      stars: Number(r.stargazers_count || 0),
      language: r.language || 'Code',
      languageColor: getLangColor(r.language),
      pushedAt: r.pushed_at || ''
    }));

  const langCounts = new Map();
  for (const r of ownRepos) {
    if (!r.language || r.language === 'Code') continue;
    const prev = langCounts.get(r.language) || {
      name: r.language,
      color: getLangColor(r.language),
      size: 0
    };
    prev.size += 1;
    langCounts.set(r.language, prev);
  }

  let prCount = 0;
  try {
    const prs = await fetchJson(
      `${GITHUB_API}/search/issues?q=author:${username}+type:pr&per_page=1`,
      { headers }
    );
    prCount = Number(prs.total_count || 0);
  } catch {
    prCount = 0;
  }

  return {
    name: (user.name || username).trim(),
    bio: user.bio || '',
    avatarUrl: user.avatar_url,
    followers: Number(user.followers || 0),
    publicRepos: Number(user.public_repos || ownRepos.length),
    repos: ownRepos,
    pinnedRepos: [],
    languages: [...langCounts.values()].sort((a, b) => b.size - a.size),
    commitCount: contrib.totalContributions,
    prCount,
    totalContributions: contrib.totalContributions,
    days: contrib.days
  };
}

function selectFeaturedProjects(config, repos, pinnedRepos) {
  const byName = new Map(repos.map((r) => [r.name, r]));
  const descMap = config.repoDescriptions || {};
  let chosen = [];

  if (Array.isArray(config.featuredRepos) && config.featuredRepos.length > 0) {
    chosen = config.featuredRepos.map((name) => byName.get(name)).filter(Boolean);
  } else if (pinnedRepos.length > 0) {
    chosen = pinnedRepos.slice(0, 4);
  } else {
    chosen = repos.slice(0, 4);
  }

  while (chosen.length < 4 && repos.length > chosen.length) {
    const next = repos.find((r) => !chosen.some((c) => c.name === r.name));
    if (!next) break;
    chosen.push(next);
  }

  return chosen.slice(0, 4).map((r) => ({
    ...r,
    description: r.description || descMap[r.name] || 'Active repository on GitHub.'
  }));
}

export async function fetchProfileData(config) {
  const username = config.username;
  const token = process.env.GITHUB_TOKEN || '';

  let gh;
  if (token) {
    try {
      gh = await fetchViaGraphQL(username, token);
    } catch (err) {
      console.warn(`GraphQL failed (${err.message}), falling back to REST...`);
      gh = await fetchViaRest(username, token);
    }
  } else {
    gh = await fetchViaRest(username, token);
  }

  const [commits, avatarDataUri, weather] = await Promise.all([
    fetchRepoCommitsRest(username, gh.repos, token),
    fetchAvatarDataUri(gh.avatarUrl),
    fetchWeather(config.location)
  ]);

  const { currentStreak, bestStreak } = computeStreaks(gh.days);
  const totalStars = gh.repos.reduce((sum, r) => sum + r.stars, 0);
  const totalLangSize = gh.languages.reduce((sum, l) => sum + l.size, 0) || 1;
  const topLanguages = gh.languages.slice(0, 5).map((l) => ({
    ...l,
    pct: Math.max(4, Math.round((l.size / totalLangSize) * 100))
  }));

  const recentCommits = commits.length
    ? commits
    : [
        { repo: 'pstack', sha: 'a1b2c3d', message: 'feat(antigravity): adapt pstack plugin' },
        { repo: 'ascs_project', sha: '4e5f6a7', message: 'fix(dashboard): keep suite report' },
        { repo: 'music-app', sha: '8c9d0e1', message: 'feat(player): audio queue state' },
        { repo: 'social-app', sha: '2f3a4b5', message: 'refactor(api): clean feed query' }
      ];

  const projects = selectFeaturedProjects(config, gh.repos, gh.pinnedRepos);

  return {
    username,
    displayName: config.displayName || gh.name || username,
    signText: config.signText || username.toUpperCase(),
    bio: config.bio || gh.bio || 'Software Developer',
    stack: config.stack || [],
    followers: gh.followers,
    publicRepos: gh.publicRepos,
    totalStars,
    commitCount: gh.commitCount,
    prCount: gh.prCount,
    currentStreak,
    bestStreak,
    totalContributions: gh.totalContributions,
    avatarDataUri,
    recentCommits,
    topLanguages,
    projects,
    calendarDays: gh.days.slice(-182),
    weather,
    updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
  };
}
