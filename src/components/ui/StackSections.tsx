import { useMemo, type CSSProperties } from "react";
import type { StackGroupData, StackItem } from "../../data/types";
import CategoryNav from "./CategoryNav";
import ThemedImage from "./ThemedImage";
import { useSound } from "../../context/useSound";

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

function formatSince(since: string) {
  const [year, month] = since.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

const EASE =
  "ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:delay-0";

function Item({ name, logo, darkLogo, level, since, tags }: StackItem) {
  const swaps = Boolean(level && since);
  const { play } = useSound();

  return (
    <li
      tabIndex={swaps ? 0 : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") play("hover");
      }}
      onMouseLeave={(event) => event.currentTarget.blur()}
      className={`group min-w-0 text-center text-xs sm:text-left leading-[1.7] text-faint outline-none transition-opacity delay-100 duration-500 ${EASE}`}
    >
      <div
        className={`mx-auto flex size-9 origin-bottom sm:mx-0 sm:origin-bottom-left transition-transform duration-700 group-hover:scale-[1.3] group-focus:scale-[1.3] ${EASE}`}
      >
        <ThemedImage light={logo} dark={darkLogo} alt="" className="size-9" />
      </div>
      <h3
        className={`mx-auto mt-4 mb-1 w-fit bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-bottom bg-no-repeat pb-0.5 sm:mx-0 sm:bg-left-bottom text-sm leading-snug wrap-anywhere sm:text-[15px] text-fg transition-[background-size] duration-500 group-hover:bg-[length:100%_1px] group-focus:bg-[length:100%_1px] ${EASE}`}
      >
        {name}
      </h3>
      {swaps ? (
        <div className="relative">
          <div
            className={`transition-opacity delay-200 duration-500 group-hover:opacity-0 group-hover:delay-0 group-hover:duration-200 group-focus:opacity-0 group-focus:delay-0 group-focus:duration-200 ${EASE}`}
          >
            <p>{level}</p>
            <p>Since {formatSince(since!)}</p>
          </div>
          <ul className="pointer-events-none absolute inset-x-0 top-0 text-[11px] leading-[1.35] wrap-anywhere text-fg sm:text-xs">
            {tags?.map((tag, index) => (
              <li
                key={tag}
                style={{ "--delay": `${150 + index * 80}ms` } as CSSProperties}
                className={`translate-y-1.5 opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-(--delay) group-hover:duration-500 group-focus:translate-y-0 group-focus:opacity-100 group-focus:delay-(--delay) group-focus:duration-500 ${EASE}`}
              >
                {tag}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p>{tags?.join(" · ")}</p>
      )}
    </li>
  );
}

const sectionId = (label: string) =>
  `stack-${label.replace(/\W+/g, "-").toLowerCase()}`;

function Section({ label, items }: StackGroupData) {
  return (
    <section
      id={sectionId(label)}
      aria-label={label}
      className="scroll-mt-28 py-10 sm:py-12"
    >
      <div className="mb-8 flex items-center gap-4 sm:mb-10 sm:gap-6">
        <h2 className="text-3xl leading-[1.15] font-light tracking-tight text-fg sm:text-[44px]">
          {label}
        </h2>
        <span aria-hidden="true" className="h-px min-w-6 flex-1 bg-line" />
        <span aria-hidden="true" className="text-xs text-faint tabular-nums">
          {items.length}
        </span>
      </div>
      <ul className="grid grid-cols-3 gap-x-4 sm:grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] sm:gap-x-6 gap-y-14 sm:gap-y-11 [&:has(>li:focus)>li:not(:focus)]:opacity-30 [&:has(>li:hover)>li:not(:hover)]:opacity-30">
        {items.map((item) => (
          <Item key={item.name} {...item} />
        ))}
      </ul>
    </section>
  );
}

export default function StackSections({
  groups,
}: {
  groups: StackGroupData[];
}) {
  const categories = useMemo(
    () => groups.map(({ label }) => ({ id: sectionId(label), label })),
    [groups]
  );

  return (
    <div>
      <CategoryNav categories={categories} />
      {groups.map((group) => (
        <Section key={group.label} {...group} />
      ))}
    </div>
  );
}
