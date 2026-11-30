import { lazy, Suspense, useEffect, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ErrorBoundary from '../components/common/ErrorBoundary';
import ScrollProgress from '../components/common/ScrollProgress';

// Loaded as its own chunk, after first paint, so it never weighs on the main bundle.
const Assistant = lazy(() => import('../components/assistant/Assistant'));

const MAIN_CONTENT_ID = 'main-content';

const MainLayout = ({ children }) => {
  const [showAssistant, setShowAssistant] = useState(false);

  useEffect(() => {
    const schedule = window.requestIdleCallback ?? ((callback) => window.setTimeout(callback, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = schedule(() => setShowAssistant(true), { timeout: 3000 });
    return () => cancel(handle);
  }, []);

  const handleSkipToContent = (event) => {
    event.preventDefault();
    document.getElementById(MAIN_CONTENT_ID)?.focus();
  };

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <a
        href={`#${MAIN_CONTENT_ID}`}
        onClick={handleSkipToContent}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-control focus:bg-primary focus:px-5 focus:py-3 focus:font-bold focus:text-primary-ink focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-bg"
      >
        Skip to main content
      </a>
      <ScrollProgress />
      <Navbar />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 flex flex-col justify-between focus:outline-none">
        {children}
      </main>
      <Footer />
      {showAssistant && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <Assistant />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
};

export default MainLayout;
