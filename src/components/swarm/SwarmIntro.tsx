import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { playSound } from "../../lib/sounds";
import { setSwarmActive } from "./swarmActivity";
import "./swarm.css";

/*
 * The page build is Swarm Rebuild by Dhvanil Patel (a tribute to Swarm by
 * Joel Califa), vendored at src/vendor/swarm-rebuild.js and used with
 * permission. This component is the site's side of it: the BUILD screen, the
 * hand-off into the engine, and rebuilding pages as you navigate.
 *
 * gate     the BUILD button, shown on every fresh load of any page
 * cover    a plain blank screen while a newly navigated page finishes rendering
 * handoff  a solid blank screen held until the engine's own blank background
 *          is fully up (so the page never shows through)
 * off      the engine has taken over, or the page needs no build
 */
type Phase = "gate" | "cover" | "handoff" | "off";

/** After navigating inside the app, build the new page automatically. */
const BUILD_ON_NAVIGATION = true;

/*
 * Pages already built in this visit. Each page gets its build once; coming
 * back to it shows the page instantly. Kept in memory only, so a reload
 * starts over with the BUILD screen.
 */
const builtThisSession = new Set<string>();

const SETTLE_FRAMES = 4;
const SETTLE_MIN_MS = 120;
const SETTLE_MAX_MS = 1800;

// The engine's source, loaded as its own chunk the first time it is needed.
const loadEngine = () =>
  import("../../vendor/swarm-rebuild.js?raw").then((m) => m.default);

interface EngineApi {
  start: () => void;
  stop: (reveal: boolean) => void;
  app: unknown;
}

const engineApi = () =>
  (window as unknown as { __swarmRebuild?: EngineApi }).__swarmRebuild;

