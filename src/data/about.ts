export const LEAD =
  "I'm Uttkarsh, a backend engineer. I care about how a system behaves under load, how it fails, and how quickly you find out.";

export const INTRO = [
  "I'm a final-year CS student at SIT Pune and a software engineer intern at TraceLink, working on backend services. What interests me is how software behaves when things go wrong: how a system degrades under load, how a failure spreads, and how quickly you find out. My projects keep returning to that ground: a stock exchange built from scratch, a kernel flight recorder in Rust and Go, a deploy platform on AWS, a bump allocator in Rust.",
  "Most of my work is in Go and TypeScript, with Rust, C and Python where the problem asks for them. I care about correctness before cleverness: tests that pin down behaviour, failures handled explicitly, and documentation that says plainly what is still broken. I'd rather ship what I can explain and debug than what only looks good in a demo, so I learn by following a real request end to end until the failure makes sense.",
];

export const COMPETENCIES = [
  {
    title: "Distributed Systems & Reliability",
    tech: ["Go", "Kafka", "Redis", "gRPC", "Jaeger"],
    body: "Things fail: networks drop, disks fill up, and a service that behaved all week picks the worst possible moment to stop. I like designing for that day instead of hoping it never comes, and I like the detective work of finding out what actually went wrong.",
  },
  {
    title: "System Design",
    tech: ["PostgreSQL", "ClickHouse", "Neo4j", "Protocol Buffers", "OpenAPI"],
    body: "Before I build anything, I try to work out what will break first and what it will take down with it. Good design is mostly deciding where the walls go, so a failure in one place stays in that place. I'd rather spend an afternoon on a whiteboard than a month untangling a rushed decision.",
  },
  {
    title: "DevOps & Cloud",
    tech: [
      "Docker",
      "Kubernetes",
      "AWS",
      "GitHub Actions",
      "Jenkins",
      "Terraform",
      "Prometheus",
      "Grafana",
    ],
    body: "Shipping is part of the job, not something that happens afterwards. I like pipelines that are boring, deployments I can repeat, and dashboards that tell me something is wrong before a user does. And I keep an eye on cost too, because a good system shouldn't surprise you on the invoice.",
  },
  {
    title: "Competitive Programming",
    tech: ["Java", "C++"],
    body: "Contests taught me to think clearly with a clock running, and to be suspicious of any solution I can't explain. I spent a year co-heading the competitive programming vertical of my college's developer community, designing problems, running contests and helping people get unstuck.",
  },
];

export type Role = {
  title: string;
  period: string;
  current?: boolean;
} & (
  | { body: string; bullets?: never }
  | { body?: never; bullets: { label: string; text: string }[] }
);

export const TRACELINK_ROLES: Role[] = [
  {
    title: "Software Engineer Intern",
    period: "September 2026 – Present",
    current: true,
    bullets: [
      {
        label: "Platform integration",
        text: "Independently delivered Node.js and Express proxy handlers that expose existing reference data operations to TraceLink's OPUS platform. The handlers support creation, querying, bulk retrieval, submission, cloning and default management for standard and company-specific picklists.",
      },
      {
        label: "Dependency reduction",
        text: "Integrated a JavaScript module to streamline access to a shared data service. Removing an intermediate dependency shortened the request path and simplified how the service accesses shared data.",
      },
      {
        label: "Development infrastructure",
        text: "Work with GraphQL for API integration and use Kubernetes and Jenkins directly to deploy and validate changes in development environments, following the team's existing delivery workflows.",
      },
    ],
  },
];

export const COMMUNITY_ROLES: Role[] = [
  {
    title: "Mentor",
    period: "December 2026 – Present",
    current: true,
    body: "Guiding the next batch of leads and members at GDG SIT Pune now that I've stepped back from running things day to day. I review ideas and code, help the team plan events and projects, and pass on what I learned the hard way, so the community keeps building well without depending on any one person.",
  },
  {
    title: "Organizer",
    period: "July 2026 – November 2026",
    body: "Led GDG SIT Pune, taking over right after my time as Competitive Programming Co-Head. That meant setting the technical direction for a 30+ member team and building a culture where people learn by doing: hands-on sessions, real projects, and pushing members to build things that go beyond coursework.",
  },
  {
    title: "Competitive Programming Co-Head",
    period: "July 2025 – June 2026",
    body: "Built and ran the community's competitive programming vertical — designing problem sets, running contests, and mentoring students through the grind of algorithmic thinking. The goal was never leaderboard rankings, it was getting people to think precisely under pressure. That's a skill that transfers everywhere.",
  },
  {
    title: "Media Co-Head",
    period: "July 2024 – June 2025",
    body: "Ran the community's media: photographing events, making reels and edits, and covering flagship events like the tech fest, induction and the hackathon. Later moved over to co-lead the competitive programming vertical.",
  },
];
