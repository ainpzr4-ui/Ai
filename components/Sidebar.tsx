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
  return (
    <aside className={`${mobile ? "fixed inset-x-0 top-16 z-20 border-b border-white/10 bg-[#090f1b] px-4 pb-4 shadow-2xl lg:hidden" : "hidden w-64 shrink-0 border-r border-white/5 px-4 py-6 lg:block"}`}>
      <nav aria-label="Main navigation" className="space-y-1">
        {navigation.map(({ name, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? "border border-sky-400/15 bg-sky-400/10 font-medium text-sky-200" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"}`}
            >
              <Icon size={17} />
              <span>{name}</span>
              {href === "/" && <Sparkles className="ml-auto text-amber-300" size={14} />}
            </Link>
          );
        })}
      </nav>
      <div className="mt-8 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Build something</p>
        <p className="mt-2 text-sm leading-6 text-slate-300">Turn a fresh idea into content, code, and creative assets.</p>
        <Link href="/modules/code" onClick={onNavigate} className="mt-3 inline-flex text-sm font-medium text-cyan-300 hover:text-cyan-200">
          Start creating <span aria-hidden="true" className="ml-1">→</span>
        </Link>
      </div>
    </aside>
  );
}
