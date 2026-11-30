import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { matchIntent, resolveQuery, scoreIntent, tokenize } from '../src/components/assistant/matcher.js';
import { buildActions, buildIntentReply, buildMentionReply, resolveTemplate } from '../src/components/assistant/reply.js';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');
const readJson = async (name) => JSON.parse(await readSource(`../src/assets/data/${name}.json`));

const DATA_NAMES = ['profile', 'experience', 'projects', 'skills', 'achievements', 'education', 'certifications', 'social'];
const loadData = async () => Object.fromEntries(await Promise.all(DATA_NAMES.map(async (name) => [name, await readJson(name)])));

test('assistant.json has the expected shape', async () => {
  const assistant = await readJson('assistant');
  const kinds = new Set(['section', 'route', 'link']);

  for (const key of ['label', 'title', 'placeholder', 'inputLabel', 'greeting', 'fallback', 'mentionLead', 'mentionSkill', 'mentionProjects']) {
    assert.equal(typeof assistant[key], 'string', key);
    assert.notEqual(assistant[key].trim(), '', key);
  }

  const ids = assistant.intents.map((intent) => intent.id);
  assert.equal(new Set(ids).size, ids.length, 'intent ids are unique');
  for (const intent of assistant.intents) {
    assert.ok(Array.isArray(intent.keywords) && intent.keywords.length > 0, `${intent.id}: keywords`);
    assert.equal(typeof intent.message, 'string', `${intent.id}: message`);
    for (const action of intent.actions) {
      assert.ok(kinds.has(action.kind), `${intent.id}: action kind`);
      assert.equal(typeof action.label, 'string');
      assert.equal(typeof action.target, 'string');
    }
  }

  assert.ok(assistant.chips.length >= 4);
  for (const chip of assistant.chips) {
    assert.ok(ids.includes(chip.intent), `chip "${chip.label}" points at a real intent`);
  }
});

test('matcher scores intents from normalized keywords', async () => {
  const { intents } = await readJson('assistant');
  const pick = (query) => matchIntent(query, intents)?.intent.id;

  assert.deepEqual(tokenize('Show Projects!'), ['show', 'project']);
  assert.equal(pick('Show projects'), 'projects');
  assert.equal(pick('what is his work experience?'), 'experience');
  assert.equal(pick('Where can I download the CV'), 'resume');
  assert.equal(pick('Is Akshay available for hire?'), 'availability');
  assert.equal(pick('how do I get in touch'), 'contact');
  assert.equal(pick('any hackathon awards?'), 'achievements');
  assert.equal(pick('what did you study'), 'education');
  assert.equal(pick('hello'), 'help');
  assert.equal(pick('qwerty zzz'), undefined);
  assert.ok(scoreIntent('work experience', intents.find((i) => i.id === 'experience')) > scoreIntent('experience', intents.find((i) => i.id === 'experience')));
});

test('matcher only matches whole tokens', async () => {
  const { intents } = await readJson('assistant');
  assert.equal(matchIntent('historical', intents), null);
  assert.equal(matchIntent('this', intents), null);
});

test('skill and tech mentions resolve from data, intents win when strongly matched', async () => {
  const { intents } = await readJson('assistant');
  const data = await loadData();

  const docker = resolveQuery('do you know Docker?', intents, data);
  assert.equal(docker.type, 'mention');
  assert.ok(docker.found.skills.some((skill) => skill.name === 'Docker'));
  assert.ok(docker.found.projects.length > 0);

  assert.equal(resolveQuery('show projects', intents, data).type, 'intent');
  assert.equal(resolveQuery('asdf qwer', intents, data).type, 'fallback');
});

