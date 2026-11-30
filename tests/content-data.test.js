import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');
const readJson = async (name) => JSON.parse(await readSource(`../src/assets/data/${name}.json`));
const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';
const isUrlOrNull = (value) => {
  if (value === null) return true;
  try {
    return ['https:', 'http:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

const DATA_FILES = [
  'profile', 'social', 'experience', 'projects', 'skills',
  'achievements', 'education', 'certifications',
];

test('no data file publishes a phone number or a retired address', async () => {
  for (const name of DATA_FILES) {
    const raw = await readSource(`../src/assets/data/${name}.json`);
    assert.doesNotMatch(raw, /(?:\+\d{1,3}[\s-]?)?\d{5}[\s-]?\d{5}/, `${name}: looks like a phone number`);
    assert.doesNotMatch(raw, /tel:/i, `${name}: tel: link`);
    assert.doesNotMatch(raw, /akshayrr\.dev/i, `${name}: retired address`);
  }
});

test('profile has the documented shape', async () => {
  const profile = await readJson('profile');

  for (const field of ['name', 'headline', 'title', 'tagline']) {
    assert.ok(isNonEmptyString(profile[field]), `profile.${field} must be a non-empty string`);
  }
  assert.ok(Array.isArray(profile.summary) && profile.summary.every(isNonEmptyString));
  assert.ok(Array.isArray(profile.highlights) && profile.highlights.length > 0);
  profile.highlights.forEach((item) => {
    assert.ok(isNonEmptyString(item.label) && isNonEmptyString(item.icon));
  });
  assert.ok(Array.isArray(profile.stats) && profile.stats.length > 0);
  profile.stats.forEach((stat) => {
    for (const field of ['value', 'label', 'icon', 'source']) {
      assert.ok(isNonEmptyString(stat[field]), `stat.${field} must be a non-empty string`);
    }
  });
  for (const field of ['heading', 'headingAccent', 'description']) {
    assert.ok(isNonEmptyString(profile.contact[field]), `profile.contact.${field}`);
  }
});

test('social links are null or valid, mail is mailto, resume is a hosted file', async () => {
  const social = await readJson('social');

  assert.ok(social.email === null || /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(social.email));
  for (const field of ['linkedin', 'github', 'leetcode', 'website']) {
    assert.ok(isUrlOrNull(social[field]), `social.${field} must be null or a valid URL`);
  }
  assert.ok(social.resume === null || /^\/[A-Za-z0-9_.-]+\.pdf$/.test(social.resume));
  if (social.resumeThumbnail) {
    assert.match(social.resumeThumbnail, /^\/[A-Za-z0-9_.-]+\.(png|webp|jpg)$/);
    await readFile(new URL(`../public${social.resumeThumbnail}`, import.meta.url));
  }
  if (social.resume) {
    await readFile(new URL(`../public${social.resume}`, import.meta.url));
  }
});

test('experience is grouped by company with roles', async () => {
  const experience = await readJson('experience');

  assert.ok(Array.isArray(experience) && experience.length > 0);
  assert.equal(new Set(experience.map((entry) => entry.id)).size, experience.length);
  experience.forEach((entry) => {
    assert.ok(isNonEmptyString(entry.company));
    assert.ok(Array.isArray(entry.roles) && entry.roles.length > 0);
    entry.roles.forEach((role) => {
      assert.ok(isNonEmptyString(role.title) && isNonEmptyString(role.dateRange));
      assert.ok(Array.isArray(role.highlights) && role.highlights.length > 0);
      assert.ok(Array.isArray(role.technologies));
    });
  });
});

test('projects follow the documented schema', async () => {
  const projects = await readJson('projects');

  projects.forEach((project) => {
    for (const field of ['id', 'title', 'description', 'category']) {
      assert.ok(isNonEmptyString(project[field]), `${project.id}.${field}`);
    }
    assert.ok(Array.isArray(project.stack) && project.stack.length > 0, `${project.id}.stack`);
    assert.ok(Array.isArray(project.highlights), `${project.id}.highlights`);
    assert.equal(typeof project.featured, 'boolean', `${project.id}.featured`);
    assert.deepEqual(Object.keys(project.links).sort(), ['demo', 'github'], `${project.id}.links`);
    assert.ok(isUrlOrNull(project.links.github) && isUrlOrNull(project.links.demo));
    assert.ok(project.role === null || isNonEmptyString(project.role));
    assert.ok(project.period === null || isNonEmptyString(project.period));
    assert.ok(
      project.outcome === null
        || (isNonEmptyString(project.outcome.text) && typeof project.outcome.verified === 'boolean'),
      `${project.id}.outcome`,
    );
    assert.ok(!('techStack' in project) && !('github' in project) && !('liveDemo' in project));
  });
});

test('skills are grouped, described and carry no rating levels', async () => {
  const skills = await readJson('skills');

  assert.ok(Array.isArray(skills.groups) && skills.groups.length > 0);
  skills.groups.forEach((group) => {
    assert.ok(isNonEmptyString(group.name) && group.items.length > 0);
    group.items.forEach((item) => {
      assert.ok(isNonEmptyString(item.name) && isNonEmptyString(item.description), item.name);
      assert.ok(!('level' in item), `${item.name} must not have a level`);
    });
  });
  const raw = await readSource('../src/assets/data/skills.json');
  assert.doesNotMatch(raw, /"level"/);
});

test('achievements and education follow the documented shape', async () => {
  const [achievements, education] = await Promise.all([readJson('achievements'), readJson('education')]);
  const types = ['award', 'publication', 'hackathon', 'competitive'];

  assert.equal(new Set(achievements.map((item) => item.id)).size, achievements.length);
  achievements.forEach((item) => {
    assert.ok(types.includes(item.type), `${item.id}: unknown type ${item.type}`);
    assert.ok(isNonEmptyString(item.title) && isNonEmptyString(item.issuer) && isNonEmptyString(item.description));
    assert.ok(item.year === null || Number.isInteger(item.year), `${item.id}.year`);
  });
  assert.ok(education.length > 0);
  education.forEach((item) => {
    assert.ok(isNonEmptyString(item.institution) && isNonEmptyString(item.degree));
  });
});

test('certifications keep no empty year strings', async () => {
  const certifications = await readJson('certifications');

  assert.ok(certifications.length > 0);
  certifications.forEach((item) => {
    assert.ok(item.year === null || Number.isInteger(item.year), `${item.id}.year`);
  });
});

test('nav links follow the page order and components read profile data', async () => {
  const [home, navbar, hero, about] = await Promise.all([
    readSource('../src/pages/Home.jsx'),
    readSource('../src/components/layout/Navbar.jsx'),
    readSource('../src/components/sections/Hero.jsx'),
    readSource('../src/components/sections/About.jsx'),
  ]);
  const ids = Array.from(home.matchAll(/<section\s+id="([^"]+)"/g), (match) => match[1]);
  const navTargets = Array.from(navbar.matchAll(/path:\s*'\/#([^']+)'/g), (match) => match[1]);

  assert.deepEqual(navTargets, ids);
  assert.match(hero, /profile\.json/);
  assert.match(about, /profile\.json/);
});

test('profile photo is a hosted image with alt text and dimensions', async () => {
  const profile = await readJson('profile');
  if (profile.photo === null || profile.photo === undefined) return;
  assert.match(profile.photo.src, /^\/[A-Za-z0-9_.-]+\.(webp|avif|png|jpg)$/);
  assert.ok(profile.photo.alt.trim().length > 10, 'photo needs real alt text');
  assert.ok(Number.isInteger(profile.photo.width) && Number.isInteger(profile.photo.height));
  await readFile(new URL(`../public${profile.photo.src}`, import.meta.url));
});
