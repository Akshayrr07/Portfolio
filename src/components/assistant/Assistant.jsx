import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Send as SendIcon, X as XIcon } from 'lucide-react';
import BrandMark from '../common/BrandMark.jsx';
import { pageTransition } from '../../animations/variants.jsx';
import assistant from '../../assets/data/assistant.json';
import useAssistant from './useAssistant.js';
import AssistantMessage from './AssistantMessage.jsx';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const chipClass =
  'inline-flex min-h-11 items-center rounded-pill border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text outline-none transition-colors duration-[var(--duration-fast)] hover:border-text focus-visible:ring-2 focus-visible:ring-ring';

const Chips = ({ chips, onChoose, label }) => (
  <ul aria-label={label} className="flex flex-wrap gap-2">
    {chips.map((chip) => (
      <li key={chip.intent}>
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
  const [draft, setDraft] = useState('');
  const launcherRef = useRef(null);
  const panelRef = useRef(null);
  const logRef = useRef(null);
  const titleId = useId();
  const panelId = useId();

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
      <button
        ref={launcherRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
        className="fixed bottom-4 right-4 z-40 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-pill border border-border-strong bg-surface py-2 pl-3 pr-4 text-sm font-bold text-text shadow-lg outline-none transition-colors duration-[var(--duration-fast)] hover:border-text focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg print:hidden sm:bottom-6 sm:right-6"
      >
        <BrandMark className="h-5 w-6 shrink-0" strokeWidth={12} />
        <span>{assistant.label}</span>
      </button>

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
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
              onKeyDown={handleKeyDown}
              className="fixed inset-x-0 bottom-0 z-[56] flex h-[min(85dvh,640px)] flex-col rounded-t-card border border-border bg-surface text-text shadow-2xl outline-none print:hidden sm:inset-x-auto sm:bottom-24 sm:right-6 sm:h-[min(600px,calc(100dvh-8rem))] sm:w-[380px] sm:rounded-card"
            >
              <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                <h2 id={titleId} className="flex items-center gap-2 text-base font-bold">
                  <BrandMark className="h-5 w-6 shrink-0" strokeWidth={12} />
                  {assistant.title}
                </h2>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close guide"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-muted outline-none transition-colors hover:text-text focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <XIcon className="h-5 w-5" aria-hidden="true" />
                </button>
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

              <div className="flex flex-col gap-3 border-t border-border px-4 py-3">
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
