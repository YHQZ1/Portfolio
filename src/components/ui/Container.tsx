import type { ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export default function Container({
  children,
  className = "",
}: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full max-w-[100rem] px-4 pt-24 pb-20 sm:px-6 sm:pt-28 md:pt-32 lg:px-8 ${className}`}
    >
      {children}
    </div>
  );
}
