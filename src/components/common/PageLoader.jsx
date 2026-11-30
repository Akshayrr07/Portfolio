const PageLoader = ({ label = 'Loading' }) => (
  <div
    role="status"
    aria-live="polite"
    className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-20"
  >
    <span
      aria-hidden="true"
      className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-accent dark:border-neutral-700 dark:border-t-accent"
    />
    <span className="text-sm font-medium text-neutral-600 dark:text-neutral-300">{label}…</span>
  </div>
);

export default PageLoader;
