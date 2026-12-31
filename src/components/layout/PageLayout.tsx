import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import ErrorBoundary from "./ErrorBoundary";
import BookingDialog from "../ui/BookingDialog";
import ScrollToTopButton from "./ScrollToTopButton";
import Navbar from "./nav/Navbar";

export default function PageLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  return (
    <>
      <Navbar />
      <ErrorBoundary resetKey={pathname}>
        <div key={pathname} className="page-enter">
          {children}
        </div>
      </ErrorBoundary>
      <ScrollToTopButton />
      <BookingDialog />
    </>
  );
}
