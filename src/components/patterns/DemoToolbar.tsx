import { Globe, Moon, Palette, Sun } from "lucide-react";
import type { BrandSkin, RegionMode, ViewScenario } from "@/lib/demoMode";
import type { ThemeMode } from "@/lib/theme";
import type { Locale } from "@/i18n";
import { Badge, Button } from "@/components/ui";

export interface DemoToolbarProps {
  scenario: ViewScenario;
  onScenarioChange: (s: ViewScenario) => void;
  theme: ThemeMode;
  onThemeChange: (t: ThemeMode) => void;
  brand: BrandSkin;
  onBrandChange: (b: BrandSkin) => void;
  locale: Locale;
  onLocaleChange: (l: Locale) => void;
  region: RegionMode;
  onRegionChange: (r: RegionMode) => void;
}

/** ?mock=1 模式专属顶部轻量控制条：一键验证 4 态、明暗主题、双品牌、中英双语、国内外渠道开关 */
export function DemoToolbar({
  scenario,
  onScenarioChange,
  theme,
  onThemeChange,
  brand,
  onBrandChange,
  locale,
  onLocaleChange,
  region,
  onRegionChange,
}: DemoToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--sa-border-hairline)] bg-[var(--sa-surface-chrome)] px-4 py-1.5 text-[11.5px]">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge tone="brand">Mock 模式</Badge>
        <span className="text-muted-foreground">页面状态：</span>
        {(
          [
            ["ready", "正常态"],
            ["loading", "骨架屏"],
            ["empty", "空状态"],
            ["error", "异常态"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => onScenarioChange(k)}
            className={
              scenario === k
                ? "rounded-[var(--sa-radius-xs)] bg-primary px-2 py-0.5 font-medium text-primary-foreground"
                : "rounded-[var(--sa-radius-xs)] px-2 py-0.5 text-[var(--sa-ink-secondary)] hover:bg-[var(--sa-surface-hover)]"
            }
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          variant="ghost"
          size="xs"
          onClick={() => onBrandChange(brand === "sales-agent" ? "hellotosold" : "sales-agent")}
          title="切换国内 Sales Agent 冷海蓝 / 海外 HelloToSold 清爽蓝双品牌皮肤"
        >
          <Palette className="h-3.5 w-3.5" />
          <span>{brand === "sales-agent" ? "品牌: Sales Agent" : "品牌: HelloToSold"}</span>
        </Button>

        <Button
          variant="ghost"
          size="xs"
          onClick={() => onRegionChange(region === "cn" ? "global" : "cn")}
          title="切换国内企微 / 海外 WhatsApp 渠道能力开关"
        >
          <Globe className="h-3.5 w-3.5" />
          <span>{region === "cn" ? "国内(企微)" : "海外(WhatsApp)"}</span>
        </Button>

        <Button
          variant="ghost"
          size="xs"
          onClick={() => onLocaleChange(locale === "zh-CN" ? "en-US" : "zh-CN")}
        >
          <span>{locale === "zh-CN" ? "中文" : "EN"}</span>
        </Button>

        <Button
          variant="ghost"
          size="xs"
          onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
          title="验证浅色 / 暗黑模式无缝切换"
        >
          {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          <span>{theme === "dark" ? "切浅色" : "切暗黑"}</span>
        </Button>
      </div>
    </div>
  );
}
