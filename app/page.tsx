import Link from "next/link";
import { ArrowUpRight, AudioLines, Blocks, Film, Image as ImageIcon, Link2, PenLine, ShieldCheck, Share2, ShoppingBag, Terminal, WifiOff } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const modules: { title: string; description: string; href: string; icon: LucideIcon; color: string }[] = [
  { title: "AI Code Builder", description: "Turn a product idea into a practical code starter.", href: "/modules/code", icon: Terminal, color: "from-sky-400/20 to-blue-500/5 text-sky-300" },
  { title: "AI Video Engine", description: "Build a script, voiceover, keywords, and subtitles.", href: "/modules/video", icon: Film, color: "from-violet-400/20 to-indigo-500/5 text-violet-300" },
  { title: "AI Image & Design", description: "Shape visual prompts and preview generated art.", href: "/modules/image", icon: ImageIcon, color: "from-pink-400/20 to-rose-500/5 text-pink-300" },
  { title: "AI Copywriter", description: "Create blogs, ads, emails, SEO, and social copy.", href: "/modules/copy", icon: PenLine, color: "from-amber-400/20 to-orange-500/5 text-amber-300" },
  { title: "Social Media Auto-Poster", description: "Draft platform-aware posts and save your queue.", href: "/modules/social", icon: Share2, color: "from-cyan-400/20 to-teal-500/5 text-cyan-300" },
  { title: "Affiliate Link Manager", description: "Build UTM links and track clicks in this browser.", href: "/modules/affiliate", icon: Link2, color: "from-emerald-400/20 to-green-500/5 text-emerald-300" },
  { title: "Digital Product Store", description: "Create a simple local catalog for digital products.", href: "/modules/store", icon: ShoppingBag, color: "from-yellow-400/20 to-amber-500/5 text-yellow-300" },
  { title: "Voice & Music Studio", description: "Write voice scripts, music prompts, and outlines.", href: "/modules/voice", icon: AudioLines, color: "from-blue-400/20 to-cyan-500/5 text-blue-300" },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]/75 p-6 sm:p-10 lg:p-14">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-violet-500/10 blur-[90px]" />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.07] px-3 py-1.5 text-xs font-medium text-violet-300"><Blocks size={14} /> Your all-in-one creative workspace</div>
          <h1 className="mt-5 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-tight text-text sm:text-6xl lg:text-7xl">Your ideas, accelerated by <span className="aurora-text">aurora AI.</span></h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-muted sm:text-base">AI creative workspace — code, video, design, copy, social, store, voice.</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link href="/modules/code" className="btn-primary">Open Workspace <ArrowUpRight size={16} /></Link><Link href="/settings" className="btn-ghost">Settings</Link></div>
        </div>
        <div className="relative mt-8 flex flex-wrap gap-2 text-xs text-muted-foreground sm:absolute sm:bottom-8 sm:right-8 sm:mt-0">
          <span className="rounded-full border border-[var(--border)] bg-black/[0.04] px-3 py-1.5">8 creative tools</span>
          <span className="rounded-full border border-[var(--border)] bg-black/[0.04] px-3 py-1.5">Local-first workspace</span>
          <span className="rounded-full border border-[var(--border)] bg-black/[0.04] px-3 py-1.5">Bring your own keys</span>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-3 py-6 sm:grid-cols-4">
        {[["8","modules"],["100%","browser"],["Demo","fallback"],["PWA","installable"]].map(([value,label]) => <div key={label} className="glass rounded-2xl px-4 py-4"><p className="aurora-text text-xl font-semibold">{value}</p><p className="mt-1 text-xs text-muted">{label}</p></div>)}
      </div>
      <div className="mb-4 mt-8 flex items-end justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">The toolkit</p><h2 className="mt-2 text-2xl font-semibold text-text sm:text-3xl">Choose your next move</h2></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {modules.map(({ title, description, href, icon: Icon, color }) => (
          <article key={href} className="glass card-hover group flex min-h-56 flex-col rounded-2xl p-5">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${color}`}><Icon size={20} /></div>
            <h3 className="mt-5 text-base font-semibold text-text">{title}</h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-muted">{description}</p>
            <Link href={href} className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-violet-300 transition group-hover:text-pink-300" aria-label={`Open ${title}`}>Open <ArrowUpRight size={15} /></Link>
          </article>
        ))}
      </div>
      <section className="mt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">How it works</p>
        <h2 className="mt-2 text-2xl font-semibold text-text">From prompt to polished output</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {[["1","Choose","Pick one of eight focused creative modules."],["2","Describe","Add context, audience, tone, format, or a code request."],["3","Create","Stream, refine, copy, download, or save locally."]].map(([number,title,copy]) => <article key={number} className="glass rounded-2xl p-5"><span className="aurora-text text-sm font-bold">{number}</span><h3 className="mt-3 text-base font-semibold text-text">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{copy}</p></article>)}
        </div>
      </section>
      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        {[{icon:ShieldCheck,label:"No signup"},{icon:ShieldCheck,label:"API keys stay local"},{icon:WifiOff,label:"Works offline (shell)"},{icon:Blocks,label:"PWA ready"}].map(({icon:Icon,label}) => <div key={label} className="glass flex items-center gap-3 rounded-xl px-4 py-4"><Icon size={17} className="text-mint"/><span className="text-sm text-muted">{label}</span></div>)}
      </section>
    </div>
  );
}
