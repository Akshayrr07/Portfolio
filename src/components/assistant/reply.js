// Pure reply builder: turns data-file templates plus portfolio data into a
// message and action list. Every fact comes from `data`; nothing is hardcoded.

const SEGMENT = /([^.[\]]+)|\[(\d*)\]/g;

const parsePath = (path) => [...path.matchAll(SEGMENT)].map((m) => (m[1] !== undefined ? { key: m[1] } : { index: m[2] }));

const read = (value, segments) => {
  if (segments.length === 0) return value;
  if (value === null || value === undefined) return undefined;
  const [head, ...rest] = segments;

  if (head.key !== undefined) return read(value[head.key], rest);
  if (!Array.isArray(value)) return undefined;
  if (head.index === '') {
    const mapped = value.map((entry) => read(entry, rest));
    return mapped.some((entry) => entry === undefined || entry === null || entry === '') ? undefined : mapped.join(', ');
  }
  return read(value[Number(head.index)], rest);
};

// Replaces {path} tokens. `missing` lists tokens that did not resolve.
export const resolveTemplate = (template, context) => {
  const missing = [];
  const text = String(template).replace(/\{([^}]+)\}/g, (_, path) => {
    const value = read(context, parsePath(path.trim()));
    if (value === undefined || value === null || value === '') {
      missing.push(path);
      return '';
    }
    return String(value);
  });

  return { text, missing };
};

const buildAction = (spec, context) => {
  const label = resolveTemplate(spec.label, context);
  const target = resolveTemplate(spec.target, context);
  if (label.missing.length || target.missing.length) return null;
  return { label: label.text, kind: spec.kind, target: target.text };
};

export const buildActions = (specs, data) => {
  const actions = [];

  for (const spec of specs ?? []) {
    if (spec.requires && !data[spec.requires]?.length) continue;
    if (spec.each) {
      for (const item of data[spec.each] ?? []) {
        const action = buildAction(spec, { ...data, item });
        if (action) actions.push(action);
      }
    } else {
      const action = buildAction(spec, data);
      if (action) actions.push(action);
    }
  }

  return actions;
};

// Reply for a matched intent. Unresolved tokens are reported, and the reply
// falls back to its lead-in rather than showing a half-filled sentence.
export const buildIntentReply = (intent, data) => {
  const { text, missing } = resolveTemplate(intent.message, data);
  return { text, missing, actions: buildActions(intent.actions, data) };
};

// Reply for skills/tech named in the query. Phrasing comes from assistant.json.
export const buildMentionReply = (found, config) => {
  const lines = found.skills.map((skill) => resolveTemplate(config.mentionSkill, { item: skill }).text);
  if (found.projects.length) {
    lines.push(resolveTemplate(config.mentionProjects, { projects: found.projects }).text);
  }

  const actions = buildActions(config.mentionActions, { projects: found.projects, skills: found.skills });
  return { text: [config.mentionLead, ...lines].join(' '), missing: [], actions };
};
