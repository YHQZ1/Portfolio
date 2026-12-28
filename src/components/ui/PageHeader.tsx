export default function PageHeader({
  label,
  title,
  faint,
  className = "",
}: {
  label: string;
  title: string;
  faint: string;
  className?: string;
}) {
  return (
    <header className={className}>
      <p className="mb-8 eyebrow">{label}</p>
      <h1 className="text-3xl leading-[1.15] font-extralight tracking-tighter text-balance text-fg sm:text-4xl lg:text-5xl">
        {title} <span className="text-faint">{faint}</span>
      </h1>
    </header>
  );
}
