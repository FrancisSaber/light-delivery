export type ThemeMode = "light" | "dark" | "system";

export function getStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  const param = new URLSearchParams(window.location.search).get("theme");
  const val = param || localStorage.getItem("sa_theme");
  if (val === "dark" || val === "system" || val === "light") return val;
  return "light";
}

export function applyTheme(mode: ThemeMode): void {
  const isDark =
    mode === "dark" ||
    (mode === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", isDark);
  try {
    localStorage.setItem("sa_theme", mode);
  } catch {
    // ignore
  }
}
