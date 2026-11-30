import { useCallback, useEffect, useId, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Send as SendIcon, X as XIcon } from 'lucide-react';
import { pageTransition } from '../../animations/variants.jsx';
import assistant from '../../assets/data/assistant.json';
import useAssistant from './useAssistant.js';
import AssistantMessage from './AssistantMessage.jsx';
import AgentFace from './AgentFace.jsx';
import SoundToggle from './SoundToggle.jsx';
import usePointerGaze from './usePointerGaze.js';
import useIdleBehaviors from './useIdleBehaviors.js';
import useAgentReactions from './useAgentReactions.js';
import useExitSound from './useExitSound.js';
import { EVENTS, initialMood, nextMood } from './moodMachine.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const chipClass =
  'inline-flex min-h-11 items-center rounded-pill border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text outline-none transition-colors duration-[var(--duration-fast)] hover:border-text focus-visible:ring-2 focus-visible:ring-ring';

const Chips = ({ chips, onChoose, label }) => (
  <ul aria-label={label} className="flex flex-wrap gap-2 [@media(max-height:480px)]:flex-nowrap [@media(max-height:480px)]:overflow-x-auto">
    {chips.map((chip) => (
      <li key={chip.intent} className="[@media(max-height:480px)]:shrink-0">
        <button type="button" className={chipClass} onClick={() => onChoose(chip)}>
          {chip.label}
        </button>
      </li>
    ))}
  </ul>
);

