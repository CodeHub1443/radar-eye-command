import type { ReactNode } from "react";

export function Panel({
  title,
  children,
  actions,
  glow,
  className = "",
  padding = true,
}: {
  title?: string;
  children: ReactNode;
  actions?: ReactNode;
  glow?: boolean;
  className?: string;
  padding?: boolean;
}) {
  return (
    <div className={`hud-panel hud-corner rounded ${glow ? "hud-panel-glow" : ""} ${className}`}>
      {title && (
        <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-blink" />
            <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-primary">
              {title}
            </h3>
          </div>
          {actions}
        </div>
      )}
      <div className={padding ? "p-3" : ""}>{children}</div>
    </div>
  );
}

export function StatTile({
  label,
  value,
  sub,
  tone = "cyan",
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  tone?: "cyan" | "amber" | "red" | "success" | "muted";
}) {
  const toneMap = {
    cyan: "text-glow-cyan",
    amber: "text-glow-amber",
    red: "text-glow-red",
    success: "text-success",
    muted: "text-muted-foreground",
  } as const;
  return (
    <div className="hud-panel rounded px-3 py-2">
      <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className={`font-mono text-2xl font-bold leading-tight ${toneMap[tone]}`}>
        {value}
      </div>
      {sub && <div className="mt-0.5 text-[10px] text-muted-foreground font-mono">{sub}</div>}
    </div>
  );
}

export function Bar({ value, tone = "cyan" }: { value: number; tone?: "cyan" | "amber" | "red" | "success" }) {
  const colorVar = {
    cyan: "var(--cyan-glow)",
    amber: "var(--amber-glow)",
    red: "var(--red-glow)",
    success: "var(--success)",
  }[tone];
  return (
    <div className="h-1.5 w-full rounded-full bg-black/50 overflow-hidden">
      <div
        className="h-full rounded-full transition-all"
        style={{
          width: `${Math.max(0, Math.min(100, value))}%`,
          background: `linear-gradient(90deg, ${colorVar}, transparent 200%)`,
          boxShadow: `0 0 10px ${colorVar}`,
        }}
      />
    </div>
  );
}

export function LevelBadge({ level }: { level: 1 | 2 | 3 }) {
  const cfg = {
    1: { label: "L1", cls: "text-primary border-primary/50 bg-primary/10" },
    2: { label: "L2", cls: "text-amber-glow border-amber-glow/50 bg-amber-glow/10" },
    3: { label: "L3", cls: "text-red-glow border-red-glow/60 bg-red-glow/15 animate-pulse-red" },
  }[level];
  return (
    <span className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}
