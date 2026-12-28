import type { ReactNode } from "react";
import { usePageMeta, type PageMeta } from "../hooks/usePageMeta";
import {
  COMPETENCIES,
  FACTS,
  COMMUNITY_ROLES,
  INTRO,
  LEAD,
  TRACELINK_ROLES,
  type Role,
} from "../data/about";
import { getLogo } from "../data/logos";
import CommandPalette from "../components/layout/CommandPalette";
import Container from "../components/ui/Container";
import ScrollProgress from "../components/layout/ScrollProgress";
import ShortcutHint from "../components/layout/ShortcutHint";
import PageHeader from "../components/ui/PageHeader";
import Organization from "../components/about/Organization";
import { Link } from "react-router-dom";
import HoverHeading from "../components/ui/HoverHeading";
import ThemedImage from "../components/ui/ThemedImage";
import resumePDF from "/Resume.pdf";

const PAGE_META: PageMeta = {
  title: "About | Uttkarsh Ruparel",
  description:
    "About Uttkarsh Ruparel: a backend engineer and final-year CS student at SIT Pune, interning as a software engineer at TraceLink.",
  path: "/about",
};

const COMMANDS = [
  { label: "Core Competencies", id: "core-competencies" },
  { label: "Work Experience", id: "work-experience" },
  { label: "Outside the Terminal", id: "beyond-the-code" },
];

function Chapter({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-8 border-t border-line py-14 sm:py-16 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
      <HoverHeading
        id={id}
        title={title}
        className="scroll-mt-28 self-start justify-self-start"
      />
      <div>{children}</div>
    </section>
  );
}

function RoleColumns({ role }: { role: Role }) {
  return (
    <>
      <p className="eyebrow mb-3 sm:hidden">{role.period}</p>
      <p className="text-3xl font-extralight tracking-tight text-fg sm:text-4xl">
        {role.title}
      </p>
      <ul className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-3">
        {role.bullets?.map(({ label, text, tools }) => (
          <li key={label} className="flex flex-col border-t border-line pt-8">
            <h4 className="text-xl font-light text-fg">{label}</h4>
            <p className="body-text mt-4">{text}</p>
            <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-3 pt-8">
              {tools?.map((name) => {
                const source = getLogo(name);
                return (
                  <li
                    key={name}
                    className="flex items-center gap-2 text-sm text-muted"
                  >
                    {source && (
                      <ThemedImage
                        light={source.logo}
                        dark={source.darkLogo}
                        alt=""
                        className="size-5"
                      />
                    )}
                    {name}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function About() {
  usePageMeta(PAGE_META);

  return (
    <main className="min-h-screen bg-bg">
      <ScrollProgress />
      <CommandPalette commands={COMMANDS} />
      <ShortcutHint />

      <Container>
        <section className="grid gap-12 pb-16 sm:pb-20 md:grid-cols-[minmax(0,1fr)_16rem] md:gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_28rem]">
          <div className="flex flex-col">
            <PageHeader
              label="About"
              title="Drawn to the parts of a system"
              faint="most people never look at."
            />
            <p className="mt-10 max-w-3xl text-xl leading-[1.5] font-light text-fg sm:text-2xl xl:text-[1.7rem]">
              {LEAD}
            </p>
            <div className="mt-6 max-w-3xl space-y-5">
              {INTRO.map((paragraph) => (
                <p key={paragraph} className="body-text lg:text-lg">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <div className="relative order-first mx-auto aspect-[4/5] w-full max-w-sm md:order-none md:self-start lg:aspect-auto lg:max-w-none lg:self-stretch">
            <img
              src="/profile.webp"
              alt="Uttkarsh Ruparel"
              width={900}
              height={1072}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[50%_62%]"
            />
          </div>

          <dl className="grid grid-cols-3 gap-6 md:col-span-2 border-t border-line pt-8 ">
            {FACTS.map(({ value, label }) => (
              <div key={label} className="flex flex-col">
                <dt className="order-last mt-2 text-sm leading-snug text-faint">
                  {label}
                </dt>
                <dd className="text-4xl font-extralight tracking-tight text-fg tabular-nums sm:text-5xl">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <Chapter id="core-competencies" title="Core Competencies">
          <ol className="grid gap-x-14 gap-y-10 md:grid-cols-2">
            {COMPETENCIES.map(({ title, body }) => (
              <li key={title} className="border-t border-line pt-8">
                <h3 className="text-xl font-light text-fg sm:text-2xl">
                  {title}
                </h3>
                <p className="body-text mt-4">{body}</p>
              </li>
            ))}
          </ol>
        </Chapter>

        <Chapter id="work-experience" title="Work Experience">
          <Organization
            logo="/experience/tracelink.webp"
            name="TraceLink"
            href="https://www.tracelink.com"
            place="Pune, India"
            span="September 2026 – Present"
          >
            {TRACELINK_ROLES.map((role) => (
              <RoleColumns key={role.title} role={role} />
            ))}
          </Organization>
        </Chapter>

        <Chapter id="beyond-the-code" title="Outside the Terminal">
          <Organization
            logo="/experience/gdg.webp"
            name="Google Developer Groups on Campus (GDG)"
            href="https://gdg.community.dev/gdg-on-campus-symbiosis-institute-of-technology-pune-india"
            place="SIT Pune"
            span="July 2024 – Present"
          >
            <ul className="grid gap-x-10 gap-y-10 md:grid-cols-2 xl:grid-cols-4">
              {COMMUNITY_ROLES.map(({ title, period, body, current }) => (
                <li
                  key={title}
                  className={`border-t pt-8 ${current ? "border-fg" : "border-line"}`}
                >
                  <p className="eyebrow">{period}</p>
                  <h4 className="mt-3 text-xl font-light text-fg xl:min-h-[3.5rem]">
                    {title}
                  </h4>
                  <p className="body-text mt-4">{body}</p>
                </li>
              ))}
            </ul>
          </Organization>
        </Chapter>

        <section className="flex flex-col items-center border-t border-line py-12 text-center sm:py-14">
          <p className="eyebrow">Looking for</p>
          <p className="mt-4 max-w-3xl text-3xl leading-[1.3] font-extralight tracking-tight text-balance text-fg sm:text-4xl">
            A team that treats reliability as part of the product{" "}
            <span className="text-faint">
              and likes building things properly.
            </span>
          </p>
          <div className="mt-8 flex gap-10">
            <Link to="/contact" className="link-line text-base text-fg">
              Get in touch
            </Link>
            <a
              href={resumePDF}
              target="_blank"
              rel="noopener noreferrer"
              className="link-line text-base text-fg"
            >
              Resume
            </a>
          </div>
        </section>
      </Container>
    </main>
  );
}
