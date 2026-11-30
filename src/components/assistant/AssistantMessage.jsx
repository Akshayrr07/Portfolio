import { Link } from 'react-router-dom';
import { ArrowRight as ArrowRightIcon, ExternalLink as ExternalLinkIcon } from 'lucide-react';

const actionClass =
  'inline-flex min-h-11 max-w-full items-center gap-2 rounded-control border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-text no-underline outline-none transition-colors duration-[var(--duration-fast)] hover:border-text focus-visible:ring-2 focus-visible:ring-ring';

const isModifiedClick = (event) =>
  event.defaultPrevented || event.button > 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey;

// One navigation button: section hash, in-app route, or external/mailto/PDF link.
const AssistantAction = ({ action, onSection, onNavigate }) => {
  const icon = <ArrowRightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />;

  if (action.kind === 'section') {
    return (
      <Link
        to={`/#${action.target}`}
        className={actionClass}
        onClick={(event) => !isModifiedClick(event) && onSection(action.target)}
      >
        <span className="min-w-0 break-words">{action.label}</span>
        {icon}
      </Link>
    );
  }

  if (action.kind === 'route') {
    return (
      <Link to={action.target} className={actionClass} onClick={(event) => !isModifiedClick(event) && onNavigate()}>
        <span className="min-w-0 break-words">{action.label}</span>
        {icon}
      </Link>
    );
  }

  const isMail = action.target.startsWith('mailto:');
  return (
    <a
      href={action.target}
      className={actionClass}
      {...(isMail ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
    >
      <span className="min-w-0 break-words">{action.label}</span>
      {isMail ? icon : <ExternalLinkIcon className="h-4 w-4 shrink-0" aria-hidden="true" />}
      {!isMail && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
};

const AssistantMessage = ({ message, onSection, onNavigate }) => {
  const isUser = message.role === 'user';

  return (
    <li className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}>
      <p
        className={`max-w-[90%] break-words rounded-card px-3.5 py-2.5 text-[0.9375rem] leading-relaxed ${
          isUser ? 'bg-primary text-primary-ink' : 'bg-surface-2 text-text'
        }`}
      >
        <span className="sr-only">{isUser ? 'You: ' : 'Guide: '}</span>
        {message.text}
      </p>
      {message.actions.length > 0 && (
        <div className="flex max-w-full flex-wrap gap-2">
          {message.actions.map((action) => (
            <AssistantAction
              key={`${action.kind}-${action.target}-${action.label}`}
              action={action}
              onSection={onSection}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </li>
  );
};

export default AssistantMessage;
