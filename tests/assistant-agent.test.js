import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { clamp, computeGaze, easeToward, rectCenter } from '../src/components/assistant/gaze.js';
import { EVENTS, MOODS, initialMood, nextMood } from '../src/components/assistant/moodMachine.js';
import { COOLDOWN_MS, createSoundEngine, playBlip, playBye, shouldPlay } from '../src/components/assistant/exitSound.js';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const A = (name) => read(`../src/components/assistant/${name}`);

test('gaze: saturates at maxOffset, zero at the centre, signs follow the pointer', () => {
  const far = computeGaze(100000, 0, 0, 0, 5);
  assert.ok(Math.abs(far.x - 5) < 1e-9);
  assert.equal(far.y, 0);
  assert.equal(far.tilt, 6);

  const centre = computeGaze(50, 50, 50, 50, 5);
  assert.deepEqual([centre.x, centre.y, centre.tilt], [0, 0, 0]);

  const upLeft = computeGaze(-40, -40, 0, 0, 5);
  assert.ok(upLeft.x < 0 && upLeft.y < 0 && upLeft.tilt < 0);
  const downRight = computeGaze(40, 40, 0, 0, 5);
  assert.ok(downRight.x > 0 && downRight.y > 0);

  const near = computeGaze(24, 0, 0, 0, 5);
  assert.ok(near.x > 0 && near.x < 5, 'short distance gives a partial offset');
  assert.ok(Math.hypot(far.x, far.y) <= 5 + 1e-9);
});

test('gaze helpers: clamp, rectCenter, easeToward', () => {
  assert.equal(clamp(10, -6, 6), 6);
  assert.equal(clamp(-10, -6, 6), -6);
  assert.equal(clamp(2, -6, 6), 2);
  assert.deepEqual(rectCenter({ left: 10, top: 20, width: 40, height: 20 }), { x: 30, y: 30 });
  assert.equal(easeToward(0, 10, 0.5), 5);
});

test('moodMachine transitions', () => {
  const step = (state, type) => nextMood(state, type, 1);
  const sleepy = { mood: MOODS.SLEEPY, at: 0 };

  assert.equal(step(sleepy, EVENTS.WAKE).mood, MOODS.WAVING);
  assert.equal(step(sleepy, EVENTS.POINTER).mood, MOODS.WAVING);
  assert.equal(step({ mood: MOODS.WAVING, at: 0 }, EVENTS.SETTLE).mood, MOODS.TRACKING);
  assert.equal(step(initialMood, EVENTS.TARGET_ENTER).mood, MOODS.CURIOUS);
  assert.equal(step(initialMood, EVENTS.POINTER).mood, MOODS.TRACKING);
  assert.equal(step(initialMood, EVENTS.CLICK).mood, MOODS.HAPPY);

  const bye = step(initialMood, EVENTS.EXIT);
  assert.equal(bye.mood, MOODS.BYE);
  for (const type of [EVENTS.CLICK, EVENTS.POINTER, EVENTS.TARGET_ENTER, EVENTS.SETTLE, EVENTS.SLEEP_TIMEOUT, EVENTS.WAKE]) {
    assert.equal(step(bye, type), bye, `${type} does not overwrite bye`);
  }
  assert.equal(step(bye, EVENTS.RETURN).mood, MOODS.WAVING);

  const curious = { mood: MOODS.CURIOUS, at: 0 };
  assert.equal(step(curious, EVENTS.SLEEP_TIMEOUT), curious);
  assert.equal(step(initialMood, EVENTS.SLEEP_TIMEOUT).mood, MOODS.SLEEPY);
  assert.equal(step(initialMood, 'NOPE'), initialMood);
});

// Minimal AudioContext stand-in that records everything the recipe does.
const makeStubContext = (state = 'running') => {
  const log = { oscillators: [], gains: [], filters: [] };
  const param = (value = 0) => ({
    value,
    calls: [],
    setValueAtTime(v, t) { this.calls.push(['set', v, t]); },
    exponentialRampToValueAtTime(v, t) { this.calls.push(['ramp', v, t]); },
  });
  class Ctx {
    constructor() {
      this.state = state;
      this.currentTime = 10;
      this.destination = {};
    }
    resume() { this.state = 'running'; return Promise.resolve(); }
    createGain() {
      const node = { gain: param(1), connect() {} };
      log.gains.push(node);
      return node;
    }
    createBiquadFilter() {
      const node = { type: '', frequency: param(), Q: param(), connect() {} };
      log.filters.push(node);
      return node;
    }
    createOscillator() {
      const node = { type: '', frequency: param(), started: null, stopped: null, connect() {}, start(t) { this.started = t; }, stop(t) { this.stopped = t; } };
      log.oscillators.push(node);
      return node;
    }
  }
  return { Ctx, log };
};

