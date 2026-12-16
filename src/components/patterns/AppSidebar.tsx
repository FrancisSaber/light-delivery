import { Link, useLocation } from "react-router-dom";
import {
  Archive,
  Bell,
  BookOpen,
  CreditCard,
  Gift,
  LayoutGrid,
  MessageSquare,
  Palette,
  Plug,
  Share2,
  Sliders,
  Smartphone,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { I18nDict } from "@/i18n";

export interface AppSidebarProps {
  dict: I18nDict;
  pendingInbox: number;
  unreadNotif: number;
  credits: number;
  claimedToday: boolean;
  onClaimCredits: () => void;
  showPlayground?: boolean;
}

/**
 * 锁死积木 · 全平台左侧导航栏（像素级精修版：含细腻积分卡、分组分割线、逻辑属性兼容）
 */
export function AppSidebar({
  dict,
  pendingInbox,
  unreadNotif,
  credits,
  claimedToday,
  onClaimCredits,
  showPlayground = true,
}: AppSidebarProps) {
  const { pathname, search } = useLocation();

  const navGroups: Array<Array<{ to: string; label: string; icon: LucideIcon; badge?: number }>> = [
    [
      { to: "/overview", label: dict.nav.overview, icon: LayoutGrid },
      { to: "/agents", label: dict.nav.agents, icon: Users },
      { to: "/inbox", label: dict.nav.inbox, icon: MessageSquare, badge: pendingInbox },
      { to: "/assets", label: dict.nav.assets, icon: BookOpen },
      { to: "/archive", label: dict.nav.archive, icon: Archive },
      { to: "/billing", label: dict.nav.billing, icon: CreditCard },
    ],
    [
      { to: "/accounts", label: dict.nav.accounts, icon: Smartphone },
      { to: "/display", label: dict.nav.display, icon: Sliders },
    ],
    [
      { to: "/integrations", label: dict.nav.integrations, icon: Plug },
      ...(showPlayground ? [{ to: "/playground", label: dict.nav.playground, icon: Palette }] : []),
    ],
  ];

  return (
    <aside className="flex h-full w-[var(--sa-sidebar-width)] shrink-0 flex-col border-e border-border bg-card">
      {/* Brand Header */}
      <div className="px-4 pt-2.5 pb-2">
        <div className="flex justify-end">
          <span className="rounded bg-[var(--sa-surface-subtle)] px-1.5 py-0.5 text-[9.5px] font-semibold tracking-wider text-muted-foreground">
            MOCK
          </span>
        </div>
        <Link to={`/overview${search}`} className="mt-0.5 flex items-center gap-2.5">
          <img src="/assets/sales-agent-icon.svg" alt={dict.brandName} className="h-8 w-8 shrink-0 rounded-lg" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[14.5px] font-[650] text-foreground">{dict.brandName}</div>
            <div className="truncate text-[9px] font-medium tracking-[0.06em] text-muted-foreground">
              {dict.brandSub}
            </div>
          </div>
        </Link>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-2">
        {navGroups.map((group, gi) => (
          <div
            key={gi}
            className={cn(
              "space-y-0.5",
              gi > 0 && "mt-3 border-t border-[var(--sa-border-hairline)] pt-3"
            )}
          >
            {group.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.to || (item.to === "/agents" && pathname.startsWith("/agents/"));
              return (
                <Link
                  key={item.to}
                  to={`${item.to}${search}`}
                  className={cn(
                    "relative flex w-full items-center justify-between gap-2 rounded-[var(--sa-radius-sm)] px-3 py-2 text-[13px] transition-colors",
                    active
                      ? "bg-accent font-semibold text-accent-foreground"
                      : "text-[var(--sa-ink-secondary)] hover:bg-[var(--sa-surface-hover)] hover:text-foreground"
                  )}
                >
                  {active && (
                    <span className="absolute start-0 top-2 bottom-2 w-[3px] rounded-e-full bg-primary" />
                  )}
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        active ? "text-primary" : "text-muted-foreground"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && item.badge > 0 ? (
                    <span className="rounded-full bg-[var(--sa-danger-bg)] px-1.5 py-0.2 text-[10.5px] font-semibold text-[var(--sa-danger-fg)]">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Credits Card (pixel-polished subtle border, refined button & spacing) */}
      <div className="space-y-2 border-t border-[var(--sa-border-hairline)] p-3">
        <div className="rounded-[10px] border border-[var(--sa-border-subtle)] bg-[var(--sa-surface-chrome)] p-2.5">
          <button
            type="button"
            disabled={claimedToday}
            onClick={onClaimCredits}
            className={cn(
              "flex h-8 w-full items-center justify-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-medium transition-colors",
              claimedToday
                ? "bg-muted text-muted-foreground"
                : "bg-primary text-primary-foreground hover:bg-[var(--sa-brand-primary-hover)]"
            )}
          >
            <Gift className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {claimedToday ? dict.actions.claimedCredits : dict.actions.claimCredits}
            </span>
          </button>
          <div className="mt-2 flex items-center justify-between px-0.5 text-[11px]">
            <span className="text-muted-foreground">
              {dict.actions.creditsLeft}{" "}
              <b className="font-semibold text-foreground tabular-nums">
                {credits.toLocaleString()}
              </b>{" "}
              {dict.actions.creditsUnit}
            </span>
            <Link to={`/billing${search}`} className="font-medium text-primary hover:underline">
              {dict.actions.details} ↗
            </Link>
          </div>
        </div>

        <Link
          to={`/notifications${search}`}
          className={cn(
            "flex w-full items-center justify-between rounded-[var(--sa-radius-sm)] px-2.5 py-1.5 text-[12.5px] transition-colors",
            pathname === "/notifications"
              ? "bg-accent font-semibold text-accent-foreground"
              : "text-[var(--sa-ink-secondary)] hover:bg-[var(--sa-surface-hover)]"
          )}
        >
          <span className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-muted-foreground" />
            <span>{dict.nav.notifications}</span>
          </span>
          {unreadNotif > 0 && <span className="h-1.5 w-1.5 rounded-full bg-[var(--sa-danger-fg)]" />}
        </Link>

        <div className="flex items-center justify-between border-t border-[var(--sa-border-hairline)] pt-2.5 px-1">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[12px] font-semibold text-primary">
              林
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[12.5px] font-semibold text-card-foreground">林经理</div>
              <div className="truncate text-[10.5px] text-muted-foreground">工作区管理员</div>
            </div>
          </div>
          <Share2 className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </div>
    </aside>
  );
}
