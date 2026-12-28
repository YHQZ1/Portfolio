export default function HoverHeading({
  id,
  title,
  className = "",
}: {
  id?: string;
  title: string;
  className?: string;
}) {
  return (
    <h2
      id={id}
      className={`group relative pb-1 text-2xl leading-[1.2] font-extralight tracking-tight text-fg sm:text-3xl ${className}`}
    >
      {title}
      <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-current transition-all duration-300 group-hover:w-full" />
    </h2>
  );
}
