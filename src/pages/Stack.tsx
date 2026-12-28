import { usePageMeta, type PageMeta } from "../hooks/usePageMeta";
import { useScrollToHash } from "../hooks/useScrollToHash";
import CommandPalette from "../components/layout/CommandPalette";
import ScrollProgress from "../components/layout/ScrollProgress";
import ShortcutHint from "../components/layout/ShortcutHint";
import SectionIndex from "../components/layout/SectionIndex";
import SectionHeading from "../components/ui/SectionHeading";
import StackIndex from "../components/ui/StackIndex";
import ToolIndex from "../components/ui/ToolIndex";
import { skillGroups, toolGroups } from "../data/stackGroups";
import Container from "../components/ui/Container";
import PageHeader from "../components/ui/PageHeader";

const PAGE_META: PageMeta = {
  title: "Stack | Uttkarsh Ruparel",
  description:
    "The languages, frameworks, infrastructure and tools Uttkarsh Ruparel works with.",
  path: "/stack",
};

const tierCount = (tier: string) =>
  skillGroups.flatMap((group) => group.items).filter((i) => i.tier === tier)
    .length;

const TIER_LEGEND = [
  { label: "Core", note: "daily use", className: "text-fg", tier: "core" },
  {
    label: "Applied",
    note: "used on real work",
    className: "text-muted",
    tier: "applied",
  },
  {
    label: "Exploring",
    note: "still learning",
    className: "text-faint",
    tier: "exploration",
  },
];

const SECTIONS = [
  { label: "Technical Skills", id: "technical-skills" },
  { label: "Tools & Workflow", id: "tools-and-workflow" },
];

export default function Stack() {
  usePageMeta(PAGE_META);
  useScrollToHash();

  return (
    <main className="min-h-screen bg-bg">
      <ScrollProgress />
      <CommandPalette commands={SECTIONS} />
      <ShortcutHint />
      <SectionIndex sections={SECTIONS} />

      <Container>
        <div className="pb-10">
          <PageHeader
            label="Stack"
            title="My toolkit,"
            faint="all in one place."
          />
        </div>

        <section className="pb-16 sm:pb-20">
          <SectionHeading id="technical-skills" title="Technical Skills">
            A structured overview of the technologies I work with, grouped by
            what they are used for. Hover or tap one for details.
          </SectionHeading>
          <ul className="mb-8 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            {TIER_LEGEND.map(({ label, note, className, tier }) => (
              <li key={tier} className={className}>
                {label}
                <span className="ml-2 text-xs text-faint">
                  {tierCount(tier)} · {note}
                </span>
              </li>
            ))}
          </ul>
          <StackIndex groups={skillGroups} />

          <div id="tools-and-workflow" className="mt-20 scroll-mt-28">
            <h3 className="mb-2 text-2xl font-extralight text-fg sm:text-3xl">
              Tools & Workflow
            </h3>
            <p className="mb-8 max-w-3xl text-sm text-muted">
              Supporting tools used for development, testing, deployment, and
              collaboration.
            </p>
            <ToolIndex groups={toolGroups} />
          </div>
        </section>
      </Container>
    </main>
  );
}
