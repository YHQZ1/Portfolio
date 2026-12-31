import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronDown } from "react-icons/fi";
import { SiGmail } from "react-icons/si";
import { useSound } from "../../../context/useSound";
import { BOOKING_URL, openBooking } from "../../../lib/booking";
import { socialLinks } from "../../../data/links";
import resumePDF from "/Resume.pdf";
import { PAGES, discord, useNavState } from "./useNavState";

const CalMark = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 text-muted">
    <mask id="cal-mark">
      <rect width="16" height="16" rx="2.5" fill="white" />
      <text
        x="8"
        y="11"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="-0.3"
        fill="black"
      >
        Cal
      </text>
    </mask>
    <rect width="16" height="16" fill="currentColor" mask="url(#cal-mark)" />
  </svg>
);

export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <img
      src="/logo.webp"
      alt="Portfolio Logo"
      className={`${className} shrink-0 cursor-default select-none`}
      draggable={false}
    />
  );
}

function NavUnderline({ active = false }: { active?: boolean }) {
  return (
    <span
      className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-current transition-transform duration-300 ${
        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
      }`}
    />
  );
}

export function NavLinks({ gap = "gap-8" }: { gap?: string }) {
  const { isActive } = useNavState();

  return (
    <ul className={`flex items-center text-[15px] text-fg ${gap}`}>
      {PAGES.map(({ to, label }) => (
        <li key={to}>
          <Link
            to={to}
            aria-current={isActive(to) ? "page" : undefined}
            className={`group relative block py-1 transition-opacity ${
              isActive(to) ? "opacity-100" : "opacity-60 hover:opacity-100"
            }`}
          >
            {label}
            <NavUnderline active={isActive(to)} />
          </Link>
        </li>
      ))}
      <li>
        <a
          href={resumePDF}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative block py-1 opacity-60 transition-opacity hover:opacity-100"
        >
          Resume
          <NavUnderline />
        </a>
      </li>
    </ul>
  );
}

function useHasChanged(value: boolean) {
  const [initial] = useState(value);
  const [changed, setChanged] = useState(false);
  if (!changed && value !== initial) setChanged(true);
  return changed;
}

export function ThemeButton() {
  const { darkMode, toggleTheme } = useNavState();
  const switched = useHasChanged(darkMode);

  return (
    <button
      type="button"
      onClick={(event) => toggleTheme(event.currentTarget)}
      aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}
      className="flex size-9 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:text-fg"
    >
      <svg
        key={darkMode ? "dark" : "light"}
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={switched ? "half-turn size-4" : "size-4"}
      >
        <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" />
        <path d="M8 1a7 7 0 0 1 0 14Z" fill="currentColor" />
      </svg>
    </button>
  );
}

const BARS = [
  { height: 8, delay: "0ms" },
  { height: 14, delay: "150ms" },
  { height: 10, delay: "300ms" },
  { height: 6, delay: "450ms" },
];

export function SoundButton() {
  const { enabled, toggle } = useSound();
  const switched = useHasChanged(enabled);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Turn sound off" : "Turn sound on"}
      className="flex size-9 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:text-fg"
    >
      <span aria-hidden="true" className="flex h-4 items-center gap-[2px]">
        {BARS.map(({ height, delay }) => (
          <span
            key={delay}
            style={{ height: enabled ? height : 2, animationDelay: delay }}
            className={`w-[2px] rounded-full bg-current transition-[height] duration-300 ${enabled && switched ? "sound-bar" : ""}`}
          />
        ))}
      </span>
    </button>
  );
}

export function ConnectMenu() {
  const { copied, copyDiscord, copyEmail } = useNavState();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const DiscordIcon = discord?.icon;

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const row =
    "flex w-full cursor-pointer items-center justify-between gap-6 px-4 py-2.5 text-left text-sm text-fg transition-colors hover:bg-raised";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex cursor-pointer items-center gap-1.5 py-1 text-[15px] text-fg underline-offset-4 opacity-60 outline-none transition-opacity hover:opacity-100 focus-visible:underline aria-expanded:opacity-100"
      >
        Connect
        <FiChevronDown
          className={`text-sm transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 mt-5 w-56 overflow-hidden rounded-lg border border-line-strong bg-bg py-1.5 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={copyEmail}
            className={row}
          >
            <span className="flex items-center gap-3">
              <SiGmail className="size-4 text-muted" />
              Email
            </span>
            <span className="text-xs text-faint">
              {copied === "email" ? "Copied!" : "Copy address"}
            </span>
          </button>
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            role="menuitem"
            className={row}
            onClick={(event) => {
              setOpen(false);
              openBooking(event);
            }}
          >
            <span className="flex items-center gap-3">
              <CalMark />
              Book a call
            </span>
          </a>
          {socialLinks.map(({ name, url, icon: Icon }) => (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              className={row}
            >
              <span className="flex items-center gap-3">
                <Icon className="size-4 text-muted" />
                {name}
              </span>
            </a>
          ))}
          {discord && DiscordIcon && (
            <button
              type="button"
              role="menuitem"
              onClick={copyDiscord}
              className={row}
            >
              <span className="flex items-center gap-3">
                <DiscordIcon className="size-4 text-muted" />
                Discord
              </span>
              <span className="text-xs text-faint">
                {copied === "discord" ? "Copied!" : "Copy handle"}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
