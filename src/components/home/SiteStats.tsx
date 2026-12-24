import { useSiteStats } from "../../hooks/useSiteStats";
import styles from "./SiteStats.module.css";

const formatSince = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

// Renders nothing until the counter responds, including when it is unavailable.
export default function SiteStats({
  variant = "default",
  label,
}: {
  variant?: "default" | "annotation";
  label?: string;
}) {
  const stats = useSiteStats();
  if (!stats) return null;

  const detail = [
    stats.countries > 1 ? `${stats.countries} countries` : null,
    stats.since ? `since ${formatSince(stats.since)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className={variant === "annotation" ? styles.annotation : undefined}>
      <dt className={variant === "annotation" ? styles.label : "mb-2 eyebrow"}>
        {label ?? (variant === "annotation" ? "04 / Visitors" : "Visitors")}
      </dt>
      <dd className="text-sm leading-[1.6] text-fg tabular-nums">
        <span className={variant === "annotation" ? styles.count : undefined}>
          {stats.visitors.toLocaleString("en-US")}
        </span>
        {detail && (
          <span
            className={
              variant === "annotation" ? styles.detail : "mt-1 block text-muted"
            }
          >
            {detail}
          </span>
        )}
      </dd>
    </div>
  );
}
