import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { caseStudies } from "./caseStudies";
import { getLogo } from "./logos";
import { projects } from "./projects";
import { skills } from "./skills";
import { toolsAndWorkflow } from "./tools";
import { skillGroups, toolGroups } from "./stackGroups";

const PUBLIC_DIR = join(process.cwd(), "public");

const localPaths = (values: (string | undefined)[]) =>
  values.filter((value): value is string => Boolean(value?.startsWith("/")));

describe("projects", () => {
  it("has unique slugs", () => {
    const slugs = projects.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("gives every selected project a logo and a case study", () => {
    const selected = projects.filter((p) => p.category === "selected");

    expect(Object.keys(caseStudies).sort()).toEqual(
      selected.map((p) => p.slug).sort()
    );
    for (const project of selected) {
      expect(project.logo, `${project.slug} logo`).toBeTruthy();
    }
  });

  it("links every project to a GitHub repository", () => {
    for (const project of projects) {
      expect(project.github, project.slug).toMatch(/^https:\/\/github\.com\//);
    }
  });

  it("draws system diagrams whose nodes and edges are consistent", () => {
    const diagrams = Object.entries(caseStudies).flatMap(
      ([slug, { system, operations, stack }]) => [
        { slug, system, stack },
        { slug: `${slug} operations`, system: operations, stack },
      ]
    );

    for (const { slug, system, stack } of diagrams) {
      const ids = new Set(system.nodes.map((node) => node.id));
      expect(ids.size, `${slug} node ids`).toBe(system.nodes.length);
      const spots = system.nodes.map((node) => `${node.col},${node.row}`);
      expect(new Set(spots).size, `${slug} positions`).toBe(spots.length);

      for (const edge of system.edges) {
        expect(ids.has(edge.from), `${slug} edge from ${edge.from}`).toBe(true);
        expect(ids.has(edge.to), `${slug} edge to ${edge.to}`).toBe(true);
      }

      const icons = system.nodes.flatMap((node) => node.icon ?? []);
      for (const name of [...icons, ...stack.map((item) => item.name)]) {
        expect(getLogo(name), `${slug} "${name}"`).toBeTruthy();
      }
    }
  });
});

describe("the title shown before the app loads", () => {
  const script = readFileSync(join(process.cwd(), "index.html"), "utf8")
    .split("<script>")
    .find((block) => block.includes("document.title"))!
    .split("</script>")[0];

  const titleAt = (pathname: string) => {
    const page = { title: "default" };
    new Function("location", "document", script)({ pathname }, page);
    return page.title;
  };

  it("matches the title of every project page", () => {
    for (const slug of Object.keys(caseStudies)) {
      const project = projects.find((entry) => entry.slug === slug)!;

      expect(titleAt(`/projects/${slug}`)).toBe(
        `${project.title} | Uttkarsh Ruparel`
      );
    }
    expect(titleAt("/projects")).toBe("Projects | Uttkarsh Ruparel");
  });
});

describe("logo files", () => {
  it("serves every logo from this site", () => {
    const remote = [...skills, ...toolsAndWorkflow]
      .flatMap(({ logo, darkLogo }) => [logo, darkLogo])
      .filter((source) => source && !source.startsWith("/"));

    expect(remote).toEqual([]);
  });

  it("exist on disk for every local project, skill and tool logo", () => {
    const paths = localPaths([
      ...projects.flatMap((p) => [p.logo?.light, p.logo?.dark]),
      ...skills.flatMap((s) => [s.logo, s.darkLogo]),
      ...toolsAndWorkflow.flatMap((t) => [t.logo, t.darkLogo]),
    ]);

    expect(paths.length).toBeGreaterThan(0);

    const missing = paths.filter((path) => !existsSync(join(PUBLIC_DIR, path)));
    expect(missing).toEqual([]);
  });
});

describe("skills and tools", () => {
  it("has no duplicate skill or tool names", () => {
    for (const list of [skills, toolsAndWorkflow]) {
      const names = list.map((entry) => entry.name.toLowerCase());
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it("puts every skill and tool into a group", () => {
    const skillCount = skillGroups.reduce((sum, g) => sum + g.items.length, 0);
    const toolCount = toolGroups.reduce((sum, g) => sum + g.items.length, 0);

    expect(skillCount).toBe(skills.length);
    expect(toolCount).toBe(toolsAndWorkflow.length);
  });
});
