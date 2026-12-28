import { useSiteStats } from "../../hooks/useSiteStats";

const formatSince = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

export default function SiteStats() {
  const stats = useSiteStats();
  if (!stats) return null;

  const detail = [
    stats.countries > 1 ? `${stats.countries} countries` : null,
    stats.since ? `since ${formatSince(stats.since)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <p className="mt-4 text-xs text-faint tabular-nums">
      {stats.visitors.toLocaleString("en-US")} visitors
      {detail && ` · ${detail}`}
    </p>
  );
}
