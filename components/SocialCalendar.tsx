"use client";

import { useState } from "react";
import { CalendarDays, Plus } from "lucide-react";
import type { QueuedPost } from "@/lib/store";

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const platforms = ["Instagram", "X", "LinkedIn", "Facebook", "YouTube", "Instagram", "LinkedIn"];

type Props = { onQueue: (posts: QueuedPost[]) => void };

export default function SocialCalendar({ onQueue }: Props) {
  const [topic, setTopic] = useState("");
  const [calendar, setCalendar] = useState<QueuedPost[]>([]);

  function generate() {
    const subject = topic.trim();
    if (!subject) return;
    const entries = weekDays.map((day, index) => {
      const platform = platforms[index];
      const hooks = [
        `A simple truth about ${subject} that changes how you start`,
        `The mistake most people make with ${subject}`,
        `One practical ${subject} lesson worth sharing`,
        `What I wish I knew earlier about ${subject}`,
        `Try this small ${subject} improvement today`,
        `Behind the scenes: making ${subject} work`,
        `A question to rethink your approach to ${subject}`,
      ];
      const hook = hooks[index];
      const hashtags = `#${subject.split(/\s+/)[0].replace(/[^a-z0-9]/gi, "") || "Ideas"} #CreatorTips`;
      const caption = `${hook}. Save this idea, try it this week, and share what worked for you.`;
      return {
        id: `${Date.now().toString(36)}-${index}`,
        platform, day, hook, caption, hashtags: hashtags.split(" "),
        content: `${hook}\n\n${caption}\n\n${hashtags}`,
        status: "Draft" as const,
        createdAt: new Date().toISOString(),
      };
    });
    setCalendar(entries);
  }

  return (
    <section className="mt-5 border-t border-[var(--border)] pt-5">
      <div className="flex items-center gap-2"><CalendarDays size={17} className="text-cyan-300" /><h2 className="text-base font-semibold text-foreground">Weekly content calendar</h2></div>
      <p className="mt-1 text-sm text-muted-foreground">Turn one topic into seven editable daily post drafts.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="calendar-topic">Weekly topic</label>
        <input id="calendar-topic" className="input-dark h-11 flex-1 px-3 text-sm" value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="One topic, e.g. mindful productivity" />
        <button type="button" onClick={generate} disabled={!topic.trim()} className="btn-primary disabled:opacity-50"><CalendarDays size={15} />Generate weekly calendar</button>
      </div>
      {calendar.length > 0 && <>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-black/[0.04] text-xs uppercase tracking-wide text-muted-foreground"><tr>{["Day", "Platform", "Hook", "Caption", "Hashtags"].map((heading) => <th key={heading} className="px-3 py-2.5 font-semibold">{heading}</th>)}</tr></thead>
            <tbody>{calendar.map((post) => <tr key={post.id} className="border-t border-[var(--border)] align-top">
              <td className="px-3 py-3 font-medium text-foreground">{post.day}</td><td className="px-3 py-3 text-muted-foreground">{post.platform}</td><td className="px-3 py-3 text-foreground">{post.hook}</td><td className="px-3 py-3 text-muted-foreground">{post.caption}</td><td className="px-3 py-3 text-cyan-700 dark:text-cyan-300">{post.hashtags?.join(" ")}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <button type="button" onClick={() => onQueue(calendar)} className="btn-ghost mt-3"><Plus size={15} />Save all 7 drafts</button>
      </>}
    </section>
  );
}
