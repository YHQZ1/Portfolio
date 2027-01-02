export interface Tool {
  name: string;
  group: string;
  logo: string;
  darkLogo?: string;
  category: string[];
}

export const toolsAndWorkflow: Tool[] = [
  {
    name: "VS Code",
    group: "Editors & IDEs",
    logo: "/skills/vscode.webp",
    category: ["Code Editing", "Extension Ecosystem", "Remote Development"],
  },
  {
    name: "Claude Code",
    group: "AI Coding",
    logo: "/skills/claude-code.webp",
    category: ["Agentic Coding", "CLI Workflow", "MCP & Subagents"],
  },
  {
    name: "Codex",
    group: "AI Coding",
    logo: "/skills/codex.webp",
    category: ["Agentic Coding", "Cloud Sandbox", "Parallel Tasks"],
  },
  {
    name: "Hermes Agent",
    group: "AI Coding",
    logo: "/skills/hermes-light.webp",
    darkLogo: "/skills/hermes-dark.webp",
    category: ["Agentic Coding", "Self-hosted Agent", "Tool Use"],
  },
  {
    name: "WebStorm",
    group: "Editors & IDEs",
    logo: "/skills/webstorm.webp",
    category: [
      "JS/TS Development",
      "Framework-aware Editing",
      "Integrated Debugging",
    ],
  },
  {
    name: "GoLand",
    group: "Editors & IDEs",
    logo: "/skills/goland.webp",
    category: ["Go Development", "Refactoring Tools", "Profiling & Debugging"],
  },
  {
    name: "IntelliJ IDEA",
    group: "Editors & IDEs",
    logo: "/skills/intellij.webp",
    category: [
      "JVM Development",
      "Smart Code Completion",
      "Build Tool Integration",
    ],
  },
  {
    name: "Jupyter Notebook",
    group: "Editors & IDEs",
    logo: "/skills/jupyter.webp",
    category: [
      "Interactive Computing",
      "Data Exploration",
      "ML Experimentation",
    ],
  },
  {
    name: "Postman",
    group: "API & Databases",
    logo: "/skills/postman.webp",
    category: [
      "API Testing",
      "Collections & Environments",
      "API Documentation",
    ],
  },
  {
    name: "Insomnia",
    group: "API & Databases",
    logo: "/skills/insomnia.webp",
    category: [
      "gRPC & GraphQL Client",
      "Request Debugging",
      "Lightweight API Client",
    ],
  },
  {
    name: "cURL",
    group: "API & Databases",
    logo: "/skills/curl-light.webp",
    darkLogo: "/skills/curl-dark.webp",
    category: ["HTTP Requests", "Network Debugging", "Command-line Tooling"],
  },
  {
    name: "DBeaver",
    group: "API & Databases",
    logo: "/skills/dbeaver.webp",
    category: ["Database GUI", "Query Execution", "Schema Visualization"],
  },
  {
    name: "Swagger UI",
    group: "API & Databases",
    logo: "/skills/swagger-light.webp",
    darkLogo: "/skills/swagger-dark.webp",
    category: [
      "API Documentation",
      "Interactive API Explorer",
      "OpenAPI Visualization",
    ],
  },
  {
    name: "Yarn",
    group: "Packaging & Build",
    logo: "/skills/yarn.webp",
    category: ["Package Management", "Lockfile Determinism", "Workspaces"],
  },
  {
    name: "Maven",
    group: "Packaging & Build",
    logo: "/skills/apachemaven.webp",
    category: ["Dependency Management", "Build Lifecycle", "Java Projects"],
  },
  {
    name: "pnpm",
    group: "Packaging & Build",
    logo: "/skills/pnpm.webp",
    category: [
      "Disk-efficient Installs",
      "Strict Dependency Isolation",
      "Monorepo Support",
    ],
  },
  {
    name: "Cargo",
    group: "Packaging & Build",
    logo: "/skills/cargo.webp",
    category: [
      "Rust Workspaces",
      "Dependency Management",
      "Build & Test Runner",
    ],
  },
  {
    name: "Turborepo",
    group: "Packaging & Build",
    logo: "/skills/turborepo.webp",
    category: [
      "Monorepo Architecture",
      "Task Orchestration",
      "Remote Build Caching",
    ],
  },
  {
    name: "GitHub",
    group: "Collaboration",
    logo: "/skills/github-light.webp",
    darkLogo: "/skills/github-dark.webp",
    category: [
      "Pull Request Workflow",
      "Code Review",
      "Open Source Collaboration",
    ],
  },
  {
    name: "Bitbucket",
    group: "Collaboration",
    logo: "/skills/bitbucket.webp",
    category: [
      "Version Control Hosting",
      "Bitbucket Pipelines",
      "Jira Integration",
    ],
  },
  {
    name: "Jira",
    group: "Collaboration",
    logo: "/skills/jira.webp",
    category: ["Issue Tracking", "Sprint Planning", "Agile Workflows"],
  },
  {
    name: "Confluence",
    group: "Collaboration",
    logo: "/skills/confluence.webp",
    category: ["Team Documentation", "Knowledge Base", "Technical Specs"],
  },
  {
    name: "Slack",
    group: "Collaboration",
    logo: "/skills/slack.webp",
    category: ["Team Communication", "Collaboration", "Developer Workflows"],
  },
  {
    name: "Obsidian",
    group: "Collaboration",
    logo: "/skills/obsidian.webp",
    category: ["Knowledge Management", "Note-taking", "Personal Wiki"],
  },
  {
    name: "Notion",
    group: "Collaboration",
    logo: "/skills/notion-light.webp",
    darkLogo: "/skills/notion-dark.webp",
    category: ["Documentation", "Project Planning", "Team Wikis"],
  },
];