const Assistant = () => {
  const reduceMotion = useReducedMotion();
  const { pathname } = useLocation();
  const { messages, ask, choose, chips } = useAssistant();
  const [open, setOpen] = useState(false);
  const [{ mood }, dispatchMood] = useReducer((state, action) => nextMood(state, action.type), initialMood);
  const faceRef = useRef(null);
  const [draft, setDraft] = useState('');
  const launcherRef = useRef(null);
  const panelRef = useRef(null);
  const logRef = useRef(null);
  const titleId = useId();
  const panelId = useId();

  // The character: eyes follow the pointer while the dialog is closed.
  const { look, setOverride } = usePointerGaze({ targetRef: faceRef, enabled: !open && !reduceMotion });
  useIdleBehaviors({ dispatch: dispatchMood, mood, faceRef, lookAround: look, reduceMotion });
  const { bubble, showBubble } = useAgentReactions({
    dispatch: dispatchMood,
    mood,
    setOverride,
    pathname,
    reactions: assistant.reactions,
  });
  // Decorative bubble: hide it rather than let it cover content marked data-bubble-avoid.
  const bubbleRef = useRef(null);
  useLayoutEffect(() => {
    const el = bubbleRef.current;
    if (!el) return;
    el.style.visibility = '';
    const box = el.getBoundingClientRect();
    const collides = [...document.querySelectorAll('[data-bubble-avoid]')].some((node) => {
      const r = node.getBoundingClientRect();
      return box.left < r.right && box.right > r.left && box.top < r.bottom && box.bottom > r.top;
    });
    if (collides) el.style.visibility = 'hidden';
  }, [bubble, open]);
  const handleExit = useCallback(() => {
    dispatchMood({ type: EVENTS.EXIT });
    showBubble(assistant.reactions.bye);
  }, [showBubble]);
  const handleReturn = useCallback(() => {
    dispatchMood({ type: EVENTS.RETURN });
    showBubble(assistant.reactions.wake);
  }, [showBubble]);
  const { soundOn, toggleSound } = useExitSound({ reduceMotion, onExit: handleExit, onReturn: handleReturn });

  const close = useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  // Move focus into the dialog when it opens.
  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  // Keep the newest message in view.
  useEffect(() => {
    if (open && logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [open, messages]);

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (event.key !== 'Tab' || !panelRef.current) return;

    const items = [...panelRef.current.querySelectorAll(FOCUSABLE)];
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === panelRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleSection = (id) => {
    close();
    // Same-page hash links do not trigger ScrollManager, so scroll here.
    if (pathname === '/') {
      window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    ask(draft);
    setDraft('');
  };

  const motionProps = reduceMotion
    ? { initial: false, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0 } }
    : pageTransition;

  return (
    <>
      <div
        data-assistant
        className="group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 flex items-center gap-1 print:hidden sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-[max(1.5rem,env(safe-area-inset-right))]"
      >
        {!open && bubble && (
          <p
            ref={bubbleRef}
            aria-hidden="true"
            className="agent-bubble pointer-events-none absolute bottom-full right-0 mb-2 max-w-[14rem] rounded-card border border-border-strong bg-surface px-3 py-1.5 text-sm font-semibold text-text shadow-lg"
          >
            {bubble}
          </p>
        )}
        <SoundToggle
          compact
          on={soundOn}
          onToggle={toggleSound}
          className="opacity-0 transition-opacity focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 [@media(pointer:coarse)]:hidden"
        />
        <button
          ref={launcherRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => {
            if (!open) dispatchMood({ type: EVENTS.OPEN });
            setOpen((value) => !value);
          }}
          className="inline-flex min-h-14 min-w-14 cursor-pointer items-center gap-1 rounded-pill border border-border-strong bg-surface p-1 text-sm font-bold text-text shadow-lg outline-none transition-colors duration-[var(--duration-fast)] hover:border-text focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:min-h-16 sm:pr-4"
        >
          <AgentFace ref={faceRef} mood={mood} size={56} className="sm:h-16 sm:w-16" />
          <span className="sr-only sm:not-sr-only">{assistant.label}</span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <div
              aria-hidden="true"
              onClick={close}
              className="fixed inset-0 z-[55] bg-black/40 print:hidden sm:bg-transparent"
            />
            <motion.div
              {...motionProps}
              ref={panelRef}
              id={panelId}
              data-assistant
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
              onKeyDown={handleKeyDown}
              className="fixed inset-x-0 bottom-0 z-[56] flex h-[min(85dvh,640px)] min-h-0 flex-col rounded-t-card border border-border bg-surface text-text shadow-2xl outline-none print:hidden sm:inset-x-auto sm:bottom-28 sm:right-6 sm:h-[min(600px,calc(100dvh-9rem))] sm:w-[380px] sm:rounded-card [@media(max-height:480px)]:inset-x-auto [@media(max-height:480px)]:bottom-2 [@media(max-height:480px)]:right-[max(0.5rem,env(safe-area-inset-right))] [@media(max-height:480px)]:h-[calc(100dvh-1rem)] [@media(max-height:480px)]:w-[min(380px,calc(100vw-1rem))] [@media(max-height:480px)]:rounded-card"
            >
              <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                <h2 id={titleId} className="flex items-center gap-2 text-base font-bold">
                  <AgentFace mood="happy" size={32} />
                  {assistant.title}
                </h2>
                <div className="flex items-center">
                <SoundToggle on={soundOn} onToggle={toggleSound} />
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close guide"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-muted outline-none transition-colors hover:text-text focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <XIcon className="h-5 w-5" aria-hidden="true" />
                </button>
                </div>
              </div>

              <div ref={logRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
                <ol aria-live="polite" aria-relevant="additions" aria-label="Conversation" className="flex flex-col gap-4">
                  {messages.map((message) => (
                    <AssistantMessage
                      key={message.id}
                      message={message}
                      onSection={handleSection}
                      onNavigate={close}
                    />
                  ))}
                </ol>
              </div>

              <div className="flex max-h-[45%] shrink-0 flex-col gap-3 overflow-y-auto border-t border-border px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <Chips chips={chips} onChoose={choose} label="Suggested topics" />
                <form onSubmit={handleSubmit} className="flex gap-2">
                  <label htmlFor={`${panelId}-input`} className="sr-only">
                    {assistant.inputLabel}
                  </label>
                  <input
                    id={`${panelId}-input`}
                    type="text"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={assistant.placeholder}
                    autoComplete="off"
                    className="min-h-11 min-w-0 flex-1 rounded-control border border-border-strong bg-bg px-3 text-base text-text outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button
                    type="submit"
                    aria-label="Send"
                    className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-control border border-primary bg-primary text-primary-ink outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <SendIcon className="h-5 w-5" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Assistant;
