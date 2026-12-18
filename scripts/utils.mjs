export const LANGUAGE_COLORS = {
  TypeScript: '#3178c6',
  Python: '#3572a5',
  JavaScript: '#f1e05a',
  Java: '#b07219',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Shell: '#89e051',
  C: '#64748b',
  'C++': '#f34b7d',
  Go: '#00add8',
  Rust: '#dea584',
  Swift: '#f05138',
  Kotlin: '#a97bff',
  SQL: '#e38c00'
};

export const LANGUAGE_SHORT = {
  TypeScript: 'TS',
  Python: 'PY',
  JavaScript: 'JS',
  Java: 'JAVA',
  HTML: 'HTML',
  CSS: 'CSS',
  Shell: 'SH',
  'C++': 'CPP',
  C: 'C',
  Go: 'GO',
  Rust: 'RS',
  Swift: 'SW',
  Kotlin: 'KT'
};

export function getLangColor(name) {
  return LANGUAGE_COLORS[name] || '#22c55e';
}

export function getShortLang(name) {
  return LANGUAGE_SHORT[name] || String(name || 'CODE').slice(0, 4).toUpperCase();
}

export function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function truncate(value, maxLen) {
  const str = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (str.length <= maxLen) return str;
  return `${str.slice(0, Math.max(0, maxLen - 3)).trimEnd()}...`;
}

export function hashString(input) {
  let h = 2166136261;
  const s = String(input ?? '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
