import { useEffect, useState } from "react";
import { useContributions } from "../../hooks/useContributions";
import { GITHUB_USERNAME } from "../../data/site";

const ZONE = "Asia/Kolkata";
const WAKE = 6;
const WORK_START = 11;
const WORK_END = 17;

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
  const hour = Number(time.slice(0, 2));

  return {
    date,
    time: time.slice(0, 5),
    seconds: time.slice(6, 8),
    weekday,
    day,
    hour,
    weekend: weekday === "Saturday" || weekday === "Sunday",
  };
}

type Pune = ReturnType<typeof readPune>;

function describe({ hour, weekend }: Pune, pushed: boolean) {
  if (hour < WAKE) return pushed ? "One more commit." : "Asleep, hopefully.";
  if (weekend) return pushed ? "Shipping my own stuff." : "No deploys today.";
  if (hour < WORK_START) return "Not at my desk yet.";
  if (hour < WORK_END) return "At my desk at TraceLink.";
  return "Logged off, mostly.";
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
      <p className="mt-3 text-base text-fg">{status}</p>
    </section>
  );
}
