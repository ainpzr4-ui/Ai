"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioLines, Blocks, Film, Image, Link2, PenLine, Share2, Settings, ShoppingBag, Sparkles, Terminal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const navigation: { name: string; href: string; icon: LucideIcon }[] = [
  { name: "Overview", href: "/", icon: Blocks },
  { name: "Code Builder", href: "/modules/code", icon: Terminal },
  { name: "Video Engine", href: "/modules/video", icon: Film },
  { name: "Image & Design", href: "/modules/image", icon: Image },
  { name: "Copywriter", href: "/modules/copy", icon: PenLine },
  { name: "Social Publisher", href: "/modules/social", icon: Share2 },
  { name: "Affiliate Links", href: "/modules/affiliate", icon: Link2 },
  { name: "Product Store", href: "/modules/store", icon: ShoppingBag },
  { name: "Voice & Music", href: "/modules/voice", icon: AudioLines },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  if (!mobile) return (
    <>
    <aside className="hidden w-60 shrink-0 border-r border-[var(--border)] px-3 py-6 lg:block">
      <nav aria-label="Main navigation" className="sticky top-20 space-y-1">
        {navigation.map(({ name, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} onClick={onNavigate} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? "border border-violet-400/15 bg-violet-400/10 font-medium text-violet-300" : "text-muted hover:bg-white/[0.04] hover:text-text"}`}>
              <Icon size={17} /><span>{name}</span>{href === "/" && <Sparkles className="ml-auto text-amber-300" size={14} />}
            </Link>
          );
        })}
      </nav>
    </aside>
    <nav aria-label="Mobile bottom navigation" className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-[var(--border)] bg-[var(--surface)]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      {navigation.slice(1, 6).map(({ name, href, icon: Icon }) => (
        <Link key={href} href={href} className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] ${pathname === href ? "text-violet-300" : "text-muted"}`}><Icon size={18}/><span className="max-w-full truncate">{name.split(" ")[0]}</span></Link>
      ))}
    </nav>
    </>
  );
  return (
    <>
      <aside className="fixed inset-x-0 top-16 z-40 border-b border-[var(--border)] bg-[var(--surface)] px-4 pb-4 shadow-2xl lg:hidden">
      <nav aria-label="Mobile navigation" className="space-y-1">
        {navigation.map(({ name, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? "border border-violet-400/15 bg-violet-400/10 font-medium text-violet-300" : "text-muted hover:bg-white/[0.04] hover:text-text"}`}
            >
              <Icon size={17} />
              <span>{name}</span>
              {href === "/" && <Sparkles className="ml-auto text-amber-300" size={14} />}
            </Link>
          );
        })}
      </nav>
      </aside>
      <nav aria-label="Mobile bottom navigation" className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-[var(--border)] bg-[var(--surface)]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        {navigation.slice(1, 6).map(({ name, href, icon: Icon }) => (
          <Link key={href} href={href} onClick={onNavigate} className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] ${pathname === href ? "text-violet-300" : "text-muted"}`}><Icon size={18}/><span className="max-w-full truncate">{name.split(" ")[0]}</span></Link>
        ))}
      </nav>
    </>
  );
}
