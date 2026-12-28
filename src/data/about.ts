export const LEAD =
  "I care about how a system behaves under load, how it fails, and how quickly you find out.";

export const FACTS = [
  {
    value: "800+",
    label: "problems solved across competitive programming platforms",
  },
  {
    value: "4",
    label: "major systems built, from kernel probes to an exchange",
  },
  { value: "30+", label: "person team led at GDG SIT Pune" },
];

export const INTRO = [
  "The problems I like sit underneath the application: the kernel, the queue, the database and the network between them.",
  "Go and TypeScript carry most of my work, with Rust, C and Python where the problem asks for them. I put correctness before cleverness: tests that pin down behaviour, failures handled explicitly, and documentation that says plainly what is still broken.",
  "I learn by following a real request end to end until the failure makes sense, and I’d rather ship what I can explain and debug than what only looks good in a demo.",
];

export const COMPETENCIES = [
  {
    title: "Distributed Systems & Reliability",
    body: "Things fail: networks drop, disks fill up, and a service that behaved all week picks the worst possible moment to stop. I like designing for that day instead of hoping it never comes, and I like the detective work of finding out what actually went wrong.",
  },
  {
    title: "System Design",
    body: "Before I build anything, I try to work out what will break first and what it will take down with it. Good design is mostly deciding where the walls go, so a failure in one place stays in that place. I'd rather spend an afternoon on a whiteboard than a month untangling a rushed decision.",
  },
  {
    title: "DevOps & Cloud",
    body: "Shipping is part of the job, not something that happens afterwards. I like pipelines that are boring, deployments I can repeat, and dashboards that tell me something is wrong before a user does. And I keep an eye on cost too, because a good system shouldn't surprise you on the invoice.",
  },
  {
    title: "Competitive Programming",
    body: "Contests taught me to think clearly with a clock running, and to be suspicious of any solution I can’t explain. That habit carries straight into debugging: find the case that breaks it before something else does.",
  },
];

export type Role = {
  title: string;
  period: string;
  current?: boolean;
} & (
  | { body: string; bullets?: never }
  | {
      body?: never;
      bullets: { label: string; text: string; tools?: string[] }[];
    }
);

export const TRACELINK_ROLES: Role[] = [
  {
    title: "Software Engineer Intern",
    period: "September 2026 – Present",
    current: true,
    bullets: [
      {
        label: "Platform integration",
        tools: ["Node.js", "Express.js"],
        text: "Independently delivered Node.js and Express proxy handlers exposing reference data to TraceLink's OPUS platform: create, query, bulk fetch, submit, clone and defaults for standard and company picklists.",
      },
      {
        label: "Dependency reduction",
        tools: ["JavaScript"],
        text: "Integrated a JavaScript module to streamline access to a shared data service. Removing an intermediate dependency shortened the request path and simplified how the service accesses shared data.",
      },
      {
        label: "Development infrastructure",
        tools: ["GraphQL", "Kubernetes", "Jenkins"],
        text: "Work with GraphQL for API integration and use Kubernetes and Jenkins directly to deploy and validate changes in development environments, following the team's existing delivery workflows.",
      },
    ],
  },
];

export const COMMUNITY_ROLES: Role[] = [
  {
    title: "Mentor",
    period: "January 2027 – Present",
    current: true,
    body: "Review ideas and code, help the team plan events and projects, and keep the community building without leaning on one person.",
  },
  {
    title: "Organizer",
    period: "July 2026 – December 2026",
    body: "Led a 30+ member team and set its technical direction, with hands-on sessions and real projects that go beyond coursework.",
  },
  {
    title: "Competitive Programming Co-Head",
    period: "July 2025 – June 2026",
    body: "Built the competitive programming vertical: designed problem sets, ran contests and mentored students.",
  },
  {
    title: "Media Co-Head",
    period: "July 2024 – June 2025",
    body: "Ran the community’s media: photographed events, made reels and edits, and covered the tech fest, induction and hackathon.",
  },
];
