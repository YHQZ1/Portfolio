export interface AgentSpec {
  name: string;
  color: string;
}

const NAMES = [
  "Remy",
  "Ezra",
  "Kai",
  "Odin",
  "Mira",
  "Noor",
  "Ivy",
  "Teo",
  "Pip",
  "Sage",
  "Wren",
  "Zara",
  "Finn",
  "Luna",
  "Nico",
  "Juno",
  "Rex",
  "Sol",
  "Vera",
  "Axel",
  "Lio",
  "Nia",
  "Cass",
  "Bo",
];

// Evenly spaced hues, nudged by a prime so neighbours never look alike.
export const AGENTS: AgentSpec[] = NAMES.map((name, i) => ({
  name,
  color: `hsl(${(i * 47) % 360} 82% 58%)`,
}));
