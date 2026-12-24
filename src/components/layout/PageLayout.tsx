import { Suspense, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import ErrorBoundary from "./ErrorBoundary";
import ScrollToTopButton from "./ScrollToTopButton";
import Navbar from "./nav/Navbar";
import PageReveal from "./PageReveal";

export default function PageLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  return (
    <>
      <Navbar />
      <ErrorBoundary resetKey={pathname}>
        <Suspense fallback={<div className="min-h-screen bg-bg" />}>
          <PageReveal key={pathname}>{children}</PageReveal>
        </Suspense>
      </ErrorBoundary>
      <ScrollToTopButton />
    </>
  );
}
