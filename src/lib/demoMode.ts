export type ViewScenario = "ready" | "loading" | "empty" | "error";
export type BrandSkin = "sales-agent" | "hellotosold";
export type RegionMode = "cn" | "global";

export function isMockMode(): boolean {
  if (typeof window === "undefined") return true;
  const params = new URLSearchParams(window.location.search);
  const flag = params.get("mock") ?? params.get("demo");
  if (flag === "0") return false;
  if (flag === "1") return true;
  return import.meta.env.VITE_DEFAULT_MOCK !== "false";
}

export const isDemoMode = isMockMode;

export function getInitialScenario(): ViewScenario {
  if (typeof window === "undefined") return "ready";
  const s = new URLSearchParams(window.location.search).get("scenario");
  if (s === "loading" || s === "empty" || s === "error") return s;
  return "ready";
}

export function getInitialBrand(): BrandSkin {
  if (typeof window === "undefined") return "sales-agent";
  const p = new URLSearchParams(window.location.search).get("brand");
  const saved = localStorage.getItem("sa_brand");
  const val = p || saved;
  return val === "hellotosold" ? "hellotosold" : "sales-agent";
}

export function applyBrand(brand: BrandSkin): void {
  if (brand === "sales-agent") {
    document.documentElement.removeAttribute("data-brand");
  } else {
    document.documentElement.setAttribute("data-brand", brand);
  }
  try {
    localStorage.setItem("sa_brand", brand);
  } catch {
    // ignore
  }
}
