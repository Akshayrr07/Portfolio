// Pure keyword matcher for the navigation assistant. No React, no data imports:
// intents and portfolio data are passed in so this module stays unit-testable.

export const MIN_INTENT_SCORE = 1;
// A skill/tech mention beats an intent that only matched one weak keyword.
export const STRONG_INTENT_SCORE = 2;

const stem = (token) => (token.length > 3 && token.endsWith('s') && !token.endsWith('ss') ? token.slice(0, -1) : token);

export const tokenize = (text) =>
  String(text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9+#\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map(stem);

// Space-padded so a keyword only matches whole tokens or whole token phrases.
export const normalize = (text) => ` ${tokenize(text).join(' ')} `;

export const scoreIntent = (query, intent) => {
  const padded = normalize(query);
  const seen = new Set();
  let score = 0;

  for (const keyword of intent.keywords ?? []) {
    const key = tokenize(keyword).join(' ');
    if (!key || seen.has(key)) continue;
    seen.add(key);
    if (padded.includes(` ${key} `)) score += key.split(' ').length;
  }

  return score;
};

// Returns { intent, score } for the best intent, or null below the threshold.
// Ties go to the intent listed first in the data.
export const matchIntent = (query, intents) => {
  let best = null;

  for (const intent of intents) {
    const score = scoreIntent(query, intent);
    if (score >= MIN_INTENT_SCORE && (!best || score > best.score)) best = { intent, score };
  }

  return best;
};

const nameKeys = (name) => {
  const full = tokenize(name).join(' ');
  const stripped = tokenize(String(name).replace(/\([^)]*\)/g, ' ')).join(' ');
  return [...new Set([full, stripped].filter(Boolean))];
};

const mentions = (padded, name) => nameKeys(name).some((key) => padded.includes(` ${key} `));

// Finds skills named in the query, plus projects whose stack uses them.
export const lookupMentions = (query, { skills, projects }) => {
  const padded = normalize(query);
  const matchedSkills = [];

  for (const group of skills?.groups ?? []) {
    for (const item of group.items ?? []) {
      if (mentions(padded, item.name)) matchedSkills.push({ ...item, group: group.name });
    }
  }

  const matchedProjects = (projects ?? []).filter((project) =>
    (project.stack ?? []).some((tech) => mentions(padded, tech)),
  );

  return { skills: matchedSkills, projects: matchedProjects };
};

export const hasMentions = (found) => found.skills.length > 0 || found.projects.length > 0;

// Decide what to answer: { type: 'intent' | 'mention' | 'fallback', ... }
export const resolveQuery = (query, intents, data) => {
  const best = matchIntent(query, intents);
  const found = lookupMentions(query, data);

  if (hasMentions(found) && (!best || best.score < STRONG_INTENT_SCORE)) {
    return { type: 'mention', found };
  }
  if (best) return { type: 'intent', intent: best.intent, score: best.score };
  return { type: 'fallback' };
};
