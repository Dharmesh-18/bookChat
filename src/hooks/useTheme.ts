import { useEffect, useState } from "react";

export type AppTheme = "light" | "dark" | "vintage" | "sage";

export const THEMES: { id: AppTheme; label: string; swatch: string }[] = [
  { id: "light", label: "Soft Light", swatch: "#e6e9ef" },
  { id: "vintage", label: "Vintage Paper", swatch: "#efe6d5" },
  { id: "sage", label: "Calm Sage", swatch: "#dfe6e0" },
  { id: "dark", label: "Obsidian Dark", swatch: "#1e2028" },
];

export function useTheme() {
  const [theme, setTheme] = useState<AppTheme>(() => {
    return (localStorage.getItem("granth-theme") as AppTheme) || "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("granth-theme", theme);
  }, [theme]);

  return { theme, setTheme };
}