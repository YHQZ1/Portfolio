type ProjectCategory = "selected" | "focused";

export interface ProjectLogo {
  light: string;
  dark: string;
}

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  tagline?: string;
  description?: string;
  tags: string[];
  github: string;
  live: string | null;
  logo?: ProjectLogo;
  stat?: { value: string; label: string };
  stack?: string[];
  status?: string;
}

export const projects: Project[] = [
  {
    slug: "kprobe",
    title: "kprobe",
    category: "selected",
    summary:
      "A kernel-level flight recorder for Linux. eBPF probes capture what your application never logs, and a causal graph helps explain why it failed.",
    tagline: "A kernel flight recorder that explains why production failed.",
    tags: ["eBPF", "Distributed Systems", "FinTech"],
    github: "https://github.com/YHQZ1/kprobe",
    live: null,
    status: "Working prototype",
    logo: {
      light: "/projects/kprobe-light.webp",
      dark: "/projects/kprobe-dark.webp",
    },
  },
  {
    slug: "openbell",
    title: "Openbell",
    category: "selected",
    summary:
      "A Nasdaq-style stock exchange core in Rust: price-time matching, Nasdaq's own message formats, and three replicated copies that survive losing any one.",
    tagline: "A stock exchange in Rust that survives losing a machine.",
    tags: ["Rust", "Distributed Systems", "FinTech"],
    github: "https://github.com/YHQZ1/openbell",
    live: null,
    status: "In development",
    logo: {
      light: "/projects/openbell-light.svg",
      dark: "/projects/openbell-dark.svg",
    },
  },
  {
    slug: "provenance",
    title: "Provenance",
    category: "selected",
    summary:
      "An AI-assisted plastic EPR compliance platform. Invoices are read with OCR, classified with RAG over a local LLM, and reviewed line by line by a person.",
    tagline: "Invoice OCR and a local LLM, with a person reviewing every line.",
    tags: ["RegTech", "Document Intelligence", "RAG", "Distributed Systems"],
    github: "https://github.com/YHQZ1/Provenance",
    live: null,
    logo: {
      light: "/projects/provenance-light.webp",
      dark: "/projects/provenance-dark.webp",
    },
  },
  {
    slug: "hatch",
    title: "Hatch",
    category: "selected",
    summary:
      "Render-style deploys from a GitHub repository. Being rebuilt so apps run in your own AWS account, under a spending limit.",
    tagline: "Render-style deploys into your own AWS account.",
    tags: ["Distributed Systems", "Cloud Infrastructure", "DevOps"],
    github: "https://github.com/YHQZ1/Hatch",
    live: null,
    logo: {
      light: "/projects/hatch-light.svg",
      dark: "/projects/hatch-dark.svg",
    },
    status: "Being rebuilt",
  },
  {
    slug: "trixie",
    title: "Trixie",
    category: "focused",
    summary:
      "A voice assistant for macOS in native Swift. Wake word and speech recognition run on-device; answers stream back sentence by sentence.",
    description:
      "A desktop pet for macOS in native Swift, with no web stack, driven by the Claude CLI on your own subscription. The wake word and speech recognition run on-device, and replies stream sentence by sentence through ElevenLabs, falling back to a local Kokoro voice if the network drops or the monthly character cap is reached. File access is read-only with credentials and secrets blocked by default, and a slimmed setup cut each question from about 23,000 tokens to about 5,000.",
    tags: ["Voice AI", "Native Swift", "On-device Speech"],
    github: "https://github.com/YHQZ1/trixie",
    live: null,
    stat: { value: "5k", label: "tokens per question, down from 23k" },
    stack: ["Swift", "Claude Code", "Python"],
  },
  {
    slug: "bitlink",
    title: "BitLink",
    category: "focused",
    summary:
      "A URL shortener with click analytics, built so the redirect path never waits on anything but a cache lookup.",
    description:
      "A URL shortener and analytics platform built around one rule: the redirect path stays fast. Hot links are served from Redis with a MongoDB fallback, while click events (device, browser, location, referrer) go through a BullMQ queue to separate workers. Includes custom aliases, QR codes, link expiry and OAuth. Originally deployed behind Nginx on AWS EC2 with Prometheus and Grafana monitoring, and used by about 40 people while live.",
    tags: ["Distributed Systems", "Caching", "Event Pipeline"],
    github: "https://github.com/YHQZ1/BitLink",
    live: null,
    stat: { value: "~40", label: "real users while it was live" },
    stack: ["Node.js", "ReactJS", "Redis", "MongoDB", "BullMQ", "NGINX"],
  },
  {
    slug: "sandboxed",
    title: "Sandboxed",
    category: "focused",
    summary:
      "A self-hosted contest platform for hiring programmers. A Go judge runs every submission in a disposable, network-isolated container.",
    description:
      "A self-hosted coding contest platform for recruiting. Hosts open a room with a shareable code, post problems with hidden test cases and run a timed contest while candidates join with just a name. A Go judge service executes submissions in disposable, network-isolated Docker containers in five languages, and verdicts and the leaderboard are pushed live over WebSockets. Fullscreen proctoring tracks violations and removes a candidate after four.",
    tags: ["Code Execution", "Real-time", "Isolation"],
    github: "https://github.com/YHQZ1/Sandboxed",
    live: null,
    stat: { value: "5", label: "languages, each in an isolated container" },
    stack: ["Go", "Node.js", "ReactJS", "PostgreSQL", "Redis", "Docker"],
  },
  {
    slug: "overclock",
    title: "Overclock",
    category: "focused",
    summary:
      "A live two-team strategy game where load balancers, rate limiters and failover are the mechanics, run on a deterministic, seeded engine.",
    description:
      "A live head-to-head strategy game that teaches system design through play. Each team runs a pretend website: earn coins by serving traffic, then spend them defending with servers, load balancers, caches and replicas, or attacking the other side with traffic spikes, bot floods and outages. The simulation is a pure, seeded engine, so the same seed and inputs always replay the same match, served over Socket.IO with refresh-safe rejoin and PostgreSQL for results. Balance-tested with bot players, and played in about 120 matches by 150+ players over two days.",
    tags: ["System Design", "Game Engine", "Real-time Multiplayer"],
    github: "https://github.com/YHQZ1/OverClock",
    live: null,
    stat: { value: "150+", label: "players across about 120 matches" },
    stack: [
      "ReactJS",
      "Node.js",
      "Socket.io",
      "PostgreSQL",
      "Drizzle ORM",
      "Vitest",
    ],
  },
  {
    slug: "vouch",
    title: "Vouch",
    category: "focused",
    summary:
      "Reconciles Razorpay settlements against bank statements and ledgers, and only closes the books on evidence it can prove.",
    description:
      "An evidence-grade finance controller, built for Razorpay's buildathon, that reconciles settlements across Razorpay reports, bank statements and ledgers. Deterministic controls verify each settlement's net amount, bank credit and journal entries before the close is marked ready or blocked. Money is handled as integer subunits, never floats, and a bounded local AI agent may investigate leftover mismatches but cannot clear anything: every hypothesis must pass a deterministic verifier. Evaluated on synthetic data.",
    tags: ["FinTech", "Reconciliation", "Verifiable AI"],
    github:
      "https://github.com/YHQZ1/Vouch-Evidence-Grade-Settlement-Reconciliation",
    live: null,
    stat: { value: "3-way", label: "settlement, bank and ledger match" },
    stack: ["Python", "FastAPI", "ReactJS", "Playwright", "Docker"],
  },
  {
    slug: "bumper",
    title: "Bumper",
    category: "focused",
    summary:
      "A bump allocator in Rust that serves allocations by advancing a pointer, measured 7-8x faster than heap allocation.",
    description:
      "An arena (bump) allocator written from scratch in Rust. It reserves one fixed block up front and serves each allocation by advancing a pointer, with no per-object overhead, no garbage collector, cleanup on drop and an instant reset for reuse. Criterion benchmarks measure it about 8.3x faster than Box for 1,000 integers and 7.2x for 1,000 structs. Packaged as the bumper-alloc crate.",
    tags: ["Rust", "Memory Allocation", "Systems Programming"],
    github: "https://github.com/YHQZ1/Bumper",
    live: null,
    stat: { value: "7-8x", label: "faster than heap allocation" },
    stack: ["Rust"],
  },
];

export const getProject = (slug: string): Project | undefined =>
  projects.find((project) => project.slug === slug);
