import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "motion/react";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { PageTransition } from "./components/PageTransition";
import { ScrollProgress } from "./components/ScrollProgress";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Home } from "./pages/Home";
import { watchSystemTheme } from "./lib/theme";

// Route-level code splitting: each page ships as its own chunk.
const loaders = {
  technology: () => import("./pages/TechnologyHub").then((m) => ({ default: m.TechnologyHub })),
  technologyDetail: () => import("./pages/TechnologyDetail").then((m) => ({ default: m.TechnologyDetail })),
  solutions: () => import("./pages/SolutionsHub").then((m) => ({ default: m.SolutionsHub })),
  solutionDetail: () => import("./pages/SolutionDetail").then((m) => ({ default: m.SolutionDetail })),
  research: () => import("./pages/Research").then((m) => ({ default: m.Research })),
  researchStory: () => import("./pages/ResearchStory").then((m) => ({ default: m.ResearchStory })),
  company: () => import("./pages/Company").then((m) => ({ default: m.Company })),
  newsroom: () => import("./pages/Newsroom").then((m) => ({ default: m.Newsroom })),
  joinUs: () => import("./pages/JoinUs").then((m) => ({ default: m.JoinUs })),
  contact: () => import("./pages/Contact").then((m) => ({ default: m.Contact })),
  notFound: () => import("./pages/NotFound").then((m) => ({ default: m.NotFound })),
};
const TechnologyHub = lazy(loaders.technology);
const TechnologyDetail = lazy(loaders.technologyDetail);
const SolutionsHub = lazy(loaders.solutions);
const SolutionDetail = lazy(loaders.solutionDetail);
const Research = lazy(loaders.research);
const ResearchStory = lazy(loaders.researchStory);
const Company = lazy(loaders.company);
const Newsroom = lazy(loaders.newsroom);
const JoinUs = lazy(loaders.joinUs);
const Contact = lazy(loaders.contact);
const NotFound = lazy(loaders.notFound);

const page = (el: ReactNode) => (
  <PageTransition>
    <Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}>{el}</Suspense>
  </PageTransition>
);

export default function App() {
  const location = useLocation();

  useEffect(() => watchSystemTheme(), []);

  // Warm the other route chunks once the browser is idle so navigation feels instant.
  useEffect(() => {
    const warm = () => Object.values(loaders).forEach((load) => void load());
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(warm);
    else window.setTimeout(warm, 2500);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <Header />
      <ErrorBoundary resetKey={location.pathname}>
        <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: "instant" })}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={page(<Home />)} />
            <Route path="/technology" element={page(<TechnologyHub />)} />
            <Route path="/technology/:id" element={page(<TechnologyDetail />)} />
            <Route path="/solutions" element={page(<SolutionsHub />)} />
            <Route path="/solutions/:id" element={page(<SolutionDetail />)} />
            <Route path="/research" element={page(<Research />)} />
            <Route path="/research/:slug" element={page(<ResearchStory />)} />
            <Route path="/company" element={page(<Company />)} />
            <Route path="/newsroom" element={page(<Newsroom />)} />
            <Route path="/join-us" element={page(<JoinUs />)} />
            <Route path="/contact" element={page(<Contact />)} />
            <Route path="*" element={page(<NotFound />)} />
          </Routes>
        </AnimatePresence>
      </ErrorBoundary>
      <Footer />
    </MotionConfig>
  );
}
