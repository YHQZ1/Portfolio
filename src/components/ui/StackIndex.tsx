import type { StackGroupData } from "../../data/types";
import ThemedImage from "./ThemedImage";

export default function StackIndex({ label, items }: StackGroupData) {
  return (
    <div className="grid gap-3 border-y border-line py-6 md:grid-cols-12 md:gap-10">
      <div className="md:col-span-3">
        <h4 className="flex items-baseline gap-3 eyebrow md:pt-3">
          {label}
          <span className="tabular-nums opacity-70 md:hidden">
            {items.length}
          </span>
        </h4>
        <p className="mt-3 hidden text-5xl leading-none font-extralight tracking-tight text-faint tabular-nums md:block">
          {String(items.length).padStart(2, "0")}
        </p>
      </div>

      <ul className="flex flex-wrap gap-x-6 sm:grid sm:content-start sm:grid-cols-3 sm:gap-x-0 md:col-span-9 xl:grid-cols-5">
        {items.map((item) => (
          <li
            key={item.name}
            className="flex items-center gap-3 py-2.5 text-sm text-muted transition-colors duration-200 hover:text-fg"
          >
            <ThemedImage
              light={item.logo}
              dark={item.darkLogo}
              alt=""
              className="size-5"
            />
            <span className="truncate">{item.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
