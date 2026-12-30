import type { SkillLevel } from "./skills";

export interface StackItem {
  name: string;
  logo: string;
  darkLogo?: string;
  tags?: string[];
  level?: SkillLevel;
  since?: string;
}

export interface StackGroupData {
  label: string;
  items: StackItem[];
}
