import type { ReactNode } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { FaGlobe } from "react-icons/fa";
import { usePageMeta, type PageMeta } from "../hooks/usePageMeta";
import { getProject, projects, type Project } from "../data/projects";
import { caseStudies, type CaseStudy } from "../data/caseStudies";
import { getLogo } from "../data/logos";
import HeroArt from "../components/project/HeroArt";
import ProjectPager from "../components/project/ProjectPager";
import SystemDiagram from "../components/project/SystemDiagram";
import CategoryNav from "../components/ui/CategoryNav";
import CodeLink from "../components/ui/CodeLink";
import Container from "../components/ui/Container";
import ProjectLogo from "../components/ui/ProjectLogo";
import ThemedImage from "../components/ui/ThemedImage";
import ScrollProgress from "../components/layout/ScrollProgress";
import NotFound from "./NotFound";

const FALLBACK_META: PageMeta = {
  title: "Page not found | Uttkarsh Ruparel",
  description: "The page you were looking for does not exist.",
  path: "/",
  noindex: true,
};

const selectedProjects = projects.filter(
  (project) => project.category === "selected"
);

const SECTIONS = [
  { id: "problem", label: "The problem" },
  { id: "targets", label: "Targets" },
  { id: "system", label: "System design" },
  { id: "stack", label: "Tech stack" },
  { id: "decisions", label: "Decisions" },
  { id: "flow", label: "How it works" },
];

const pad = (value: number) => String(value).padStart(2, "0");

const CELLS = "grid border-t border-l border-line";
const CELL = "border-r border-b border-line p-6 sm:p-7";

function Section({
  index,
  label,
  aside,
  children,
}: {
  index: number;
  label?: string;
  aside?: string;
  children: ReactNode;
}) {
  const { id, label: fallback } = SECTIONS[index];
  const heading = label ?? fallback;

  return (
    <section
      id={id}
      aria-label={heading}
      className="scroll-mt-32 pt-16 sm:pt-24"
    >
      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mb-10">
        <h2 className="text-3xl leading-[1.15] font-light tracking-tight text-fg sm:text-[44px]">
          {heading}
        </h2>
        <span
          aria-hidden="true"
          className="hidden h-px min-w-6 flex-1 bg-line sm:block"
        />
        {aside && (
          <span className="w-full text-xs text-faint sm:w-auto">{aside}</span>
        )}
      </div>
      {children}
    </section>
  );
}

