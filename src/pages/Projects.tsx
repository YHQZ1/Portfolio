import { usePageMeta, type PageMeta } from "../hooks/usePageMeta";
import { useScrollToHash } from "../hooks/useScrollToHash";
import { projects } from "../data/projects";
import CommandPalette from "../components/layout/CommandPalette";
import ScrollProgress from "../components/layout/ScrollProgress";
import SectionIndex from "../components/layout/SectionIndex";
import ShortcutHint from "../components/layout/ShortcutHint";
import GitHubActivity from "../components/project/GitHubActivity";
import ProjectArchive from "../components/project/ProjectArchive";
import ProjectShowcase from "../components/project/ProjectShowcase";
import Container from "../components/ui/Container";
import PageHeader from "../components/ui/PageHeader";
import SectionHeading from "../components/ui/SectionHeading";

const PAGE_META: PageMeta = {
  title: "Projects | Uttkarsh Ruparel",
  description:
    "Projects by Uttkarsh Ruparel: kprobe, a stock exchange, Provenance, Hatch and a set of smaller builds.",
  path: "/projects",
};

const SECTIONS = [
  { label: "Selected Work", id: "selected-work" },
  { label: "Smaller Builds", id: "my-work" },
  { label: "Activity", id: "activity" },
];

const selected = projects.filter((project) => project.category === "selected");
const focused = projects.filter((project) => project.category === "focused");

export default function Projects() {
  usePageMeta(PAGE_META);
  useScrollToHash();

  return (
    <main className="min-h-screen bg-bg">
      <ScrollProgress />
      <CommandPalette commands={SECTIONS} />
      <ShortcutHint />
      <SectionIndex sections={SECTIONS} />

      <Container>
        <div className="pb-16 sm:pb-20">
          <PageHeader
            label="Projects"
            title="Things I've built,"
            faint="from big systems to small experiments."
          />
        </div>

        <section className="pb-16 sm:pb-20">
          <SectionHeading id="selected-work" title="Selected Work">
            Start here: my strongest projects, each with a full architecture
            write-up.
          </SectionHeading>
          <ProjectShowcase projects={selected} />
        </section>

        <hr className="border-line" />

        <section className="py-16 sm:py-20">
          <SectionHeading id="my-work" title="Smaller Builds">
            Tightly scoped builds, tools and experiments.
          </SectionHeading>
          <ProjectArchive projects={focused} />
        </section>

        <hr className="border-line" />

        <section className="pt-16 sm:pt-20">
          <SectionHeading id="activity" title="Activity">
            Public GitHub contributions over the last 12 months.
          </SectionHeading>
          <GitHubActivity />
        </section>
      </Container>
    </main>
  );
}
