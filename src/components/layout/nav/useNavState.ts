import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useSound } from "../../../context/useSound";
import { useTheme } from "../../../context/useTheme";
import { specialLinks } from "../../../data/links";
import { CONTACT_EMAIL } from "../../../data/site";

export const PAGES = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  { to: "/stack", label: "Stack" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export const discord = specialLinks.find((link) => link.type === "copy");

export function useNavState() {
  const { pathname } = useLocation();
  const { darkMode, toggleTheme } = useTheme();
  const { play } = useSound();
  const [copied, setCopied] = useState<"discord" | "email" | null>(null);

  const isActive = (to: string) =>
    pathname === to || (to !== "/" && pathname.startsWith(`${to}/`));

  const copy = (what: "discord" | "email", value: string) => {
    navigator.clipboard.writeText(value);
    play("copy");
    setCopied(what);
    setTimeout(
      () => setCopied((current) => (current === what ? null : current)),
      1400
    );
  };

  const copyDiscord = () => {
    if (discord?.type === "copy") copy("discord", discord.value);
  };

  const copyEmail = () => copy("email", CONTACT_EMAIL);

  return { isActive, darkMode, toggleTheme, copied, copyDiscord, copyEmail };
}
