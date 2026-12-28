export interface StackStory {
  why: string;
  uses: { slug?: string; project: string; what: string }[];
}

export const STACK_STORIES: Record<string, StackStory> = {
  Go: {
    why: "It's what I reach for on the backend: simple to read, easy to run many things at once, and it ships as a single binary.",
    uses: [
      {
        slug: "esx",
        project: "ESX",
        what: "Eight services that take an order all the way to settlement.",
      },
      {
        slug: "kprobe",
        project: "kprobe",
        what: "The engine that works out what caused a failure, and replays it.",
      },
      {
        slug: "hatch",
        project: "Hatch",
        what: "The whole deploy platform, in one binary.",
      },
      {
        slug: "sandboxed",
        project: "Sandboxed",
        what: "A judge that runs each submission in its own container.",
      },
    ],
  },
  Redis: {
    why: "Fast memory for the things that get asked for again and again, or need to wait their turn.",
    uses: [
      {
        slug: "provenance",
        project: "Provenance",
        what: "The job queue and cache behind invoice processing.",
      },
      {
        slug: "bitlink",
        project: "BitLink",
        what: "Serves the hot links, with MongoDB behind it.",
      },
      {
        slug: "sandboxed",
        project: "Sandboxed",
        what: "Part of the contest platform's stack.",
      },
    ],
  },
  Kafka: {
    why: "When services shouldn't have to wait on each other, I put a log between them.",
    uses: [
      {
        slug: "esx",
        project: "ESX",
        what: "How the services of the exchange talk to each other.",
      },
      {
        slug: "kprobe",
        project: "kprobe",
        what: "Streams kernel events into storage and the causal engine.",
      },
    ],
  },
  TypeScript: {
    why: "My go-to alongside Go. Types catch the silly mistakes before anyone else does.",
    uses: [
      {
        project: "This site",
        what: "Written in strict TypeScript, so a type error fails the build.",
      },
    ],
  },
  Kubernetes: {
    why: "Where things go once they need to run across more than one machine.",
    uses: [
      {
        project: "TraceLink",
        what: "Deploying and checking changes in development environments.",
      },
      {
        slug: "kprobe",
        project: "kprobe",
        what: "Puts the probe on every node as a DaemonSet.",
      },
      {
        slug: "provenance",
        project: "Provenance",
        what: "Runs its five services, as an alternative to Compose.",
      },
    ],
  },
  Docker: {
    why: "So it runs the same on my laptop as it does anywhere else.",
    uses: [
      {
        slug: "sandboxed",
        project: "Sandboxed",
        what: "Every submission runs in a throwaway, network-isolated container.",
      },
      {
        slug: "hatch",
        project: "Hatch",
        what: "Builds each connected repo from its Dockerfile.",
      },
      {
        slug: "provenance",
        project: "Provenance",
        what: "Brings up all five services together.",
      },
    ],
  },
  PostgreSQL: {
    why: "My default database: transactions I can trust.",
    uses: [
      {
        slug: "esx",
        project: "ESX",
        what: "One database per service, with an atomic double-entry ledger.",
      },
      { slug: "hatch", project: "Hatch", what: "Backs the deploy platform." },
      { slug: "overclock", project: "Overclock", what: "Keeps match results." },
    ],
  },
  AWS: {
    why: "Where my deploys end up.",
    uses: [
      {
        slug: "hatch",
        project: "Hatch",
        what: "Pushes images to ECR and runs them on ECS Fargate in your account.",
      },
      {
        slug: "bitlink",
        project: "BitLink",
        what: "Ran on EC2 behind Nginx while it was live.",
      },
    ],
  },
  Rust: {
    why: "For the low-level work, where I want control without giving up safety.",
    uses: [
      {
        slug: "kprobe",
        project: "kprobe",
        what: "eBPF probes written with Aya, from kernel to userspace.",
      },
      {
        slug: "bumper",
        project: "Bumper",
        what: "A memory allocator written from scratch.",
      },
    ],
  },
};
