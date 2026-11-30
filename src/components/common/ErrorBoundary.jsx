import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    // Inline boundaries (e.g. the 3D mark) pass a quiet fallback instead of the full-page error.
    if (this.props.fallback !== undefined) {
      return this.props.fallback;
    }

    return (
      <section
        role="alert"
        aria-labelledby="error-boundary-title"
        className="container mx-auto flex min-h-screen flex-col items-center justify-center px-4 py-32 text-center"
      >
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-accent-text">Error</p>
        <h1
          id="error-boundary-title"
          className="mt-4 text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white sm:text-6xl"
        >
          Something went wrong
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
          This page failed to load. Reloading usually fixes it.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-8 inline-flex min-h-11 min-w-[140px] cursor-pointer items-center justify-center rounded-xl border border-accent bg-accent px-6 py-3 font-bold text-neutral-950 shadow-lg shadow-accent/25 transition-all duration-300 hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:focus-visible:ring-offset-neutral-950"
        >
          Reload page
        </button>
      </section>
    );
  }
}

export default ErrorBoundary;
