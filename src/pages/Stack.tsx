import { useLocation, useNavigate } from "react-router-dom";
import { usePageMeta, type PageMeta } from "../hooks/usePageMeta";
import ScrollProgress from "../components/layout/ScrollProgress";
import StackDrawers from "../components/ui/StackDrawers";
import { skillGroups, toolGroups } from "../data/stackGroups";
import Container from "../components/ui/Container";
import PageHeader from "../components/ui/PageHeader";
import { useSound } from "../context/useSound";

const PAGE_META: PageMeta = {
  title: "Stack | Uttkarsh Ruparel",
  description:
    "The languages, frameworks, infrastructure and tools Uttkarsh Ruparel works with.",
  path: "/stack",
};

const TABS = [
  { label: "Skills", id: "technical-skills", groups: skillGroups },
  { label: "Tools", id: "tools-and-workflow", groups: toolGroups },
];

export default function Stack() {
  usePageMeta(PAGE_META);
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { play } = useSound();
  const active = TABS.find((tab) => `#${tab.id}` === hash) ?? TABS[0];

  return (
    <main className="min-h-screen bg-bg">
      <ScrollProgress />

      <Container>
        <div className="pb-10">
          <PageHeader label="Stack" title="What I" faint="build with." />
        </div>

        <section className="pb-16 sm:pb-20">
          <div role="tablist" className="mb-10 flex gap-8">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={tab.id}
                aria-selected={tab === active}
                onClick={() => {
                  navigate({ hash: tab.id }, { replace: true });
                  play("press", { level: 0.35 });
                }}
                className={`cursor-pointer border-b pb-2 text-lg transition-colors ${tab === active ? "border-fg text-fg" : "border-transparent text-muted hover:text-fg"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div role="tabpanel" aria-labelledby={active.id}>
            <StackDrawers key={active.id} groups={active.groups} />
          </div>
        </section>
      </Container>
    </main>
  );
}
