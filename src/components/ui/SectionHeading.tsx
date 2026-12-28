import type { ReactNode } from "react";
import HoverHeading from "./HoverHeading";

interface SectionHeadingProps {
  id?: string;
  title: string;
  children?: ReactNode;
}

export default function SectionHeading({
  id,
  title,
  children,
}: SectionHeadingProps) {
  return (
    <div id={id} className="mb-10 scroll-mt-28 sm:mb-12">
      <HoverHeading title={title} className="mb-2 inline-block" />
      {children && (
        <p className="max-w-3xl text-sm leading-[1.7] text-muted">{children}</p>
      )}
    </div>
  );
}
