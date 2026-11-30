// Pure mood reducer for the guide character. No timers here: the hooks own
// timing and dispatch the *_TIMEOUT / SETTLE events.

export const MOODS = Object.freeze({
  IDLE: 'idle',
  TRACKING: 'tracking',
  CURIOUS: 'curious',
  HAPPY: 'happy',
  SLEEPY: 'sleepy',
  WAVING: 'waving',
  BYE: 'bye',
});

export const EVENTS = Object.freeze({
  POINTER: 'POINTER', // pointer moved (rare dispatch, throttled by the hook)
  TARGET_ENTER: 'TARGET_ENTER',
  TARGET_LEAVE: 'TARGET_LEAVE',
  CLICK: 'CLICK',
  THEME: 'THEME',
  OPEN: 'OPEN',
  ROUTE: 'ROUTE',
  GREET: 'GREET',
  WAKE: 'WAKE', // any input while sleepy
  TRACK_TIMEOUT: 'TRACK_TIMEOUT',
  SLEEP_TIMEOUT: 'SLEEP_TIMEOUT',
  SETTLE: 'SETTLE', // transient mood (happy / waving) finished
  EXIT: 'EXIT',
  RETURN: 'RETURN',
});

export const initialMood = { mood: MOODS.IDLE, at: 0 };

const to = (state, mood, now) => (state.mood === mood ? state : { mood, at: now });

export const nextMood = (state, event, now = 0) => {
  const { mood } = state;

  if (event === EVENTS.EXIT) return to(state, MOODS.BYE, now);
  // Nothing but RETURN leaves the bye mood.
  if (mood === MOODS.BYE) return event === EVENTS.RETURN ? to(state, MOODS.WAVING, now) : state;

  switch (event) {
    case EVENTS.GREET:
    case EVENTS.RETURN:
      return to(state, MOODS.WAVING, now);
    case EVENTS.WAKE:
    case EVENTS.POINTER:
    case EVENTS.TARGET_ENTER:
    case EVENTS.CLICK:
    case EVENTS.THEME:
    case EVENTS.OPEN:
    case EVENTS.ROUTE:
      if (mood === MOODS.SLEEPY) return to(state, MOODS.WAVING, now);
      if (event === EVENTS.WAKE) return state;
      if (event === EVENTS.POINTER) return mood === MOODS.IDLE ? to(state, MOODS.TRACKING, now) : state;
      if (event === EVENTS.TARGET_ENTER) return to(state, MOODS.CURIOUS, now);
      return to(state, MOODS.HAPPY, now);
    case EVENTS.TARGET_LEAVE:
      return mood === MOODS.CURIOUS ? to(state, MOODS.TRACKING, now) : state;
    case EVENTS.TRACK_TIMEOUT:
      return mood === MOODS.TRACKING ? to(state, MOODS.IDLE, now) : state;
    case EVENTS.SLEEP_TIMEOUT:
      return mood === MOODS.IDLE || mood === MOODS.TRACKING ? to(state, MOODS.SLEEPY, now) : state;
    case EVENTS.SETTLE:
      return mood === MOODS.HAPPY || mood === MOODS.WAVING ? to(state, MOODS.TRACKING, now) : state;
    default:
      return state;
  }
};
