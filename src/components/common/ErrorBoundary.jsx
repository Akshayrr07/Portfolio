import { Component } from 'react';
import Button from './Button';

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
        <p className="font-mono text-meta tracking-[0.2em] text-accent-text">Error</p>
        <h1
          id="error-boundary-title"
          className="mt-4 font-sans font-bold text-display tracking-tight text-text"
        >
          Something went wrong
        </h1>
        <p className="mt-5 max-w-md text-body text-muted">
          This page failed to load. Reloading usually fixes it.
        </p>
        <Button variant="primary" onClick={() => window.location.reload()} showIcon={false} className="mt-8">
          Reload page
        </Button>
      </section>
    );
  }
}

export default ErrorBoundary;
