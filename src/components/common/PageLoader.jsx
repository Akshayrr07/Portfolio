const PageLoader = ({ label = 'Loading' }) => (
  <div
    role="status"
    aria-live="polite"
    className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-20"
  >
    <span
      aria-hidden="true"
      className="h-8 w-8 animate-spin rounded-full border-2 border-border-strong border-t-accent-text"
    />
    <span className="font-mono text-meta tracking-wide text-muted">{label}…</span>
  </div>
);

export default PageLoader;
