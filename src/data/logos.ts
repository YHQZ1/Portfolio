import { skills } from "./skills";
import { toolsAndWorkflow } from "./tools";

interface LogoSource {
  logo: string;
  darkLogo?: string;
}

const registry = new Map<string, LogoSource>();

for (const entry of [...skills, ...toolsAndWorkflow]) {
  registry.set(entry.name.toLowerCase(), {
    logo: entry.logo,
    darkLogo: entry.darkLogo,
  });
}

registry.set("react", registry.get("reactjs")!);
registry.set("itch, ouch and soupbintcp", { logo: "/skills/nasdaq.webp" });

registry.set("tokio", registry.get("tokio & axum")!);
registry.set("axum", registry.get("tokio & axum")!);

export const getLogo = (name: string): LogoSource | undefined =>
  registry.get(name.toLowerCase());
