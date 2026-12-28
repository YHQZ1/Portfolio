import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface TextLinkProps {
  children: ReactNode;
  to?: string;
  href?: string;
  className?: string;
}

const base =
  "group/link tap-area relative inline-flex items-center gap-1.5 text-sm text-fg";

export default function TextLink({
  children,
  to,
  href,
  className = "",
}: TextLinkProps) {
  if (to) {
    return (
      <Link to={to} className={`${base} ${className}`}>
        <span className="link-line">{children}</span>
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} ${className}`}
    >
      <span className="link-line">{children}</span>
    </a>
  );
}
