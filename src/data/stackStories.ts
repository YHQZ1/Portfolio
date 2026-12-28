export interface StackStory {
  why: string;
  tags?: string[];
  uses: { slug?: string; project: string; lead?: string; what: string }[];
  path?: { label: string; steps: string[] };
}

export const STACK_STORIES: Record<string, StackStory> = {
  Go: {
    why: "My first pick when a system has many things happening at once.",
    tags: ["Microservices", "Concurrency", "gRPC", "Kafka"],
    uses: [
      {
        slug: "esx",
        project: "ESX",
        lead: "8 services",
        what: "that take an order from intake to settlement, talking over Kafka and gRPC.",
      },
      {
        slug: "kprobe",
        project: "kprobe",
        lead: "A causal engine",
        what: "that turns kernel events into a graph of what caused what.",
      },
      {
        slug: "hatch",
        project: "Hatch",
        lead: "One binary",
        what: "that builds, pushes and runs a deploy, and streams its logs.",
      },
      {
        slug: "sandboxed",
        project: "Sandboxed",
        lead: "5 languages",
        what: "judged, each submission in its own isolated container.",
      },
    ],
    path: {
      label: "An order through ESX",
      steps: ["Order", "Risk", "Match", "Clear", "Settle"],
    },
  },
  Redis: {
    why: "Fast memory for the things that get asked for again and again, or need to wait their turn.",
    tags: ["Job queues", "Caching"],
    uses: [
      {
        slug: "provenance",
        project: "Provenance",
        lead: "A job queue and cache",
        what: "behind invoice processing.",
      },
      {
        slug: "bitlink",
        project: "BitLink",
        lead: "Hot links",
        what: "served from it, with MongoDB behind.",
      },
      {
        slug: "sandboxed",
        project: "Sandboxed",
        lead: "Contests",
        what: "run on a stack that includes it.",
      },
    ],
  },
  Kafka: {
    why: "When services shouldn't have to wait on each other, I put a log between them.",
    tags: ["Event streaming", "Async services"],
    uses: [
      {
        slug: "esx",
        project: "ESX",
        lead: "Service to service",
        what: "is how the parts of the exchange talk.",
      },
      {
        slug: "kprobe",
        project: "kprobe",
        lead: "Kernel events",
        what: "streamed into storage and the causal engine.",
      },
    ],
    path: {
      label: "A kernel event through kprobe",
      steps: ["Capture", "Stream", "Correlate", "Analyze", "Serve"],
    },
  },
  TypeScript: {
    why: "My go-to alongside Go. Types catch the silly mistakes before anyone else does.",
    tags: ["Strict mode", "React"],
    uses: [
      {
        project: "This site",
        lead: "Strict TypeScript",
        what: "so a type error fails the build.",
      },
    ],
  },
  Kubernetes: {
    why: "Where things go once they need to run across more than one machine.",
    tags: ["Deployments", "DaemonSets"],
    uses: [
      {
        project: "TraceLink",
        lead: "Dev environments",
        what: "where I deploy and check changes.",
      },
      {
        slug: "kprobe",
        project: "kprobe",
        lead: "Every node",
        what: "gets the probe, as a DaemonSet.",
      },
      {
        slug: "provenance",
        project: "Provenance",
        lead: "5 services",
        what: "run on it, as an alternative to Compose.",
      },
    ],
  },
  Docker: {
    why: "So it runs the same on my laptop as it does anywhere else.",
    tags: ["Containers", "Isolation", "Compose"],
    uses: [
      {
        slug: "sandboxed",
        project: "Sandboxed",
        lead: "A throwaway container",
        what: "for every submission, cut off from the network.",
      },
      {
        slug: "hatch",
        project: "Hatch",
        lead: "Each connected repo",
        what: "is built from its Dockerfile.",
      },
      {
        slug: "provenance",
        project: "Provenance",
        lead: "5 services",
        what: "brought up together.",
      },
    ],
  },
  PostgreSQL: {
    why: "My default database: transactions I can trust.",
    tags: ["Transactions", "Ledgers"],
    uses: [
      {
        slug: "esx",
        project: "ESX",
        lead: "One database per service",
        what: "with an atomic double-entry ledger.",
      },
      {
        slug: "hatch",
        project: "Hatch",
        lead: "A change and its job",
        what: "saved in the same transaction.",
      },
      {
        slug: "overclock",
        project: "Overclock",
        lead: "Match results",
        what: "kept here.",
      },
    ],
  },
  AWS: {
    why: "Where my deploys end up.",
    tags: ["ECR", "ECS Fargate", "EC2"],
    uses: [
      {
        slug: "hatch",
        project: "Hatch",
        lead: "ECR and Fargate",
        what: "hold the images and run them, in your account.",
      },
      {
        slug: "bitlink",
        project: "BitLink",
        lead: "EC2 behind Nginx",
        what: "while it was live.",
      },
    ],
    path: {
      label: "A deploy through Hatch",
      steps: ["Connect", "Build", "Push", "Run"],
    },
  },
  Rust: {
    why: "For the low-level work, where I want control without giving up safety.",
    tags: ["eBPF", "Systems", "Memory"],
    uses: [
      {
        slug: "kprobe",
        project: "kprobe",
        lead: "eBPF probes",
        what: "written with Aya, from kernel to userspace.",
      },
      {
        slug: "bumper",
        project: "Bumper",
        lead: "A memory allocator",
        what: "written from scratch.",
      },
    ],
  },
};
