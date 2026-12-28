import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Stack from "./pages/Stack";
import ProjectDetail from "./pages/ProjectDetail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

import PageLayout from "./components/layout/PageLayout";
import ScrollToTop from "./components/layout/ScrollToTop";
import { SoundProvider } from "./context/SoundContext";
import { ThemeProvider } from "./context/ThemeContext";

export default function App() {
  return (
    <SoundProvider>
      <ThemeProvider>
        <Router>
          <ScrollToTop />
          <Routes>
            <Route
              path="/"
              element={
                <PageLayout>
                  <Home />
                </PageLayout>
              }
            />
            <Route
              path="/projects"
              element={
                <PageLayout>
                  <Projects />
                </PageLayout>
              }
            />
            <Route
              path="/stack"
              element={
                <PageLayout>
                  <Stack />
                </PageLayout>
              }
            />
            <Route
              path="/projects/:slug"
              element={
                <PageLayout>
                  <ProjectDetail />
                </PageLayout>
              }
            />
            <Route
              path="/about"
              element={
                <PageLayout>
                  <About />
                </PageLayout>
              }
            />
            <Route
              path="/contact"
              element={
                <PageLayout>
                  <Contact />
                </PageLayout>
              }
            />

            <Route
              path="*"
              element={
                <PageLayout>
                  <NotFound />
                </PageLayout>
              }
            />
          </Routes>
        </Router>
      </ThemeProvider>
    </SoundProvider>
  );
}