test('playBye follows the recipe', () => {
  const { Ctx, log } = makeStubContext();
  const ctx = new Ctx();
  assert.equal(playBye(ctx), true);

  assert.equal(log.oscillators.length, 2);
  for (const osc of log.oscillators) {
    assert.equal(osc.type, 'sine');
    assert.ok(osc.started != null && osc.stopped != null && osc.stopped > osc.started);
  }
  const [first, second] = log.oscillators;
  assert.deepEqual(first.frequency.calls.map((c) => c[1]), [880, 660]);
  assert.deepEqual(second.frequency.calls.map((c) => c[1]), [660, 440]);
  assert.ok(second.started - first.started > 0.15);
  assert.ok(second.stopped - first.started < 0.45, 'about 0.38s in total');

  const master = log.gains[0];
  assert.ok(master.gain.value <= 0.2 && master.gain.value > 0);
  assert.equal(log.filters[0].type, 'lowpass');
  for (const gain of log.gains.slice(1)) {
    for (const [kind, value] of gain.gain.calls) assert.ok(value > 0, `${kind} never targets 0`);
  }
});

test('sound is skipped unless the context is running; blip works; cooldown holds', () => {
  const { Ctx, log } = makeStubContext('suspended');
  assert.equal(playBye(new Ctx()), false);
  assert.equal(log.oscillators.length, 0);

  const running = makeStubContext();
  assert.equal(playBlip(new running.Ctx()), true);
  assert.equal(running.log.oscillators.length, 1);

  assert.equal(COOLDOWN_MS, 15000);
  assert.equal(shouldPlay(1000, null), true);
  assert.equal(shouldPlay(10000, 1000), false);
  assert.equal(shouldPlay(16000, 1000), true);
  assert.equal(createSoundEngine(undefined), null);
});

test('engine resumes a suspended context from a gesture and then plays', async () => {
  const { Ctx, log } = makeStubContext('suspended');
  const engine = createSoundEngine(Ctx);
  assert.equal(engine.bye(), false);
  await engine.resume();
  assert.equal(engine.bye(), true);
  assert.equal(log.oscillators.length, 2);
});

test('exit sound hook uses visibilitychange and pagehide, never beforeunload/unload', async () => {
  const source = await A('useExitSound.js');
  assert.match(source, /visibilitychange/);
  assert.match(source, /pagehide/);
  assert.match(source, /mouseout/);
  assert.doesNotMatch(source, /beforeunload|['"]unload['"]/);
  assert.match(source, /pointerdown/);
  assert.match(source, /rr\.sound/);
});

test('localStorage is only touched inside try/catch', async () => {
  const source = await A('useExitSound.js');
  const uses = [...source.matchAll(/localStorage/g)].length;
  const guarded = [...source.matchAll(/try\s*\{[^}]*localStorage[^}]*\}\s*catch/g)].length;
  assert.ok(uses > 0);
  assert.equal(guarded, uses);
});

test('pointer gaze is rAF based, passive, and holds no React state', async () => {
  const source = await A('usePointerGaze.js');
  assert.match(source, /requestAnimationFrame/);
  assert.match(source, /cancelAnimationFrame/);
  assert.match(source, /\{ passive: true \}/);
  assert.doesNotMatch(source, /useState/);
});

test('face, toggle and css keep their contracts', async () => {
  const face = await A('AgentFace.jsx');
  assert.match(face, /aria-hidden="true"/);
  assert.match(face, /focusable="false"/);
  assert.match(face, /pointer-events-none/);
  assert.match(face, /memo\(/);

  const toggle = await A('SoundToggle.jsx');
  assert.match(toggle, /aria-pressed/);
  assert.match(toggle, /h-11 w-11/);

  const css = await read('../src/index.css');
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.agent-pupil/);

  const card = await read('../src/components/project/ProjectCard.jsx');
  assert.match(card, /data-agent-target="project"/);
  const layout = await read('../src/layouts/MainLayout.jsx');
  assert.doesNotMatch(layout, /ScrollProgress/);
});

test('assistant.json reactions are short plain strings without links or numbers', async () => {
  const { reactions } = JSON.parse(await read('../src/assets/data/assistant.json'));
  const strings = [];
  const walk = (node) => (typeof node === 'string' ? strings.push(node) : Object.values(node).forEach(walk));
  walk(reactions);

  for (const key of ['greet', 'project', 'contact', 'theme', 'bye', 'wake']) {
    assert.equal(typeof reactions[key], 'string', key);
  }
  for (const id of ['home', 'about', 'experience', 'projects', 'skills', 'achievements', 'contact']) {
    assert.equal(typeof reactions.sections[id], 'string', id);
  }
  for (const text of strings) {
    assert.notEqual(text.trim(), '');
    assert.ok(text.length <= 60, text);
    assert.doesNotMatch(text, /https?:|mailto:|@|\d/);
  }
});