test('every intent reply resolves fully against the real data (no hardcoded facts)', async () => {
  const { intents, mentionActions, ...config } = await readJson('assistant');
  const data = await loadData();

  for (const intent of intents) {
    const reply = buildIntentReply(intent, data);
    assert.deepEqual(reply.missing, [], `${intent.id}: unresolved fields`);
    assert.notEqual(reply.text.trim(), '', intent.id);
    // Each spec yields at least one action (the `each` specs yield one per item).
    assert.ok(reply.actions.length >= intent.actions.length || intent.actions.some((a) => a.each), `${intent.id}: dropped actions`);
  }

  const projectsReply = buildIntentReply(intents.find((i) => i.id === 'projects'), data);
  for (const project of data.projects) {
    assert.ok(projectsReply.text.includes(project.title));
    assert.ok(projectsReply.actions.some((a) => a.kind === 'route' && a.target === `/projects/${project.id}`));
  }

  const resume = buildIntentReply(intents.find((i) => i.id === 'resume'), data);
  assert.ok(resume.actions.some((a) => a.target === data.social.resume));
  const contact = buildIntentReply(intents.find((i) => i.id === 'contact'), data);
  assert.ok(contact.actions.some((a) => a.target === data.social.email));
  assert.ok(contact.actions.some((a) => a.target === data.social.linkedin));

  const found = { skills: data.skills.groups[0].items.slice(0, 1), projects: data.projects.slice(0, 1) };
  const mention = buildMentionReply(found, { ...config, mentionActions });
  assert.ok(mention.text.includes(found.skills[0].description));
  assert.ok(mention.actions.some((a) => a.target === `/projects/${found.projects[0].id}`));
});

test('template resolver reads paths, indexes, array maps, and reports missing fields', () => {
  const data = { a: { b: [{ c: 'x' }, { c: 'y' }] }, n: 'N' };
  assert.equal(resolveTemplate('{a.b[0].c}-{a.b[].c}-{a.b.length}-{n}', data).text, 'x-x, y-2-N');
  assert.deepEqual(resolveTemplate('{a.zzz}', data).missing, ['a.zzz']);
  assert.deepEqual(buildActions([{ label: '{a.zzz}', kind: 'link', target: 'x' }], data), []);
});

test('assistant data files carry no phone numbers or invented contact details', async () => {
  const raw = await readSource('../src/assets/data/assistant.json');
  assert.doesNotMatch(raw, /\d{5}[\s-]?\d{5}/);
  assert.doesNotMatch(raw, /mailto:|https?:\/\//i, 'links come from social.json, not assistant.json');
});

test('assistant is lazy-loaded behind an error boundary with a silent fallback', async () => {
  const layout = await readSource('../src/layouts/MainLayout.jsx');

  assert.match(layout, /lazy\(\(\)\s*=>\s*import\(['"]\.\.\/components\/assistant\/Assistant['"]\)\)/);
  assert.doesNotMatch(layout, /^import\s+Assistant\b/m);
  assert.match(layout, /<ErrorBoundary\s+fallback=\{null\}>[\s\S]*<Suspense\s+fallback=\{null\}>[\s\S]*<Assistant\s*\/>/);

  const boundary = await readSource('../src/components/common/ErrorBoundary.jsx');
  assert.match(boundary, /this\.props\.fallback\s*!==\s*undefined/);
});

test('assistant dialog keeps its accessibility contract', async () => {
  const source = await readSource('../src/components/assistant/Assistant.jsx');

  assert.match(source, /role="dialog"/);
  assert.match(source, /aria-modal="true"/);
  assert.match(source, /aria-labelledby=\{titleId\}/);
  assert.match(source, /aria-haspopup="dialog"/);
  assert.match(source, /aria-expanded=\{open\}/);
  assert.match(source, /aria-live="polite"/);
  assert.match(source, /event\.key === 'Escape'/);
  assert.match(source, /event\.key !== 'Tab'/);
  assert.match(source, /panelRef\.current\?\.focus\(\)/);
  assert.match(source, /launcherRef\.current\?\.focus\(\)/);
  assert.match(source, /<label htmlFor=/);
  assert.match(source, /useReducedMotion/);
  assert.match(source, /pageTransition/);
  assert.match(source, /min-h-11/);
});
