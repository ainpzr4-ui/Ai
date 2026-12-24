"use client";

type Props = { duration: number; scenes?: Array<{ label: string; seconds: number }> };

export default function TimelinePreview({ duration, scenes }: Props) {
  const safeDuration = Math.max(1, duration);
  const fallback = [
    { label: "Hook", seconds: 3 },
    { label: "Setup", seconds: Math.max(4, safeDuration * 0.24) },
    { label: "Main", seconds: Math.max(5, safeDuration * 0.48) },
    { label: "CTA", seconds: Math.max(3, safeDuration * 0.16) },
  ];
  const items = scenes?.length ? scenes : fallback;
  const total = items.reduce((sum, item) => sum + item.seconds, 0);
  return (
    <div className="rounded-xl border border-white/[0.07] bg-black/10 p-4" aria-label="Video timeline preview">
      <div className="mb-3 flex items-center justify-between text-xs text-slate-400"><span>Timeline · {duration}s</span><span>{Math.ceil(total)}s visualized</span></div>
      <div className="flex h-16 w-full overflow-hidden rounded-lg border border-white/[0.06] bg-slate-950">
        {items.map((item, index) => (
          <div key={`${item.label}-${index}`} style={{ width: `${Math.max(8, (item.seconds / Math.max(total, 1)) * 100)}%` }} className={`flex min-w-[4rem] items-end border-r border-slate-950 p-2 ${index % 2 ? "bg-violet-500/50" : "bg-cyan-500/45"}`}>
            <span className="truncate text-[10px] font-semibold text-white">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
