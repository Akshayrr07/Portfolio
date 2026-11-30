import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useLocation } from 'react-router-dom';

const MAIN_CONTENT_ID = 'main-content';

const MainLayout = ({ children }) => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  const handleSkipToContent = (event) => {
    event.preventDefault();
    document.getElementById(MAIN_CONTENT_ID)?.focus();
  };

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <a
        href={`#${MAIN_CONTENT_ID}`}
        onClick={handleSkipToContent}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-accent focus:px-5 focus:py-3 focus:font-bold focus:text-neutral-950 focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 dark:focus:ring-offset-neutral-950"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 flex flex-col justify-between focus:outline-none">
        {children}
      </main>
      {!isHome && <Footer />}
    </div>
  );
};

export default MainLayout;
