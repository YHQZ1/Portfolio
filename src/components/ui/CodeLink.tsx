import { FaGithub } from "react-icons/fa";

interface CodeLinkProps {
  href: string;
  label?: string;
  className?: string;
}

export default function CodeLink({
  href,
  label = "Source code on GitHub",
  className = "",
}: CodeLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`group/code tap-area inline-flex items-center gap-2 text-sm text-fg ${className}`}
    >
      <FaGithub className="-translate-y-px text-base" />
      <span className="link-line">Code</span>
    </a>
  );
}
