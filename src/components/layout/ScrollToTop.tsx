import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const positions = new Map<string, number>();

export default function ScrollToTop() {
  const { pathname, key } = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(pathname);

  const currentKey = useRef(key);
  currentKey.current = key;

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";

    const record = () => positions.set(currentKey.current, window.scrollY);

    window.addEventListener("scroll", record, { passive: true });
    return () => {
      window.removeEventListener("scroll", record);
      window.history.scrollRestoration = previous;
    };
  }, []);

  useEffect(() => {
    const changedPage = previousPath.current !== pathname;
    previousPath.current = pathname;

    if (navigationType === "POP") {
      window.scrollTo({ top: positions.get(key) ?? 0, behavior: "instant" });
      return;
    }

    if (changedPage) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname, key, navigationType]);

  return null;
}