/** Resolves once the engine's blank background is fully opaque. */
function engineBackdropReady(timeoutMs = 2500): Promise<void> {
  const startedAt = performance.now();
  return new Promise((resolve) => {
    const check = () => {
      const bg = document
        .querySelector("swarm-rebuild")
        ?.shadowRoot?.querySelector(".bg");
      const opacity = bg ? Number.parseFloat(getComputedStyle(bg).opacity) : 0;
      if (opacity >= 0.99 || performance.now() - startedAt > timeoutMs) {
        resolve();
        return;
      }
      requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
}

/*
 * The engine draws in a <swarm-rebuild> element on <html>. It counts as on
 * screen from just before it starts (so its snapshot of the navbar already
 * shows controls that sit the build out) until that element is removed.
 */
let watchingHost = false;
function trackEngineOnScreen() {
  if (watchingHost) return;
  watchingHost = true;
  new MutationObserver(() => {
    if (!document.querySelector("swarm-rebuild")) setSwarmActive(false);
  }).observe(document.documentElement, { childList: true });
}

async function runEngine() {
  trackEngineOnScreen();
  const existing = engineApi();
  if (existing) {
    if (existing.app) existing.stop(true);
    setSwarmActive(true);
    existing.start();
    return;
  }
  // The script starts itself as soon as it runs.
  const script = document.createElement("script");
  script.textContent = await loadEngine();
  setSwarmActive(true);
  document.head.appendChild(script);
}

const BUILD_LABEL = "Build";

/*
 * The BUILD button gets the swarm intro's treatment: a selection frame draws
 * around it (handles + W × H badge) and the label types itself in behind a
 * caret.
 *
 * It stays silent on purpose: it's the first thing anyone sees, and browsers
 * only allow sound after a real click (scripted clicks don't count). Whether a
 * page may play sound before that varies by browser and site, so sound starts
 * reliably with the press on BUILD instead.
 */
function BuildButton({
  onClick,
}: {
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const [shown, setShown] = useState(0);
  const [size, setSize] = useState("");
  const frameRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let typed = 0;
    let typing = 0;
    const start = window.setTimeout(() => {
      typing = window.setInterval(() => {
        typed += 1;
        setShown(typed);
        if (typed >= BUILD_LABEL.length) window.clearInterval(typing);
      }, 90);
    }, 420);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(typing);
    };
  }, []);

  // The button keeps its full width while typing, so the frame never moves
  // and its size can be read once.
  useLayoutEffect(() => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (rect?.width) {
      setSize(`${Math.round(rect.width)} × ${Math.round(rect.height)}`);
    }
  }, []);

  return (
    <span className="sw-build-wrap">
      <button
        type="button"
        onClick={onClick}
        className="sw-build"
        aria-label={BUILD_LABEL}
      >
        <span className="sw-build-ghost" aria-hidden="true">
          {BUILD_LABEL}
          <span className="sw-build-caret">|</span>
        </span>
        <span className="sw-build-typed" aria-hidden="true">
          {BUILD_LABEL.slice(0, shown)}
          {/* the same pulsing caret as the hero's "Hey there! |" */}
          <span className="sw-build-caret animate-pulse">|</span>
        </span>
      </button>
      <span ref={frameRef} className="sw-build-frame" aria-hidden="true">
        <i className="tl" />
        <i className="tr" />
        <i className="bl" />
        <i className="br" />
        <b>{size}</b>
      </span>
    </span>
  );
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export default function SwarmIntro() {
  const { pathname } = useLocation();
  const [reduced] = useState(prefersReducedMotion);
  const [phase, setPhase] = useState<Phase>(() =>
    prefersReducedMotion() ? "off" : "gate"
  );
  const runRef = useRef(0);
  const previousPath = useRef(pathname);

  // `quick` drops the swarm in a quarter second instead of its slower farewell,
  // for when the next page shows straight away.
  const stopCurrent = useCallback((quick = false) => {
    runRef.current += 1; // detach the old run before it finishes
    const engine = engineApi();
    if (engine?.app) engine.stop(!quick);
  }, []);

  const begin = useCallback(() => {
    builtThisSession.add(window.location.pathname);
    stopCurrent();
    const run = ++runRef.current;
    // Keep a solid cover up until the engine's own blank background has
    // fully faded in on top of it; crossfading the two let the page show.
    setPhase("handoff");
    void runEngine()
      .then(() => engineBackdropReady())
      .finally(() => {
        if (runRef.current === run) setPhase("off");
      });
  }, [stopCurrent]);

  // A different page was opened from inside the app. A page already built this
  // session shows straight away; a new one is hidden behind a blank cover
  // before it paints, so unbuilt content never flashes, and then built.
  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (reduced || !BUILD_ON_NAVIGATION) return;

    const seen = builtThisSession.has(pathname);
    stopCurrent(seen);
    setPhase(seen ? "off" : "cover");
  }, [pathname, reduced, stopCurrent]);

  // Wait for the new page to finish rendering (lazy chunk loaded, scroll
  // settled), then start building it.
  useEffect(() => {
    if (phase !== "cover") return;

    let frame = 0;
    let stopped = false;
    let lastCount = -1;
    let lastScroll = -1;
    let stable = 0;
    const startedAt = performance.now();

    const check = () => {
      if (stopped) return;

      const root = document.getElementById("root");
      const count = root ? root.getElementsByTagName("*").length : 0;
      const loading = !!root?.querySelector("div.min-h-screen.bg-bg:empty");
      const scroll = window.scrollY;

      stable =
        count === lastCount && scroll === lastScroll && !loading
          ? stable + 1
          : 0;
      lastCount = count;
      lastScroll = scroll;

      const waited = performance.now() - startedAt;
      if (
        (stable >= SETTLE_FRAMES && waited >= SETTLE_MIN_MS) ||
        waited >= SETTLE_MAX_MS
      ) {
        begin();
        return;
      }
      frame = requestAnimationFrame(check);
    };

    frame = requestAnimationFrame(check);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
    };
  }, [phase, begin]);

  // Freeze scrolling while the BUILD gate is up.
  useEffect(() => {
    if (phase !== "gate") return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previous;
    };
  }, [phase]);

  useEffect(() => stopCurrent, [stopCurrent]);

  // Starts the build from the BUILD screen, by click or by Enter. The click or
  // keypress is the first moment the browser allows sound, and the engine's
  // sound is always on, so the BUILD press is too.
  const startFromGate = useCallback(() => {
    playSound("press");
    begin();
  }, [begin]);

  // Enter starts it too, as the hint on the BUILD screen says.
  useEffect(() => {
    if (phase !== "gate") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Enter" || event.repeat) return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
        return;
      }
      event.preventDefault();
      startFromGate();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, startFromGate]);

  if (reduced || phase === "off") return null;

  return createPortal(
    <div className="sw-gate">
      {phase === "gate" && (
        <div className="sw-gate-card">
          <p className="mb-12 eyebrow">Uttkarsh Ruparel</p>
          <BuildButton onClick={startFromGate} />
          <p className="sw-gate-hint">
            Click or press <kbd>Enter</kbd> to build
          </p>
        </div>
      )}
    </div>,
    document.body
  );
}
