import Link from "next/link";
import {
  ArrowUpRight, AudioLines, Blocks, Film, Image, Link2, PenLine, Share2, ShoppingBag, Terminal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const modules: { title: string; description: string; href: string; icon: LucideIcon; color: string }[] = [
  { title: "AI Code Builder", description: "Turn a product idea into a practical code starter.", href: "/modules/code", icon: Terminal, color: "from-sky-400/20 to-blue-500/5 text-sky-300" },
  { title: "AI Video Engine", description: "Build a script, voiceover, keywords, and subtitles.", href: "/modules/video", icon: Film, color: "from-violet-400/20 to-indigo-500/5 text-violet-300" },
  { title: "AI Image & Design", description: "Shape visual prompts and preview generated art.", href: "/modules/image", icon: Image, color: "from-pink-400/20 to-rose-500/5 text-pink-300" },
  { title: "AI Copywriter", description: "Create blogs, ads, emails, SEO, and social copy.", href: "/modules/copy", icon: PenLine, color: "from-amber-400/20 to-orange-500/5 text-amber-300" },
  { title: "Social Media Auto-Poster", description: "Draft platform-aware posts and save your queue.", href: "/modules/social", icon: Share2, color: "from-cyan-400/20 to-teal-500/5 text-cyan-300" },
  { title: "Affiliate Link Manager", description: "Build UTM links and track clicks in this browser.", href: "/modules/affiliate", icon: Link2, color: "from-emerald-400/20 to-green-500/5 text-emerald-300" },
  { title: "Digital Product Store", description: "Create a simple local catalog for digital products.", href: "/modules/store", icon: ShoppingBag, color: "from-yellow-400/20 to-amber-500/5 text-yellow-300" },
  { title: "Voice & Music Studio", description: "Write voice scripts, music prompts, and outlines.", href: "/modules/voice", icon: AudioLines, color: "from-blue-400/20 to-cyan-500/5 text-blue-300" },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl">
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-sky-500/[0.13] via-[#0d1524] to-amber-400/[0.07] p-6 sm:p-10">
        <div className="hero-orb absolute -right-20 -top-32 h-80 w-80 rounded-full bg-gradient-to-br from-sky-400/20 via-cyan-400/10 to-amber-300/10 blur-3xl" />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-300/[0.06] px-3 py-1.5 text-xs font-medium text-cyan-200"><Blocks size={14} /> Your all-in-one creative workspace</div>
          <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">Make your next idea <span className="gradient-text">happen.</span></h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">One focused studio for building software, creating content, designing visuals, and growing digital products. Start with any of the eight tools below.</p>
          <Link href="/modules/code" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110">Start creating <ArrowUpRight size={16} /></Link>
        </div>
        <div className="relative mt-8 flex flex-wrap gap-2 text-xs text-slate-400 sm:absolute sm:bottom-8 sm:right-8 sm:mt-0">
          <span className="rounded-full border border-white/10 bg-black/10 px-3 py-1.5">8 creative tools</span>
          <span className="rounded-full border border-white/10 bg-black/10 px-3 py-1.5">Local-first workspace</span>
          <span className="rounded-full border border-white/10 bg-black/10 px-3 py-1.5">Bring your own keys</span>
        </div>
      </section>
      <div className="mb-4 mt-10 flex items-end justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">The toolkit</p><h2 className="mt-2 text-2xl font-semibold text-white">Choose your next move</h2></div>
        <span className="hidden text-sm text-slate-500 sm:block">Pick a tool to open its workspace</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {modules.map(({ title, description, href, icon: Icon, color }) => (
          <article key={href} className="glass group flex min-h-56 flex-col rounded-2xl p-5 transition duration-200 hover:-translate-y-1 hover:border-sky-300/20 hover:shadow-glow">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${color}`}><Icon size={20} /></div>
            <h3 className="mt-5 text-base font-semibold text-white">{title}</h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-slate-400">{description}</p>
            <Link href={href} className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-cyan-300 transition group-hover:text-cyan-200">Open tool <ArrowUpRight size={15} /></Link>
          </article>
        ))}
      </div>
      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        {[["8", "creative modules"], ["20", "recent generations saved"], ["100%", "browser-first workspace"]].map(([value, label]) => <div key={label} className="glass rounded-xl px-4 py-4"><p className="gradient-text text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-slate-500">{label}</p></div>)}
      </section>
    </div>
  );
}
