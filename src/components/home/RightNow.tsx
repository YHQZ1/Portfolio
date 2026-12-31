import { useEffect, useState } from "react";
import { useContributions } from "../../hooks/useContributions";
import { GITHUB_USERNAME } from "../../data/site";

const ZONE = "Asia/Kolkata";
const at = (hour: number, minute = 0) => hour * 60 + minute;

const WAKE = at(7);
const WORK_START = at(11);
const WORK_END = at(19, 30);
const OWN_TIME = at(21, 30);

const WORKDAY: Record<string, string> = {
  Monday: "Orchestrating.",
  Tuesday: "Architecting.",
  Wednesday: "Synthesizing.",
  Thursday: "Untangling.",
  Friday: "Calibrating.",
};

const formatter = (locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { timeZone: ZONE, ...options });

const DATE = formatter("en-CA", {});
const TIME = formatter("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});
const WEEKDAY = formatter("en-US", { weekday: "long" });
const DAY = formatter("en-GB", { day: "numeric", month: "short" });

function readPune() {
  const now = new Date();
  const date = DATE.format(now);
  const time = TIME.format(now);
  const weekday = WEEKDAY.format(now);
  const day = DAY.format(now);
  const minutes = at(Number(time.slice(0, 2)), Number(time.slice(3, 5)));

  return {
    date,
    time: time.slice(0, 5),
    seconds: time.slice(6, 8),
    weekday,
    day,
    minutes,
  };
}

type Pune = ReturnType<typeof readPune>;

function describe({ minutes, weekday }: Pune, pushed: boolean) {
  if (minutes < WAKE) return pushed ? "Overclocking." : "Hibernating.";
  if (weekday === "Saturday") return pushed ? "Building." : "Idling.";
  if (weekday === "Sunday") return pushed ? "Shipping." : "Idling.";
  if (minutes < WORK_START) return "Percolating.";
  if (minutes < WORK_END) return WORKDAY[weekday];
  if (minutes < OWN_TIME) return "Unwinding.";
  return "Prototyping.";
}

export default function RightNow() {
  const [pune, setPune] = useState(readPune);
  const { days } = useContributions(GITHUB_USERNAME);
  const pushed = !!days?.find((day) => day.date === pune.date)?.count;
  const status = describe(pune, pushed);

  useEffect(() => {
    const timer = window.setInterval(() => setPune(readPune()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section aria-label="What I'm doing right now">
      <p className="text-sm text-faint">
        <time
          dateTime={`${pune.time}:${pune.seconds}+05:30`}
          className="lining-nums tabular-nums"
        >
          {pune.time}:{pune.seconds}
        </time>{" "}
        IST · {pune.weekday}, {pune.day}
      </p>
      <p className="mt-3 text-base text-fg">
        <span className="sr-only">{status}</span>
        <span key={status} aria-hidden="true" className="split-flap">
          {Array.from(status, (letter, index) => (
            <span
              key={index}
              className="inline-block"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              {letter}
            </span>
          ))}
        </span>
      </p>
    </section>
  );
}
