import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { Header } from "./components/header/Header";
import { Footer } from "./components/Footer";
import { PageTransition } from "./components/PageTransition";
import { ScrollProgress } from "./components/ScrollProgress";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Home } from "./pages/Home";
import { Spotlight } from "./components/Spotlight";

// Route-level code splitting: each page ships as its own chunk.
const loaders = {
  technology: () => import("./pages/TechnologyHome").then((m) => ({ default: m.TechnologyHome })),
  arismono: () => import("./pages/Arismono").then((m) => ({ default: m.Arismono })),
  technologyDetail: () => import("./pages/TechnologyDetail").then((m) => ({ default: m.TechnologyDetail })),
  about: () => import("./pages/About").then((m) => ({ default: m.About })),
  joinUs: () => import("./pages/JoinUs").then((m) => ({ default: m.JoinUs })),
  contact: () => import("./pages/Contact").then((m) => ({ default: m.Contact })),
  notFound: () => import("./pages/NotFound").then((m) => ({ default: m.NotFound })),
};
const TechnologyHome = lazy(loaders.technology);
const Arismono = lazy(loaders.arismono);
const TechnologyDetail = lazy(loaders.technologyDetail);
const About = lazy(loaders.about);
const JoinUs = lazy(loaders.joinUs);
const Contact = lazy(loaders.contact);
const NotFound = lazy(loaders.notFound);

// Addresses from earlier versions of the site. Mirrored in vercel.json.
const moved = [
  ["/company", "/about"],
  ["/research/*", "/technology"],
  ["/solutions/*", "/technology"],
  ["/newsroom", "/"],
] as const;

const page = (el: ReactNode) => (
  <PageTransition>
    <Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}>{el}</Suspense>
  </PageTransition>
);

export default function App() {
  const location = useLocation();

  // Warm the other route chunks once the browser is idle so navigation feels instant.
  useEffect(() => {
    // A warm-up can be cancelled when the visitor leaves first (Safari reports that as a failed
    // import); that is harmless, because opening the page loads the chunk again.
    const warm = () => Object.values(loaders).forEach((load) => load().catch(() => undefined));
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(warm);
    else window.setTimeout(warm, 2500);
  }, []);

  return (
    // domAnimation covers everything the site uses (animation, exit, in-view) without the layout
    // and drag engines; `strict` throws if a full `motion` component slips back in.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <ScrollProgress />
        <Spotlight />
        <Header />
        <ErrorBoundary resetKey={location.pathname}>
          <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: "instant" })}>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={page(<Home />)} />
              <Route path="/technology" element={page(<TechnologyHome />)} />
              <Route path="/technology/arismono" element={page(<Arismono />)} />
              <Route path="/technology/:id" element={page(<TechnologyDetail />)} />
              <Route path="/about" element={page(<About />)} />
              <Route path="/join-us" element={page(<JoinUs />)} />
              <Route path="/contact" element={page(<Contact />)} />
              {moved.map(([from, to]) => (
                <Route key={from} path={from} element={<Navigate to={to} replace />} />
              ))}
              <Route path="*" element={page(<NotFound />)} />
            </Routes>
          </AnimatePresence>
        </ErrorBoundary>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  );
}
