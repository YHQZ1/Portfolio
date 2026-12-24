import { useState, type MouseEvent, type ReactNode } from "react";

export const BOOKING_URL = "https://cal.com/uttkarsh-ruparel/connect";

export default function BookingLink({
  children,
  className,
  role,
}: {
  children: ReactNode;
  className?: string;
  role?: "menuitem";
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "fallback">("idle");

  async function openBooking(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      status === "fallback"
    )
      return;

    event.preventDefault();
    if (status === "loading") return;
    setStatus("loading");

    try {
      // Keep the SDK out of the initial bundle and load it on demand.
      const { getCalApi } = await import("@calcom/embed-react");
      const cal = await getCalApi();
      const script = document.querySelector<HTMLScriptElement>(
        'script[src="https://app.cal.com/embed/embed.js"]'
      );
      script?.addEventListener("error", () => setStatus("fallback"), {
        once: true,
      });
      cal("modal", { calLink: "uttkarsh-ruparel/connect" });
      setStatus("idle");
    } catch {
      setStatus("fallback");
    }
  }

  return (
    <a
      href={BOOKING_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      role={role}
      aria-busy={status === "loading" || undefined}
      onClick={openBooking}
    >
      {children}
      {status === "loading" && (
        <span className="sr-only"> Loading calendar</span>
      )}
      {status === "fallback" && (
        <span className="text-xs">Open in new tab</span>
      )}
    </a>
  );
}
