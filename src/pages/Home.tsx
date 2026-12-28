import { Link, Navigate, useLocation } from "react-router-dom";
import { usePageMeta, type PageMeta } from "../hooks/usePageMeta";
import { FEATURED_PROJECTS } from "../data/featured";
import { projects } from "../data/projects";
import FluidName from "../components/home/FluidName";
import ProjectDrawing from "../components/home/ProjectDrawing";
import StackCluster from "../components/home/StackCluster";
import SiteStats from "../components/home/SiteStats";
import Container from "../components/ui/Container";
import TextLink from "../components/ui/TextLink";

const PAGE_META: PageMeta = {
  title: "Uttkarsh Ruparel | Software Engineer",
  description:
    "Portfolio of Uttkarsh Ruparel, a final-year CS student and software engineering intern building distributed systems and backend services.",
  path: "/",
};

const MOVED_SECTIONS: Record<string, string> = {
  "#selected-work": "/projects",
  "#my-work": "/projects",
  "#activity": "/projects",
  "#technical-skills": "/stack",
  "#tools-and-workflow": "/stack",
};

const featuredProjects = FEATURED_PROJECTS.flatMap(
  (slug) => projects.find((project) => project.slug === slug) ?? []
);

export default function Home() {
  usePageMeta(PAGE_META);
  const { hash } = useLocation();
  const movedTo = MOVED_SECTIONS[hash];

  if (movedTo) return <Navigate to={`${movedTo}${hash}`} replace />;

  return (
    <main className="flex min-h-screen flex-col overflow-x-clip bg-bg pt-16">
      <Container className="flex w-full flex-1 flex-col justify-between gap-6 py-0!">
        <div className="my-auto grid items-center gap-12 pt-6 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="@container">
              <FluidName />
            </div>
            <div className="mt-8">
              <p className="mb-5 max-w-2xl text-2xl leading-[1.4] font-light tracking-tight text-fg sm:text-3xl">
                I build software, and I like understanding how it works all the
                way down.
              </p>
              <p className="max-w-2xl text-lg leading-[1.8] text-muted sm:text-xl">
                I'm a final-year computer science student, already shipping
                backend work as a software engineer intern at TraceLink. Give me
                a problem and I'll take it from "no idea yet" to working,
                including the unglamorous parts. I also mentor at GDG SIT Pune.
              </p>
              <div className="mt-8 flex flex-wrap gap-8">
                <TextLink to="/about">Get to know me</TextLink>
                <TextLink to="/contact">Say hi</TextLink>
              </div>
              <SiteStats />
            </div>
          </div>
          <div className="flex flex-col items-center">
            <StackCluster className="w-full max-w-[min(34rem,66svh)]" />
          </div>
        </div>

        <div>
          <ul className="group/list grid gap-8 pb-6 sm:grid-cols-3 sm:gap-12">
            {featuredProjects.map((project) => (
              <li key={project.slug}>
                <Link
                  to={`/projects/${project.slug}`}
                  className="group block text-center transition-opacity duration-500 group-hover/list:not-hover:opacity-35"
                >
                  <ProjectDrawing
                    slug={project.slug}
                    className="mb-4 h-32 w-full text-faint transition-colors duration-500 group-focus-within:text-(--accent) group-hover:text-(--accent)"
                  />
                  <h2 className="text-xl font-light tracking-tight text-fg">
                    {project.title.split(" | ")[0]}
                  </h2>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-[1.7] text-muted">
                    {project.tagline}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </main>
  );
}
