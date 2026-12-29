import { Link, Navigate, useLocation } from "react-router-dom";
import { usePageMeta, type PageMeta } from "../hooks/usePageMeta";
import { FEATURED_PROJECTS } from "../data/featured";
import { projects } from "../data/projects";
import FluidName from "../components/home/FluidName";
import StackCluster from "../components/home/StackCluster";
import SiteStats from "../components/home/SiteStats";
import RightNow from "../components/home/RightNow";
import { CONTACT_EMAIL, CONTACT_MAIL_HREF } from "../data/site";
import Container from "../components/ui/Container";
import TextLink from "../components/ui/TextLink";
import ThemedImage from "../components/ui/ThemedImage";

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
      <Container className="flex w-full flex-1 flex-col justify-center gap-[clamp(2rem,calc(36svh-15rem),6rem)] py-0!">
        <div className="grid items-center gap-12 pt-10 lg:pt-[min(1.5rem,1.5svh)] lg:grid-cols-[1.2fr_1fr]">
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
            </div>
          </div>
          <div className="flex flex-col items-center">
            <StackCluster className="w-full max-w-[min(40rem,70svh)]" />
          </div>
        </div>

        <div className="pb-[min(2rem,2svh)]">
          <p className="mb-3 text-sm text-faint lg:hidden">Selected work</p>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
            {featuredProjects.map((project) => (
              <li key={project.slug} className="border-t border-line pt-4">
                <Link
                  to={`/projects/${project.slug}`}
                  className="group block h-full"
                >
                  <span className="flex flex-col items-start gap-3 text-base text-fg lg:flex-row lg:items-center lg:text-lg">
                    {project.logo && (
                      <ThemedImage
                        light={project.logo.light}
                        dark={project.logo.dark}
                        alt=""
                        className="size-7"
                      />
                    )}
                    <span className="link-line">
                      {project.title.split(" | ")[0]}
                    </span>
                  </span>
                  <span className="mt-2 block text-xs leading-relaxed text-muted sm:text-sm">
                    {project.tagline}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-8 lg:mt-[min(2.5rem,3.5svh)] lg:grid-cols-4">
            <div className="border-t border-line pt-4">
              <RightNow />
            </div>
            <div className="border-t border-line pt-4">
              <SiteStats />
            </div>
            <div className="col-span-2 border-t border-line pt-4 sm:col-span-1">
              <p className="text-sm text-faint">
                Got a problem that needs building?
              </p>
              <a
                href={CONTACT_MAIL_HREF}
                target="_blank"
                rel="noreferrer"
                className="group mt-3 block w-fit text-base text-fg"
              >
                <span className="link-line">{CONTACT_EMAIL}</span>
              </a>
            </div>
            <div className="col-span-2 border-t border-line pt-4 sm:col-span-1">
              <p className="text-sm text-faint">There's more</p>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                <TextLink to="/about" className="text-base!">
                  Get to know me
                </TextLink>
                <TextLink to="/contact" className="text-base!">
                  Say hi
                </TextLink>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
