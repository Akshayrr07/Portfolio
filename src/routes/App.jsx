import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '../hooks/useTheme.jsx';
import MainLayout from '../layouts/MainLayout';
import Home from '../pages/Home';
import NotFound from '../pages/NotFound';
import ErrorBoundary from '../components/common/ErrorBoundary';
import ScrollManager from '../components/layout/ScrollManager';
import PageLoader from '../components/common/PageLoader';

const ProjectDetail = lazy(() => import('../pages/ProjectDetail'));

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollManager />
        <ThemeProvider>
          <MainLayout>
            <ErrorBoundary>
              <Suspense fallback={<PageLoader label="Loading project" />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/projects/:id" element={<ProjectDetail />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </MainLayout>
        </ThemeProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;