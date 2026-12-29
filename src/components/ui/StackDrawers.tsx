import { useState } from "react";
import { FiMinus, FiPlus } from "react-icons/fi";
import type { StackGroupData, StackItem } from "../../data/types";
import { useSound } from "../../context/useSound";
import ThemedImage from "./ThemedImage";

const SHOWN = 8;
const STAGGER_MS = 18;
const STAGGER_CAP = 18;
const ROW_GRID = "grid grid-cols-[minmax(0,1fr)_auto] gap-x-10 md:grid-cols-12";
const ITEM_GRID =
  "grid grid-cols-2 content-start gap-x-6 gap-y-5 sm:grid-cols-3 xl:grid-cols-4";
const ITEM = "flex items-center gap-3 text-sm text-muted";

function ItemLabel({ name, logo, darkLogo }: StackItem) {
  return (
    <>
      <ThemedImage light={logo} dark={darkLogo} alt="" className="size-7" />
      <span className="min-w-0">{name}</span>
    </>
  );
}

interface DrawerProps extends StackGroupData {
  open: boolean;
  onToggle: () => void;
}

function Drawer({ label, blurb, items, open, onToggle }: DrawerProps) {
  const panelId = `stack-${label.replace(/\W+/g, "-").toLowerCase()}`;
  const hidden = items.slice(SHOWN);
  const expandable = hidden.length > 0;

  return (
    <li className="group relative border-b border-line">
      <div className={`${ROW_GRID} items-start gap-y-6 py-10 md:py-12`}>
        <div className="md:col-span-4">
          <h2 className="text-3xl leading-[1.1] font-extralight tracking-tight text-fg sm:text-4xl">
            {expandable ? (
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={onToggle}
                className="cursor-pointer text-left underline-offset-4 outline-none focus-visible:underline after:absolute after:inset-0 after:z-10"
              >
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                  {label}
                </span>
              </button>
            ) : (
              label
            )}
          </h2>
          {blurb && (
            <p className="mt-4 max-w-xs text-sm leading-[1.7] text-faint">
              {blurb}
            </p>
          )}
        </div>

        <div className="order-3 col-span-2 min-w-0 md:order-none md:col-span-7 md:pt-1">
          <ul className={ITEM_GRID}>
            {items.slice(0, SHOWN).map((item) => (
              <li key={item.name} className={ITEM}>
                <ItemLabel {...item} />
              </li>
            ))}
          </ul>
          {expandable && (
            <>
              <div
                id={panelId}
                inert={!open}
                className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <ul className={`${ITEM_GRID} pt-5`}>
                    {hidden.map((item, index) => (
                      <li
                        key={item.name}
                        style={{
                          transitionDelay: open
                            ? `${Math.min(index, STAGGER_CAP) * STAGGER_MS}ms`
                            : "0ms",
                        }}
                        className={`${ITEM} transition-[opacity,translate] ease-out motion-reduce:transition-none ${open ? "translate-y-0 opacity-100 duration-500" : "translate-y-2 opacity-0 duration-200"}`}
                      >
                        <ItemLabel {...item} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <p aria-hidden="true" className="mt-5 text-sm text-faint">
                {open ? "Show less" : `${hidden.length} more`}
              </p>
            </>
          )}
        </div>

        {expandable && (
          <span
            aria-hidden="true"
            className="justify-self-end pt-2 text-fg md:col-span-1"
          >
            {open ? <FiMinus /> : <FiPlus />}
          </span>
        )}
      </div>
    </li>
  );
}

export default function StackDrawers({ groups }: { groups: StackGroupData[] }) {
  const [openLabel, setOpenLabel] = useState<string | null>(null);
  const { play } = useSound();

  return (
    <div>
      <div
        aria-hidden="true"
        className={`${ROW_GRID} hidden border-t border-line py-3 md:grid`}
      >
        <span className="eyebrow md:col-span-4">Category</span>
        <span className="eyebrow md:col-span-8">Inside</span>
      </div>
      <ul className="border-t border-line">
        {groups.map((group) => (
          <Drawer
            key={group.label}
            {...group}
            open={openLabel === group.label}
            onToggle={() => {
              setOpenLabel(openLabel === group.label ? null : group.label);
              play("press", { level: 0.35 });
            }}
          />
        ))}
      </ul>
    </div>
  );
}
