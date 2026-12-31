interface Point {
  title: string;
  body: string;
}

export interface SystemNode {
  id: string;
  col: number;
  row: number;
  title: string;
  lines: string[];
  icon?: string;
  external?: boolean;
}

export interface SystemEdge {
  from: string;
  to: string;
  label: string;
  both?: boolean;
  shift?: number;
  startDy?: number;
  endDy?: number;
}

export interface SystemDesign {
  zones: { label: string; col: number; row: number; rows: number }[];
  nodes: SystemNode[];
  edges: SystemEdge[];
  note: string;
}

export interface CaseStudy {
  subtitle: string;
  problem: string;
  notes: Point[];
  targets: { value: string; label: string }[];
  system: SystemDesign;
  operations: SystemDesign;
  stack: { name: string; why: string }[];
  decisions: (Point & { cost: string })[];
  flow: Point[];
}

export const caseStudies: Record<string, CaseStudy> = {
  kprobe: {
    subtitle:
      "A black box recorder for Linux servers. When something fails, it shows what the machine was doing underneath your code, and what caused what.",
    problem:
      "Logs and traces only show what the code chooses to report. When a request times out because the operating system paused it, nothing in the application ever writes that down.",
    notes: [
      {
        title: "The evidence is gone",
        body: "By the time someone investigates, the memory spike or the stalled disk write has passed. There is nothing left to look at.",
      },
      {
        title: "Timestamps do not line up",
        body: "Six services write six logs on their own clocks. Putting one request back together is slow and full of guesses.",
      },
      {
        title: "The cause is below the code",
        body: "A busy CPU, memory pressure or a resent network packet all look like the same thing from inside the app: it was slow.",
      },
      {
        title: "Fixes become guesses",
        body: "Without a confirmed cause, the usual answer is a longer timeout or another retry, and the failure comes back.",
      },
    ],
    targets: [
      { value: "1M+", label: "kernel events a second on one machine" },
      { value: "<2%", label: "extra CPU used while recording" },
      { value: "<1s", label: "from an event to its place in the graph" },
      { value: "0", label: "lines of application code to change" },
    ],
    system: {
      zones: [
        { label: "Every Linux node", col: 0, row: 0, rows: 3 },
        { label: "Durable pipeline", col: 1, row: 0, rows: 3 },
        { label: "Analysis and storage", col: 2, row: 0, rows: 3 },
        { label: "Serving", col: 3, row: 0, rows: 3 },
      ],
      nodes: [
        {
          id: "apps",
          col: 0,
          row: 0,
          title: "Your services",
          lines: ["Any language", "Left unchanged"],
          external: true,
        },
        {
          id: "hooks",
          col: 0,
          row: 1,
          title: "Kernel hooks",
          lines: ["Bounded ring buffers,", "drops counted"],
          icon: "eBPF",
        },
        {
          id: "agent",
          col: 0,
          row: 2,
          title: "Probe agent",
          lines: ["Bounded queue and", "local disk spool"],
          icon: "Rust",
        },
        {
          id: "otel",
          col: 1,
          row: 0,
          title: "OpenTelemetry",
          lines: ["Spans with request", "and trace IDs"],
          icon: "OpenTelemetry",
          external: true,
        },
        {
          id: "kafka",
          col: 1,
          row: 1,
          title: "Kafka",
          lines: ["Versioned topics and", "a dead letter queue"],
          icon: "Kafka",
        },
        {
          id: "vector",
          col: 1,
          row: 2,
          title: "Vector",
          lines: ["Validates and", "enriches events"],
          icon: "Vector",
        },
        {
          id: "clickhouse",
          col: 2,
          row: 0,
          title: "ClickHouse",
          lines: ["Idempotent writes,", "the source of truth"],
          icon: "ClickHouse",
        },
        {
          id: "engine",
          col: 2,
          row: 1,
          title: "Causal engine",
          lines: ["Correlates events", "and links causes"],
          icon: "Go",
        },
        {
          id: "neo4j",
          col: 2,
          row: 2,
          title: "Neo4j",
          lines: ["Causal graph, can", "be rebuilt"],
          icon: "Neo4j",
        },
        {
          id: "console",
          col: 3,
          row: 0,
          title: "Console",
          lines: ["Causal graph (D3)", "Timeline (ECharts)"],
          icon: "ReactJS",
        },
        {
          id: "api",
          col: 3,
          row: 1,
          title: "API gateway",
          lines: ["Auth, rate limits,", "live fan-out"],
          icon: "Go",
        },
        {
          id: "ops",
          col: 3,
          row: 2,
          title: "Prometheus, Grafana",
          lines: ["Loss, lag and", "probe overhead"],
          icon: "Prometheus",
        },
      ],
      edges: [
        { from: "apps", to: "hooks", label: "syscalls" },
        { from: "hooks", to: "agent", label: "ring buffer" },
        { from: "agent", to: "kafka", label: "raw" },
        { from: "otel", to: "kafka", label: "spans" },
        { from: "kafka", to: "vector", label: "enrich", both: true },
        { from: "kafka", to: "engine", label: "enriched" },
        { from: "kafka", to: "clickhouse", label: "store" },
        { from: "engine", to: "neo4j", label: "project" },
        { from: "engine", to: "api", label: "live" },
        { from: "clickhouse", to: "api", label: "events" },
        { from: "neo4j", to: "api", label: "graph" },
        { from: "api", to: "console", label: "WebSocket" },
        { from: "api", to: "ops", label: "metrics" },
      ],
      note: "Kafka is the durable boundary and ClickHouse is the source of truth. Offsets are committed only after a write is confirmed, and the graph can be rebuilt at any time.",
    },
    operations: {
      zones: [
        { label: "Build and release", col: 0, row: 0, rows: 3 },
        { label: "Kubernetes cluster", col: 1, row: 0, rows: 4 },
        { label: "Observability", col: 2, row: 0, rows: 4 },
      ],
      nodes: [
        {
          id: "repo",
          col: 0,
          row: 0,
          title: "GitHub repository",
          lines: ["One Go and Rust", "monorepo"],
          icon: "GitHub",
        },
        {
          id: "ci",
          col: 0,
          row: 1,
          title: "GitHub Actions",
          lines: ["Race tests, coverage,", "contract checks"],
          icon: "GitHub Actions",
        },
        {
          id: "chart",
          col: 0,
          row: 2,
          title: "Images and Helm chart",
          lines: ["One install for", "the whole system"],
          icon: "Helm",
        },
        {
          id: "probes",
          col: 1,
          row: 0,
          title: "Probe DaemonSet",
          lines: ["One agent on", "every node"],
          icon: "eBPF",
        },
        {
          id: "apps",
          col: 1,
          row: 1,
          title: "Deployments",
          lines: ["Engine, API and", "console"],
          icon: "Kubernetes",
        },
        {
          id: "state",
          col: 1,
          row: 2,
          title: "Stateful services",
          lines: ["Kafka, ClickHouse,", "Neo4j, with backups"],
          icon: "Kubernetes",
        },
        {
          id: "secrets",
          col: 1,
          row: 3,
          title: "Security",
          lines: ["Managed secrets and", "mutual TLS"],
          icon: "Kubernetes",
        },
        {
          id: "alerts",
          col: 2,
          row: 0,
          title: "Alerts and runbooks",
          lines: ["For anything that", "risks data loss"],
          icon: "Prometheus",
        },
        {
          id: "prometheus",
          col: 2,
          row: 1,
          title: "Prometheus",
          lines: ["Throughput, loss", "and saturation"],
          icon: "Prometheus",
        },
        {
          id: "grafana",
          col: 2,
          row: 2,
          title: "Grafana",
          lines: ["Pipeline health", "dashboards"],
          icon: "Grafana",
        },
        {
          id: "jaeger",
          col: 2,
          row: 3,
          title: "Jaeger",
          lines: ["Traces across the", "services"],
          icon: "Jaeger",
        },
      ],
      edges: [
        { from: "repo", to: "ci", label: "push" },
        { from: "ci", to: "chart", label: "release" },
        { from: "chart", to: "apps", label: "install", shift: -18 },
        { from: "probes", to: "apps", label: "events" },
        { from: "apps", to: "state", label: "read, write" },
        { from: "apps", to: "prometheus", label: "metrics" },
        { from: "prometheus", to: "alerts", label: "alerts" },
        { from: "prometheus", to: "grafana", label: "query" },
        { from: "apps", to: "jaeger", label: "traces", shift: 18 },
      ],
      note: "One Helm install deploys the probe to every node and the rest as ordinary deployments, with health-based rollback.",
    },
    stack: [
      {
        name: "eBPF",
        why: "Runs small, verified programs inside the kernel, so nothing in the application has to change.",
      },
      {
        name: "Rust",
        why: "Kernel and user code in one memory-safe language, with no C to maintain.",
      },
      {
        name: "Aya",
        why: "Compiles Rust straight to eBPF bytecode and shares event types between both sides.",
      },
      {
        name: "Kafka",
        why: "Carries raw and enriched events, and holds them while a slower consumer catches up.",
      },
      {
        name: "Vector",
        why: "Parses the raw event stream and publishes it back ready to use.",
      },
      {
        name: "Go",
        why: "The causal engine and the API, with simple concurrency.",
      },
      {
        name: "ClickHouse",
        why: "Stores billions of timestamped rows cheaply and scans a time range fast.",
      },
      {
        name: "Neo4j",
        why: "Cause and effect is a chain, and a graph database follows chains in one query.",
      },
      {
        name: "gRPC",
        why: "A typed contract for querying events and the graph.",
      },
      {
        name: "WebSockets",
        why: "Pushes new events to the console as they happen.",
      },
      {
        name: "ReactJS",
        why: "The console: search an incident, then drill into it, with ECharts for the timeline.",
      },
      {
        name: "TypeScript",
        why: "Types the console against the generated API client.",
      },
      {
        name: "D3.js",
        why: "A custom causal graph, coloured by how much delay each step added.",
      },
      {
        name: "Prometheus",
        why: "A recorder has to know when it is dropping events.",
      },
      {
        name: "Grafana",
        why: "One place to watch the health of the pipeline.",
      },
      {
        name: "Docker",
        why: "Kafka, ClickHouse, Neo4j and the rest start together locally.",
      },
      {
        name: "Jaeger",
        why: "A trace viewer in the local stack, ready to receive OpenTelemetry.",
      },
      {
        name: "GitHub Actions",
        why: "Race tests, coverage, the Linux probe build and contract checks on every change.",
      },
      {
        name: "Kubernetes",
        why: "The probe runs as a DaemonSet on every node, everything else as deployments.",
      },
      {
        name: "Helm",
        why: "One install deploys the whole system into a cluster.",
      },
    ],
    decisions: [
      {
        title: "Watch from the kernel",
        body: "No SDK, no library and no redeploy. The same probe sees every process on the machine, including ones you did not write.",
        cost: "Linux only, and it needs elevated privileges to load.",
      },
      {
        title: "Drop events before slowing the machine",
        body: "Events pass through fixed-size ring buffers. If the reader falls behind, they are dropped and counted instead of blocking the kernel.",
        cost: "Under extreme load the record can have gaps, so the gaps are reported.",
      },
      {
        title: "One source of truth",
        body: "ClickHouse holds the history. The graph and live stream are built from it and can lag or be rebuilt without losing data.",
        cost: "The graph can be a little behind the events.",
      },
      {
        title: "No distributed transaction",
        body: "Progress in Kafka only moves on once ClickHouse confirms the write, and writes are safe to repeat.",
        cost: "Every event needs a stable ID so duplicates can be removed.",
      },
    ],
    flow: [
      {
        title: "A request is made",
        body: "Your service handles it as usual. It has no idea it is being recorded.",
      },
      {
        title: "The kernel reports it",
        body: "Probes note each send, read, write and pause with a nanosecond timestamp and process ID.",
      },
      {
        title: "Context is added",
        body: "Events are matched to the request and trace they belong to, so a system call becomes a step in a checkout.",
      },
      {
        title: "Causes are linked",
        body: "Events close in time that share a resource are connected, only where one plausibly delayed the next.",
      },
      {
        title: "You follow the chain",
        body: "Start at the failed request and walk back to the pause or spike that started it.",
      },
    ],
  },
  esx: {
    subtitle:
      "A working stock exchange built from scratch. It takes buy and sell orders, matches them, and makes sure money and shares really change hands.",
    problem:
      "Trading apps show a button. What happens after you press it, matching a buyer with a seller and moving cash and shares safely, is the hard part that few people get to build.",
    notes: [
      {
        title: "Fairness is a rule",
        body: "The best price must go first, and at the same price the earlier order wins. Every time, with no exceptions.",
      },
      {
        title: "Nobody may bounce",
        body: "A trade with a buyer who cannot pay, or a seller who has no shares, should never be able to happen.",
      },
      {
        title: "Half a trade is worse than none",
        body: "If cash moves and shares do not, someone has lost money. Both legs have to succeed or fail together.",
      },
      {
        title: "Every paisa accounted for",
        body: "The books have to balance after every trade, and be provable later.",
      },
    ],
    targets: [
      { value: "20k", label: "orders a second through the gateway" },
      { value: "<10ms", label: "from order to fill, 99 times in 100" },
      { value: "0", label: "mismatches between ledger and balances" },
      { value: "8", label: "services, each with its own job" },
    ],
    system: {
      zones: [
        { label: "Clients", col: 0, row: 1, rows: 3 },
        { label: "Edge and state", col: 1, row: 1, rows: 2 },
        { label: "Pre-trade and match", col: 2, row: 0, rows: 4 },
        { label: "After the trade", col: 3, row: 0, rows: 3 },
      ],
      nodes: [
        {
          id: "clients",
          col: 0,
          row: 1,
          title: "Participants",
          lines: ["Brokers, traders,", "algorithms"],
          external: true,
        },
        {
          id: "terminal",
          col: 0,
          row: 3,
          title: "Trading terminal",
          lines: ["Next.js with", "TradingView charts"],
          icon: "Next.js",
        },
        {
          id: "gateway",
          col: 1,
          row: 1,
          title: "Order gateway",
          lines: ["FIX 4.2 and REST", "Validates every order"],
          icon: "Go",
        },
        {
          id: "redis",
          col: 1,
          row: 2,
          title: "Redis",
          lines: ["Order books and", "collateral locks"],
          icon: "Redis",
        },
        {
          id: "registry",
          col: 2,
          row: 0,
          title: "Participant registry",
          lines: ["API keys and accounts"],
          icon: "Go",
        },
        {
          id: "risk",
          col: 2,
          row: 1,
          title: "Risk engine",
          lines: ["Locks cash or shares", "before matching"],
          icon: "Go",
        },
        {
          id: "matching",
          col: 2,
          row: 2,
          title: "Matching engine",
          lines: ["Price, then time", "Circuit breaker"],
          icon: "Go",
        },
        {
          id: "market",
          col: 2,
          row: 3,
          title: "Market data feed",
          lines: ["WebSocket channels"],
          icon: "Go",
        },
        {
          id: "clearing",
          col: 3,
          row: 2,
          title: "Clearing house",
          lines: ["Stands between buyer", "and seller"],
          icon: "Go",
        },
        {
          id: "settlement",
          col: 3,
          row: 1,
          title: "Settlement engine",
          lines: ["Cash and shares move", "in one transaction"],
          icon: "PostgreSQL",
        },
        {
          id: "ledger",
          col: 3,
          row: 0,
          title: "Ledger service",
          lines: ["Double-entry journal"],
          icon: "PostgreSQL",
        },
      ],
      edges: [
        { from: "clients", to: "gateway", label: "order" },
        { from: "gateway", to: "registry", label: "auth" },
        { from: "gateway", to: "risk", label: "lock" },
        {
          from: "gateway",
          to: "matching",
          label: "match",
          endDy: -18,
          shift: 24,
        },
        {
          from: "matching",
          to: "redis",
          label: "book",
          startDy: 20,
          endDy: 20,
        },
        {
          from: "risk",
          to: "redis",
          label: "locks",
          startDy: 20,
          endDy: -20,
          shift: -24,
        },
        { from: "matching", to: "risk", label: "release" },
        { from: "matching", to: "market", label: "trade.executed" },
        { from: "matching", to: "clearing", label: "executed" },
        { from: "clearing", to: "settlement", label: "trade.cleared" },
        { from: "settlement", to: "ledger", label: "trade.settled" },
        { from: "market", to: "terminal", label: "WebSocket" },
      ],
      note: "Checks before a match are synchronous gRPC calls. Everything after it travels as Kafka events, with dead letter topics for failures, and each service owns its own database.",
    },
    operations: {
      zones: [
        { label: "Continuous integration", col: 0, row: 0, rows: 3 },
        { label: "Infrastructure and GitOps", col: 1, row: 0, rows: 3 },
        { label: "AWS", col: 2, row: 0, rows: 2 },
        { label: "Observability", col: 3, row: 0, rows: 3 },
      ],
      nodes: [
        {
          id: "repo",
          col: 0,
          row: 0,
          title: "GitHub repository",
          lines: ["Go workspace and", "the web app"],
          icon: "GitHub",
        },
        {
          id: "ci",
          col: 0,
          row: 1,
          title: "GitHub Actions",
          lines: ["Tests and k6", "load tests"],
          icon: "GitHub Actions",
        },
        {
          id: "images",
          col: 0,
          row: 2,
          title: "Service images",
          lines: ["Eight multi-stage", "Dockerfiles"],
          icon: "Docker",
        },
        {
          id: "terraform",
          col: 1,
          row: 0,
          title: "Terraform",
          lines: ["Cluster, databases,", "queues and cache"],
          icon: "Terraform",
        },
        {
          id: "argocd",
          col: 1,
          row: 1,
          title: "ArgoCD",
          lines: ["Keeps the cluster", "matching Git"],
          icon: "ArgoCD",
        },
        {
          id: "helm",
          col: 1,
          row: 2,
          title: "Helm charts",
          lines: ["One per service,", "with image tags"],
          icon: "Helm",
        },
        {
          id: "managed",
          col: 2,
          row: 0,
          title: "Managed data",
          lines: ["RDS, MSK and", "ElastiCache"],
          icon: "AWS",
        },
        {
          id: "eks",
          col: 2,
          row: 1,
          title: "EKS",
          lines: ["Eight services, each", "scaled on its own"],
          icon: "Kubernetes",
        },
        {
          id: "jaeger",
          col: 3,
          row: 0,
          title: "Jaeger",
          lines: ["OpenTelemetry traces", "across services"],
          icon: "Jaeger",
        },
        {
          id: "prometheus",
          col: 3,
          row: 1,
          title: "Prometheus",
          lines: ["Latency, throughput", "and errors"],
          icon: "Prometheus",
        },
        {
          id: "grafana",
          col: 3,
          row: 2,
          title: "Grafana",
          lines: ["Exchange dashboards"],
          icon: "Grafana",
        },
      ],
      edges: [
        { from: "repo", to: "ci", label: "push" },
        { from: "ci", to: "images", label: "build" },
        { from: "images", to: "helm", label: "tags" },
        { from: "argocd", to: "helm", label: "reads" },
        { from: "argocd", to: "eks", label: "sync" },
        { from: "terraform", to: "managed", label: "provisions" },
        { from: "eks", to: "managed", label: "data" },
        { from: "eks", to: "prometheus", label: "metrics" },
        { from: "eks", to: "jaeger", label: "traces", shift: 20 },
        { from: "prometheus", to: "grafana", label: "query" },
      ],
      note: "Terraform creates the AWS resources, GitHub Actions builds each service, and ArgoCD rolls it out to EKS. Docker Compose runs the data services locally.",
    },
    stack: [
      {
        name: "Go",
        why: "Low, predictable latency and cheap concurrency for eight services.",
      },
      {
        name: "Gin",
        why: "The HTTP side: order entry, accounts and the ledger.",
      },
      {
        name: "gRPC",
        why: "Pre-trade checks must answer before the order moves.",
      },
      {
        name: "Protocol Buffers",
        why: "One typed contract shared by the services.",
      },
      {
        name: "Kafka",
        why: "Carries each trade from matching through clearing and settlement.",
      },
      {
        name: "PostgreSQL",
        why: "Real transactions, which settlement cannot do without.",
      },
      {
        name: "Redis",
        why: "Sorted sets keep each order book in price order with fast inserts.",
      },
      {
        name: "WebSockets",
        why: "Prices are pushed to watchers the moment a trade happens.",
      },
      { name: "Next.js", why: "The trading terminal in the browser." },
      {
        name: "Docker",
        why: "Postgres, Redis and Kafka start with one command.",
      },
      {
        name: "Prometheus",
        why: "Latency, throughput and error metrics from every service.",
      },
      { name: "Grafana", why: "Dashboards for the health of the exchange." },
      { name: "Jaeger", why: "Follows one order across the services." },
      {
        name: "OpenTelemetry",
        why: "One tracing standard across every service.",
      },
      {
        name: "Kubernetes",
        why: "Runs and scales each service on its own, on EKS.",
      },
      { name: "Helm", why: "Packages each service for repeatable releases." },
      { name: "ArgoCD", why: "Keeps the cluster matching what is in Git." },
      {
        name: "AWS",
        why: "EKS, RDS, MSK and ElastiCache, so data services are managed.",
      },
      {
        name: "Terraform",
        why: "The cloud setup is written down and repeatable.",
      },
      { name: "GitHub Actions", why: "Every change is tested and built." },
      {
        name: "k6",
        why: "Load tests that hold the matching latency to account.",
      },
    ],
    decisions: [
      {
        title: "Check collateral before matching",
        body: "Cash or shares are locked before an order reaches the book, so nothing can trade without the means to settle it.",
        cost: "Every order waits for one more network call.",
      },
      {
        title: "Put a central counterparty in the middle",
        body: "The clearing house becomes the buyer to every seller and the seller to every buyer, as real exchanges do.",
        cost: "It is one more step, and it must never lose a trade.",
      },
      {
        title: "Settle both sides at once",
        body: "Cash and shares for buyer and seller move in a single database transaction, so a trade cannot half settle.",
        cost: "Both accounts have to live where one transaction can reach them.",
      },
      {
        title: "Money as whole numbers",
        body: "Every amount is stored in paise as an integer. There is no floating point anywhere near a balance.",
        cost: "Every screen has to convert for display.",
      },
    ],
    flow: [
      {
        title: "An order arrives",
        body: "The gateway reads FIX or REST, checks the format and finds out who is asking.",
      },
      {
        title: "Collateral is locked",
        body: "A buyer's cash or a seller's shares are set aside, or the order is refused.",
      },
      {
        title: "It meets the book",
        body: "It trades against the best resting price, earliest first, or waits its turn.",
      },
      {
        title: "The trade is guaranteed",
        body: "Clearing steps between the two sides so neither carries the other's risk.",
      },
      {
        title: "Assets move and are recorded",
        body: "Settlement swaps cash for shares at once, and the ledger writes both sides.",
      },
    ],
  },
  provenance: {
    subtitle:
      "Turns a pile of invoices into a plastic waste report a company can defend. Software reads them, and a person approves every number.",
    problem:
      "Indian companies must report how much plastic packaging they put on the market. The data is buried in hundreds of invoices and certificates, and is usually retyped into spreadsheets by hand.",
    notes: [
      {
        title: "Slow manual work",
        body: "Someone types line items one by one and guesses which plastic each one is.",
      },
      {
        title: "Trade names hide the material",
        body: "An invoice says a brand or grade name, not PET or HDPE, so it has to be interpreted.",
      },
      {
        title: "No trail for auditors",
        body: "When asked where a total came from, nobody can point to the document and line.",
      },
      {
        title: "Numbers drift after filing",
        body: "A late invoice can quietly change a figure that has already been submitted.",
      },
    ],
    targets: [
      { value: "90%+", label: "of lines given the right material first time" },
      { value: "<15s", label: "to read and classify an invoice" },
      { value: "100%", label: "of totals traceable to a document line" },
      { value: "₹0", label: "spent on paid model APIs" },
    ],
    system: {
      zones: [
        { label: "Browser", col: 0, row: 0, rows: 2 },
        { label: "Backend and data", col: 1, row: 0, rows: 3 },
        { label: "Python services", col: 2, row: 0, rows: 3 },
        { label: "Local models", col: 3, row: 1, rows: 2 },
      ],
      nodes: [
        {
          id: "auth",
          col: 0,
          row: 0,
          title: "Supabase Auth",
          lines: ["Email, Google,", "Microsoft"],
          icon: "Supabase",
          external: true,
        },
        {
          id: "web",
          col: 0,
          row: 1,
          title: "Web app",
          lines: ["Upload, review, file", "Never writes directly"],
          icon: "ReactJS",
        },
        {
          id: "redis",
          col: 1,
          row: 0,
          title: "Redis queue",
          lines: ["BullMQ, one job", "per document"],
          icon: "Redis",
        },
        {
          id: "backend",
          col: 1,
          row: 1,
          title: "Backend API",
          lines: ["The only writer", "Trace chat uses Ollama"],
          icon: "Express.js",
        },
        {
          id: "supabase",
          col: 1,
          row: 2,
          title: "Postgres and storage",
          lines: ["Row-level security", "Private file bucket"],
          icon: "PostgreSQL",
        },
        {
          id: "ocr",
          col: 2,
          row: 0,
          title: "OCR service",
          lines: ["PDF or photo to", "line items"],
          icon: "PaddleOCR",
        },
        {
          id: "classify",
          col: 2,
          row: 1,
          title: "Material classifier",
          lines: ["Suggests material", "with confidence"],
          icon: "FastAPI",
        },
        {
          id: "research",
          col: 2,
          row: 2,
          title: "Regulatory research",
          lines: ["Answers with the", "passages it used"],
          icon: "FastAPI",
        },
        {
          id: "ollama",
          col: 3,
          row: 1,
          title: "Ollama",
          lines: ["llama3.2:3b", "Runs locally"],
          icon: "Ollama",
        },
        {
          id: "qdrant",
          col: 3,
          row: 2,
          title: "Qdrant",
          lines: ["Trade names and", "official documents"],
          icon: "Qdrant",
        },
      ],
      edges: [
        { from: "web", to: "auth", label: "sign in" },
        { from: "web", to: "backend", label: "HTTPS" },
        { from: "backend", to: "redis", label: "job" },
        { from: "backend", to: "supabase", label: "read, write" },
        { from: "backend", to: "ocr", label: "file", shift: -18 },
        { from: "backend", to: "classify", label: "each line" },
        { from: "backend", to: "research", label: "question", shift: -18 },
        {
          from: "classify",
          to: "supabase",
          label: "names",
          shift: 32,
          startDy: 22,
        },
        { from: "classify", to: "ollama", label: "pick" },
        { from: "classify", to: "qdrant", label: "match", shift: 24 },
        { from: "research", to: "ollama", label: "answer", shift: -24 },
        { from: "research", to: "qdrant", label: "search" },
      ],
      note: "Models only suggest, and nothing counts until a person approves it.",
    },
    operations: {
      zones: [
        { label: "Build", col: 0, row: 0, rows: 3 },
        { label: "Release", col: 1, row: 0, rows: 3 },
        { label: "Kubernetes cluster", col: 2, row: 0, rows: 3 },
        { label: "Observability", col: 3, row: 0, rows: 5 },
      ],
      nodes: [
        {
          id: "repo",
          col: 0,
          row: 0,
          title: "GitHub repository",
          lines: ["Pull requests", "and main"],
          icon: "GitHub",
        },
        {
          id: "ci",
          col: 0,
          row: 1,
          title: "CI",
          lines: ["Unit and end-to-end", "tests, Helm lint"],
          icon: "GitHub Actions",
        },
        {
          id: "build",
          col: 0,
          row: 2,
          title: "Image workflow",
          lines: ["amd64 and arm64", "for each service"],
          icon: "Docker",
        },
        {
          id: "argocd",
          col: 1,
          row: 0,
          title: "ArgoCD",
          lines: ["App of apps with", "sync waves"],
          icon: "ArgoCD",
        },
        {
          id: "chart",
          col: 1,
          row: 1,
          title: "Helm chart",
          lines: ["Image tags committed", "by the workflow"],
          icon: "Helm",
        },
        {
          id: "ghcr",
          col: 1,
          row: 2,
          title: "GHCR",
          lines: ["Container registry"],
          icon: "GitHub",
        },
        {
          id: "sentry",
          col: 1,
          row: 3,
          title: "Sentry",
          lines: ["Errors from web,", "API and worker"],
          icon: "Sentry",
          external: true,
        },
        {
          id: "ingress",
          col: 2,
          row: 0,
          title: "NGINX Ingress",
          lines: ["One host, with", "rate limits"],
          icon: "NGINX",
        },
        {
          id: "apps",
          col: 2,
          row: 1,
          title: "App deployments",
          lines: ["Web, API, worker and", "three Python services"],
          icon: "Kubernetes",
        },
        {
          id: "state",
          col: 2,
          row: 2,
          title: "Stateful sets and jobs",
          lines: ["Redis, Qdrant, Ollama,", "model pull and ingest"],
          icon: "Kubernetes",
        },
        {
          id: "terraform",
          col: 2,
          row: 3,
          title: "Terraform",
          lines: ["Cloud cluster, DNS", "and secrets"],
          icon: "Terraform",
        },
        {
          id: "alerts",
          col: 3,
          row: 0,
          title: "Alertmanager",
          lines: ["Sends alerts by", "email"],
          icon: "Prometheus",
        },
        {
          id: "prometheus",
          col: 3,
          row: 1,
          title: "Prometheus",
          lines: ["Service monitors and", "13 alert rules"],
          icon: "Prometheus",
        },
        {
          id: "grafana",
          col: 3,
          row: 2,
          title: "Grafana",
          lines: ["Five dashboards"],
          icon: "Grafana",
        },
        {
          id: "loki",
          col: 3,
          row: 3,
          title: "Loki and Alloy",
          lines: ["Collects and stores", "pod logs"],
          icon: "Loki",
        },
        {
          id: "tempo",
          col: 3,
          row: 4,
          title: "Tempo",
          lines: ["OpenTelemetry", "traces"],
          icon: "OpenTelemetry",
        },
      ],
      edges: [
        { from: "repo", to: "ci", label: "push" },
        { from: "ci", to: "build", label: "passes" },
        { from: "build", to: "ghcr", label: "push" },
        { from: "build", to: "chart", label: "tags" },
        { from: "argocd", to: "chart", label: "reads" },
        { from: "argocd", to: "apps", label: "sync", shift: -20 },
        { from: "ghcr", to: "apps", label: "pull", shift: 18 },
        { from: "ingress", to: "apps", label: "routes" },
        { from: "apps", to: "state", label: "uses" },
        { from: "terraform", to: "state", label: "provisions" },
        { from: "apps", to: "prometheus", label: "metrics" },
        { from: "apps", to: "loki", label: "logs", shift: 20 },
        { from: "apps", to: "sentry", label: "errors", shift: -18 },
        { from: "apps", to: "tempo", label: "traces", shift: -22 },
        { from: "prometheus", to: "alerts", label: "alerts" },
        { from: "prometheus", to: "grafana", label: "query" },
        { from: "loki", to: "grafana", label: "logs" },
      ],
      note: "Terraform builds the cloud cluster, and ArgoCD installs the app and the monitoring stack from the repository. Docker Compose runs the same services locally.",
    },
    stack: [
      {
        name: "ReactJS",
        why: "A review screen that puts each line beside its source document.",
      },
      {
        name: "Node.js",
        why: "One API that authenticates, enforces the rules and writes the data.",
      },
      {
        name: "Express.js",
        why: "Small and well understood, which suits a single gateway.",
      },
      {
        name: "BullMQ",
        why: "One job per document, with retries, so a restart loses nothing.",
      },
      { name: "Redis", why: "Holds the queue and caches slow answers." },
      {
        name: "Python",
        why: "The reading and classification work, where those libraries are.",
      },
      {
        name: "FastAPI",
        why: "Three small services for OCR, classification and research.",
      },
      {
        name: "PaddleOCR",
        why: "Reads scanned invoices and their tables without a paid service.",
      },
      {
        name: "Qdrant",
        why: "Finds the closest known trade name, even when spelled differently.",
      },
      {
        name: "Ollama",
        why: "A small local model, so invoices are never sent to a model API.",
      },
      {
        name: "Supabase",
        why: "Postgres, file storage and sign-in in one place, with row-level security.",
      },
      { name: "Docker", why: "The services start together with one command." },
      {
        name: "Kubernetes",
        why: "A second way to run it all, packaged with Helm.",
      },
      {
        name: "ArgoCD",
        why: "Keeps the cluster matching what is in the repository.",
      },
      {
        name: "Prometheus",
        why: "Each service reports its own health and timings.",
      },
      { name: "Grafana", why: "Dashboards for the whole system." },
      {
        name: "Helm",
        why: "One chart holds every workload, with separate values for local and GitOps.",
      },
      {
        name: "NGINX",
        why: "The ingress: one host in front of the services, with rate limits.",
      },
      {
        name: "Loki",
        why: "Stores pod logs collected by Alloy, searchable from Grafana.",
      },
      {
        name: "GitHub Actions",
        why: "Tests every change, then builds multi-architecture images.",
      },
      {
        name: "Sentry",
        why: "Collects errors from the web app, API and worker.",
      },
      { name: "Playwright", why: "An end-to-end test from sign-up to export." },
      { name: "pytest", why: "Tests the three Python services." },
      {
        name: "Terraform",
        why: "Creates the cloud cluster and services the chart is deployed onto.",
      },
      {
        name: "OpenTelemetry",
        why: "Traces a document across services, stored in Tempo.",
      },
    ],
    decisions: [
      {
        title: "The model suggests, a person decides",
        body: "Every line is approved, corrected or excluded by someone, and the decision records who and when.",
        cost: "Review takes human time, so it has to be quick to do.",
      },
      {
        title: "A small local model",
        body: "A company's own trade names are matched first and skip the model altogether. The model only handles the rest.",
        cost: "A 3B model is less capable than a large hosted one.",
      },
      {
        title: "Signed off means frozen",
        body: "Finalising a year stores a snapshot. Later documents are flagged instead of quietly changing filed numbers.",
        cost: "A correction means reopening the year.",
      },
      {
        title: "Only the backend writes",
        body: "The browser can read its own rows and nothing more, so business rules cannot be skipped.",
        cost: "Even small updates go through the API.",
      },
    ],
    flow: [
      {
        title: "A document is uploaded",
        body: "It is fingerprinted first, so the same file can never be counted twice.",
      },
      {
        title: "It is read",
        body: "Digital PDFs are read directly, scans go through OCR, and weights become kilograms.",
      },
      {
        title: "Materials are suggested",
        body: "Known names match instantly. Others are searched for and judged by the local model.",
      },
      {
        title: "A person reviews",
        body: "Each line is checked beside the source, then approved, corrected or excluded.",
      },
      {
        title: "The year is filed",
        body: "Approved lines are totalled, checked for gaps and frozen as a signed-off report.",
      },
    ],
  },
  hatch: {
    subtitle:
      "Deploys your app from GitHub into your own AWS account, with a spending limit it cannot pass and a clean way to remove everything.",
    problem:
      "AWS is cheap and capable, but it is easy to leave something running and get a large bill. That happened to me while building the first version, and coding agents now make it easier to do.",
    notes: [
      {
        title: "Permissions are not prices",
        body: "AWS access controls which actions are allowed, not what they will cost.",
      },
      {
        title: "Bills arrive late",
        body: "Budget alerts warn after the money is spent, and they cannot stop anything.",
      },
      {
        title: "Things get forgotten",
        body: "A demo or test environment keeps running long after anyone needs it.",
      },
      {
        title: "Agents act quickly",
        body: "A written instruction to be careful is only advice, and it stops mattering when the agent stops.",
      },
    ],
    targets: [
      { value: "<3min", label: "from git push to a live HTTPS address" },
      { value: "$0", label: "cost while an app sits idle" },
      { value: "<10min", label: "to connect a new AWS account" },
      { value: "100%", label: "of created resources removed on teardown" },
    ],
    system: {
      zones: [
        { label: "Clients", col: 0, row: 0, rows: 3 },
        { label: "Control plane", col: 1, row: 0, rows: 3 },
        { label: "Jobs", col: 2, row: 2, rows: 1 },
        { label: "Your AWS account", col: 3, row: 0, rows: 5 },
      ],
      nodes: [
        {
          id: "you",
          col: 0,
          row: 0,
          title: "You",
          lines: ["Web dashboard", "Live logs"],
          icon: "ReactJS",
          external: true,
        },
        {
          id: "agent",
          col: 0,
          row: 1,
          title: "Coding agent",
          lines: ["MCP or CLI", "Never holds AWS keys"],
          external: true,
        },
        {
          id: "github",
          col: 0,
          row: 2,
          title: "GitHub",
          lines: ["Sign-in and", "push webhooks"],
          icon: "GitHub",
          external: true,
        },
        {
          id: "gate",
          col: 1,
          row: 0,
          title: "The one gate",
          lines: ["Cost, spending cap,", "ledger and audit"],
          icon: "Go",
        },
        {
          id: "api",
          col: 1,
          row: 1,
          title: "Hatch API",
          lines: ["REST, MCP and", "the dashboard"],
          icon: "Gin",
        },
        {
          id: "postgres",
          col: 1,
          row: 2,
          title: "PostgreSQL",
          lines: ["Data, ledger, jobs", "(River) and logs"],
          icon: "PostgreSQL",
        },
        {
          id: "worker",
          col: 2,
          row: 2,
          title: "Worker",
          lines: ["Deploys, enforces,", "cleans up"],
          icon: "Go",
        },
        {
          id: "codebuild",
          col: 3,
          row: 0,
          title: "CodeBuild",
          lines: ["Builds in your account"],
          icon: "AWS",
        },
        {
          id: "ecr",
          col: 3,
          row: 1,
          title: "ECR",
          lines: ["Image registry"],
          icon: "AWS",
        },
        {
          id: "lambda",
          col: 3,
          row: 2,
          title: "Lambda",
          lines: ["Default runtime,", "nothing while idle"],
          icon: "AWS",
        },
        {
          id: "backstop",
          col: 3,
          row: 3,
          title: "Backstop",
          lines: ["Stops things if Hatch", "goes quiet"],
          icon: "AWS",
        },
        {
          id: "ecs",
          col: 3,
          row: 4,
          title: "ECS Fargate",
          lines: ["Opt-in always-on tier"],
          icon: "AWS",
        },
      ],
      edges: [
        { from: "you", to: "api", label: "HTTPS, SSE" },
        { from: "agent", to: "api", label: "token" },
        { from: "github", to: "api", label: "webhook" },
        { from: "api", to: "gate", label: "check" },
        { from: "api", to: "postgres", label: "job" },
        { from: "postgres", to: "worker", label: "claim" },
        { from: "worker", to: "codebuild", label: "build" },
        { from: "codebuild", to: "ecr", label: "push" },
        { from: "ecr", to: "lambda", label: "image" },
        { from: "worker", to: "lambda", label: "deploy" },
        { from: "worker", to: "backstop", label: "heartbeat" },
        { from: "backstop", to: "lambda", label: "stop" },
        { from: "worker", to: "ecs", label: "always-on", shift: 20 },
      ],
      note: "Every change goes through one gate. Builds and apps stay in your account, Lambda is the default, and the always-on tier on ECS Fargate is opt-in.",
    },
    operations: {
      zones: [
        { label: "Build", col: 0, row: 0, rows: 3 },
        { label: "Running Hatch", col: 1, row: 0, rows: 3 },
        { label: "Your AWS account", col: 2, row: 0, rows: 3 },
      ],
      nodes: [
        {
          id: "repo",
          col: 0,
          row: 0,
          title: "GitHub repository",
          lines: ["Go and the web app"],
          icon: "GitHub",
        },
        {
          id: "ci",
          col: 0,
          row: 1,
          title: "CI",
          lines: ["Lint, tests, CVE scan,", "template lint"],
          icon: "GitHub Actions",
        },
        {
          id: "image",
          col: 0,
          row: 2,
          title: "Hatch image",
          lines: ["One binary with the", "web app embedded"],
          icon: "Docker",
        },
        {
          id: "serve",
          col: 1,
          row: 0,
          title: "API tier",
          lines: ["No access to", "customer accounts"],
          icon: "Go",
        },
        {
          id: "worker",
          col: 1,
          row: 1,
          title: "Worker tier",
          lines: ["The only part that", "assumes your role"],
          icon: "Go",
        },
        {
          id: "migrate",
          col: 1,
          row: 2,
          title: "Migrations",
          lines: ["Versioned database", "schema"],
          icon: "PostgreSQL",
        },
        {
          id: "budget",
          col: 2,
          row: 0,
          title: "Budget and backstop",
          lines: ["Alerts, expiry and", "a last-line stop"],
          icon: "AWS",
        },
        {
          id: "base",
          col: 2,
          row: 1,
          title: "Base stack",
          lines: ["Roles, ECR, CodeBuild.", "No idle cost"],
          icon: "AWS",
        },
        {
          id: "always",
          col: 2,
          row: 2,
          title: "Always-on stack",
          lines: ["VPC, ECS cluster and", "load balancer"],
          icon: "AWS",
        },
      ],
      edges: [
        { from: "repo", to: "ci", label: "push" },
        { from: "ci", to: "image", label: "build" },
        { from: "image", to: "serve", label: "run" },
        { from: "worker", to: "base", label: "assume" },
        { from: "base", to: "budget", label: "guards" },
        { from: "base", to: "always", label: "opt-in" },
      ],
      note: "The API and the worker run as separate tiers with separate AWS identities. CloudFormation creates the stacks in your account, and everything is tagged and expires.",
    },
    stack: [
      {
        name: "Go",
        why: "One binary that serves the web app, the API and the job worker.",
      },
      { name: "Gin", why: "A small, fast router for the API and webhooks." },
      {
        name: "PostgreSQL",
        why: "Data, job queue and logs in one place, with no broker to run.",
      },
      {
        name: "River",
        why: "Retries and crash recovery for jobs stored in Postgres.",
      },
      {
        name: "ReactJS",
        why: "A dashboard that is built once and served by the Go program.",
      },
      { name: "TypeScript", why: "Types the dashboard end to end." },
      {
        name: "TanStack Query",
        why: "Keeps deployments and status fresh on screen.",
      },
      {
        name: "Docker",
        why: "Your app is described by its Dockerfile, and runs locally the same way.",
      },
      {
        name: "GitHub Actions",
        why: "Every change is tested before it can merge.",
      },
      {
        name: "AWS",
        why: "CodeBuild, ECR and Lambda in your account, with ECS Fargate for the always-on tier.",
      },
    ],
    decisions: [
      {
        title: "Your account, not mine",
        body: "Apps run in your AWS account through a limited role that can only touch what Hatch created.",
        cost: "Setup needs an AWS account and one CloudFormation step.",
      },
      {
        title: "One gate for every change",
        body: "Anything that creates, scales or removes goes through one place that checks cost and limits first.",
        cost: "Every new feature has to be expressed through that gate.",
      },
      {
        title: "Jobs live in Postgres",
        body: "A job is queued in the same transaction as the change that causes it, so one is never saved without the other.",
        cost: "At far larger scale a dedicated queue might be needed.",
      },
      {
        title: "A backstop that does not need Hatch",
        body: "A small function in your account stops resources when they expire or Hatch goes quiet. It stops and never deletes.",
        cost: "Stopped resources still need a final cleanup.",
      },
    ],
    flow: [
      {
        title: "You push code",
        body: "GitHub tells Hatch, which checks the message really came from GitHub.",
      },
      {
        title: "The cost is checked",
        body: "The change is priced and compared with your limit before anything exists.",
      },
      {
        title: "It is built in your account",
        body: "CodeBuild turns your Dockerfile into an image. Your code never runs on Hatch.",
      },
      {
        title: "It goes live",
        body: "The image runs on Lambda with an HTTPS address, and logs stream to your browser.",
      },
      {
        title: "It expires or is removed",
        body: "Teardown ends with a receipt of what was removed and what it cost.",
      },
    ],
  },
};
