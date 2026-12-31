import type { MouseEvent, ReactNode } from "react";
import { Link } from "react-router-dom";

interface BaseProps {
  label: string;
  hint?: string;
  hideHintOnMobile?: boolean;
  icon?: ReactNode;
  lead?: ReactNode;
}

type LinkRowProps = BaseProps &
  (
    | { to: string; href?: never; onClick?: never }
    | { href: string; to?: never; onClick?: (event: MouseEvent) => void }
    | { onClick: () => void; to?: never; href?: never }
  );

const rowClass =
  "group flex w-full cursor-pointer items-center justify-between gap-4 border-b border-line py-5 text-left text-2xl font-extralight tracking-tight text-fg";

export default function LinkRow({
  label,
  hint,
  hideHintOnMobile = false,
  icon,
  lead,
  to,
  href,
  onClick,
}: LinkRowProps) {
  const content = (
    <>
      <span className="flex items-center gap-4 transition-transform duration-300 group-hover:translate-x-1">
        {lead}
        <span className="link-line">{label}</span>
      </span>
      {hint && (
        <span
          className={`ml-auto truncate text-sm font-normal tracking-normal text-faint ${
            hideHintOnMobile ? "hidden sm:block" : ""
          }`}
        >
          {hint}
        </span>
      )}
      {icon}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={rowClass}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        target="_blank"
        rel="noopener noreferrer"
        className={rowClass}
      >
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={rowClass}>
      {content}
    </button>
  );
}
