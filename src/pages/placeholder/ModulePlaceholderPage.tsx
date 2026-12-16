import { useLocation, useNavigate } from "react-router-dom";
import { Layers, Sparkles } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";

/** 非首批精做模块的标准底座占位页（后续按 View/Page/Mock 模板逐页填充） */
export function ModulePlaceholderPage({
  title,
  desc,
}: {
  title: string;
  desc: string;
}) {
  const navigate = useNavigate();
  const { search } = useLocation();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[24px] font-[650] text-foreground">{title}</h1>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">{desc}</p>
        </div>
        <Badge tone="neutral">第二批迭代模块</Badge>
      </div>

      <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
          <Layers className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-[15px] font-[650] text-foreground">
          「{title}」已预留正式路由与底座框架
        </h2>
        <p className="mt-1.5 max-w-md text-[12.5px] leading-relaxed text-muted-foreground">
          首期已聚焦精做「经营概览、数字人团队、招募轻交付 7 阶段、四栏会话工作台」与 `/playground` 锁死零件。后续迭代时可直接按 `AGENTS.md` 在本路由下新增 `*View.tsx` 与 `*.mock.ts`。
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={() => navigate(`/onboarding${search}`)}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>体验招募数字人轻交付</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate(`/playground${search}`)}>
            查看 /playground 锁死零件
          </Button>
        </div>
      </Card>
    </div>
  );
}