function Hero({ project, study }: { project: Project; study: CaseStudy }) {
  return (
    <header className="grid items-center gap-12 pb-14 sm:pb-20 lg:grid-cols-12 lg:gap-14">
      <div className="min-w-0 lg:col-span-7">
        <div className="flex items-center gap-4">
          {project.logo && (
            <ProjectLogo
              logo={project.logo}
              alt={`${project.title} logo`}
              className="size-12 shrink-0"
            />
          )}
          {project.status && <span className="eyebrow">{project.status}</span>}
        </div>
        <h1 className="mt-8 text-5xl leading-[1.05] font-extralight tracking-tighter text-fg sm:text-6xl xl:text-7xl">
          {project.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-[1.7] font-light text-muted sm:text-xl">
          {study.subtitle}
        </p>
        <p className="mt-6 text-sm text-faint">{project.tags.join(" · ")}</p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
          <CodeLink href={project.github} />
          {project.live ? (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="group/code tap-area inline-flex items-center gap-2 text-sm text-fg"
            >
              <FaGlobe
                aria-hidden="true"
                className="-translate-y-px text-base"
              />
              <span className="link-line">Live site</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 text-sm text-faint">
              <FaGlobe
                aria-hidden="true"
                className="-translate-y-px text-base"
              />
              Offline for now
            </span>
          )}
        </div>
      </div>

      <div className="min-w-0 lg:col-span-5">
        <HeroArt slug={project.slug} className="w-full" />
      </div>
    </header>
  );
}

export default function ProjectDetail() {
  const { slug = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const project = getProject(slug);
  const study = caseStudies[slug];

  usePageMeta(
    project && study
      ? {
          title: `${project.title} | Uttkarsh Ruparel`,
          description: project.summary,
          path: `/projects/${project.slug}`,
        }
      : FALLBACK_META
  );

  if (!project || !study) return <NotFound />;

  const index = selectedProjects.findIndex((p) => p.slug === project.slug);
  const previous =
    selectedProjects[
      (index - 1 + selectedProjects.length) % selectedProjects.length
    ];
  const next = selectedProjects[(index + 1) % selectedProjects.length];

  return (
    <main className="min-h-screen bg-bg">
      <ScrollProgress />

      <Container>
        <Link
          to="/projects"
          onClick={(event) => {
            if (
              (location.state as { fromProjects?: boolean } | null)
                ?.fromProjects
            ) {
              event.preventDefault();
              navigate(-1);
            }
          }}
          className="group tap-area relative z-10 mb-10 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg"
        >
          <span className="link-line">Back to projects</span>
        </Link>

        <Hero project={project} study={study} />

        <CategoryNav
          categories={SECTIONS.map((section) =>
            section.id === "targets" && study.measured
              ? { ...section, label: "Results" }
              : section
          )}
        />

        <Section index={0}>
          <p className="max-w-4xl text-xl leading-[1.7] font-light text-fg sm:text-[28px] sm:leading-[1.6]">
            {study.problem}
          </p>
          <ul className={`${CELLS} mt-10 sm:grid-cols-2 xl:grid-cols-4`}>
            {study.notes.map(({ title, body }) => (
              <li key={title} className={CELL}>
                <h3 className="text-base text-fg">{title}</h3>
                <p className="mt-3 text-sm leading-[1.8] text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          index={1}
          label={study.measured ? "Results" : undefined}
          aside={study.measured ?? "Design goals, not yet measured"}
        >
          <dl className={`${CELLS} grid-cols-2 lg:grid-cols-4`}>
            {study.targets.map(({ value, label }) => (
              <div
                key={label}
                className={`${CELL} flex flex-col-reverse justify-end`}
              >
                <dt className="mt-3 text-sm leading-[1.7] text-muted">
                  {label}
                </dt>
                <dd className="text-4xl font-extralight tracking-tighter text-fg tabular-nums sm:text-6xl">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section index={2} aside="Target architecture">
          <p className="mb-3 text-xs text-faint lg:hidden">
            Swipe sideways to follow the whole flow.
          </p>
          <div className="overflow-x-auto border border-line p-3 sm:p-6">
            <SystemDiagram system={study.system} title={project.title} />
          </div>
          <p className="mt-5 max-w-3xl text-sm leading-[1.8] text-muted">
            {study.system.note}
          </p>
          <h3 className="mt-12 mb-4 text-xl font-light text-fg sm:mt-16 sm:text-2xl">
            Delivery and operations
          </h3>
          <div className="overflow-x-auto border border-line p-3 sm:p-6">
            <SystemDiagram
              system={study.operations}
              title={project.title}
              label="delivery and operations"
            />
          </div>
          <p className="mt-5 max-w-3xl text-sm leading-[1.8] text-muted">
            {study.operations.note}
          </p>
        </Section>

        <Section index={3} aside={`${study.stack.length} technologies`}>
          <ul
            className={`${CELLS} sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4`}
          >
            {study.stack.map(({ name, why }) => {
              const logo = getLogo(name);

              return (
                <li key={name} className={`${CELL} flex gap-4`}>
                  {logo && (
                    <ThemedImage
                      light={logo.logo}
                      dark={logo.darkLogo}
                      alt=""
                      className="size-7 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <h3 className="text-base text-fg">{name}</h3>
                    <p className="mt-2 text-sm leading-[1.8] text-muted">
                      {why}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Section>

        <Section index={4}>
          <ol>
            {study.decisions.map(({ title, body, cost }, i) => (
              <li
                key={title}
                className="grid gap-4 border-t border-line py-8 last:border-b md:grid-cols-12 md:gap-8"
              >
                <div className="flex items-baseline gap-5 md:col-span-4">
                  <span className="text-sm text-faint tabular-nums">
                    {pad(i + 1)}
                  </span>
                  <h3 className="text-2xl font-extralight tracking-tight text-fg">
                    {title}
                  </h3>
                </div>
                <p className="leading-[1.9] text-muted md:col-span-5">{body}</p>
                <div className="md:col-span-3">
                  <p className="eyebrow">Trade-off</p>
                  <p className="mt-2 text-sm leading-[1.8] text-faint">
                    {cost}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section index={5} aside="One pass, start to finish">
          <ol className={`${CELLS} md:grid-cols-5`}>
            {study.flow.map(({ title, body }, i) => (
              <li key={title} className={CELL}>
                <span className="text-4xl font-extralight text-faint tabular-nums">
                  {pad(i + 1)}
                </span>
                <h3 className="mt-6 text-base text-fg">{title}</h3>
                <p className="mt-3 text-sm leading-[1.8] text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </Section>

        <div className="pt-16 sm:pt-24">
          <ProjectPager previous={previous} next={next} />
        </div>
      </Container>
    </main>
  );
}
