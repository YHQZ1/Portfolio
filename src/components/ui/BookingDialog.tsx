import { useEffect, useRef, useState } from "react";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import { useTheme } from "../../context/useTheme";
import { BOOKING_EVENT, BOOKING_URL, CAL_LINK } from "../../lib/booking";

const PALETTE = {
  light: {
    "cal-brand": "#1d1a15",
    "cal-bg": "#f7f3ea",
    "cal-bg-muted": "#f7f3ea",
    "cal-bg-emphasis": "#eee8da",
    "cal-border": "#e5ddcc",
    "cal-border-booker": "transparent",
  },
  dark: {
    "cal-brand": "#f5f5f5",
    "cal-bg": "#0a0a0a",
    "cal-bg-muted": "#0a0a0a",
    "cal-bg-emphasis": "#151515",
    "cal-border": "#1f1f1f",
    "cal-border-booker": "transparent",
  },
};

type Status = "loading" | "ready" | "failed";

let embeds = 0;

function Panel({ onClose }: { onClose: () => void }) {
  const { darkMode } = useTheme();
  const slot = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    close.current?.focus();
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      opener?.focus();
    };
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    const theme = darkMode ? "dark" : "light";

    const load = async () => {
      const { getCalApi } = await import("@calcom/embed-react");
      const namespace = `booking-${++embeds}`;
      const cal = await getCalApi({ namespace });
      if (cancelled || !slot.current) return;

      document
        .querySelector('script[src="https://app.cal.com/embed/embed.js"]')
        ?.addEventListener("error", () => setStatus("failed"), { once: true });

      slot.current.replaceChildren();
      cal("on", { action: "linkReady", callback: () => setStatus("ready") });
      cal("on", { action: "linkFailed", callback: () => setStatus("failed") });
      cal("inline", {
        elementOrSelector: slot.current,
        calLink: CAL_LINK,
        config: { layout: "month_view", theme },
      });
      cal("ui", { theme, layout: "month_view", cssVarsPerTheme: PALETTE });
    };

    setStatus("loading");
    load().catch(() => setStatus("failed"));

    return () => {
      cancelled = true;
    };
  }, [darkMode]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-bg/80 backdrop-blur-md sm:items-center sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="booking-panel flex h-[92dvh] w-full max-w-5xl flex-col border border-line-strong bg-bg sm:h-[min(46rem,92dvh)]"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="mb-2 eyebrow">Book a call</p>
            <h2
              id="booking-title"
              className="text-2xl font-extralight tracking-tight text-fg sm:text-3xl"
            >
              Pick a time,{" "}
              <span className="block text-faint sm:inline">
                and let's talk.
              </span>
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-faint transition-colors hover:text-fg"
            >
              Cal.com <FiArrowUpRight />
            </a>
            <button
              ref={close}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:text-fg"
            >
              <FiX className="size-5" />
            </button>
          </div>
        </header>

        <div className="relative min-h-0 flex-1">
          {status !== "ready" && (
            <p
              role="status"
              className="absolute inset-0 flex items-center justify-center text-sm text-faint"
            >
              {status === "loading"
                ? "Loading the calendar…"
                : "The calendar didn't load. Try the Cal.com link above."}
            </p>
          )}
          <div
            ref={slot}
            className={`relative h-full overflow-y-auto transition-opacity duration-500 ${status === "ready" ? "opacity-100" : "opacity-0"}`}
          />
        </div>
      </div>
    </div>
  );
}

export default function BookingDialog() {
  const [open, setOpen] = useState(false);
  const [close] = useState(() => () => setOpen(false));

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(BOOKING_EVENT, show);
    return () => window.removeEventListener(BOOKING_EVENT, show);
  }, []);

  return open ? <Panel onClose={close} /> : null;
}
