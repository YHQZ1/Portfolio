import type { SkillLevel, SkillTier } from "./skills";

export interface StackItem {
  name: string;
  logo: string;
  darkLogo?: string;
  meta?: string;
  tagsLabel?: string;
  tags?: string[];
  tier?: SkillTier;
  level?: SkillLevel;
  since?: string;
}

export interface StackGroupData {
  label: string;
  blurb?: string;
  items: StackItem[];
}
