import { useSiteStats } from "../../hooks/useSiteStats";

export default function SiteStats() {
  const stats = useSiteStats();

  return (
    <>
      <p className="text-sm text-faint">Visitors</p>
      <p className="mt-3 text-base text-fg">
        {stats ? (
          <>
            <span className="tabular-nums">
              {stats.visitors.toLocaleString("en-US")}
            </span>{" "}
            <span>people have stopped by</span>
          </>
        ) : (
          "Thanks for stopping by."
        )}
      </p>
    </>
  );
}
