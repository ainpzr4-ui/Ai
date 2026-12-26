"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, ImagePlus, Plus, Trash2 } from "lucide-react";
import ToolLayout from "@/components/ToolLayout";
import SocialCalendar from "@/components/SocialCalendar";
import { notify } from "@/components/Toast";
import { useStream } from "@/hooks/useStream";
import { readSocialCopy, readSocialImage } from "@/lib/handoff";
import { getQueuedPosts, queuePost, removeQueuedPost, saveHistory, updateQueuedPost, type QueuedPost } from "@/lib/store";
import { downloadFile } from "@/lib/utils";
import type { GenerateOptions } from "@/lib/prompt";

const platforms = ["YouTube", "Instagram", "Facebook", "X", "LinkedIn"];
const limits: Record<string, number> = { YouTube: 5000, Instagram: 2200, Facebook: 63206, X: 280, LinkedIn: 3000 };
const createId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function csvCell(value: string) { return `"${value.replace(/"/g, '""')}"`; }
function extractSection(source: string, heading: string): string {
  const expression = new RegExp(`(?:^|\\n)${heading}\\s*\\n([\\s\\S]*?)(?=\\n[A-Z][A-Z &()/-]{2,}\\s*\\n|$)`, "i");
  return source.match(expression)?.[1]?.trim() ?? "";
}

export default function SocialPage() {
  const stream = useStream();
  const [prompt, setPrompt] = useState("");
  const [options, setOptions] = useState<GenerateOptions>({ platform: "YouTube", mode: "youtube" });
  const [output, setOutput] = useState("");
  const [queue, setQueue] = useState<QueuedPost[]>([]);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [thumbnailPrompt, setThumbnailPrompt] = useState("");
  const [chapters, setChapters] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [reelScript, setReelScript] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const platform = options.platform ?? "YouTube";
  const maxLength = limits[platform] ?? 5000;
  const xPosts = content.split(/\r?\n/).map((post) => post.trim()).filter(Boolean);
  const oversizedXPosts = xPosts.filter((post) => post.length > 280);
  const hasDraft = platform === "YouTube"
    ? Boolean(title.trim() || description.trim() || tags.trim() || thumbnailPrompt.trim() || chapters.trim() || mediaUrl)
    : platform === "Instagram"
      ? Boolean(content.trim() || hashtags.trim() || reelScript.trim() || mediaUrl)
      : platform === "X" ? xPosts.length > 0 : Boolean(content.trim() || mediaUrl);

  useEffect(() => {
    setQueue(getQueuedPosts());
    const copy = readSocialCopy();
    if (copy?.caption) setContent(copy.caption);
    const image = readSocialImage();
    if (image?.url) {
      setMediaUrl(image.url);
      if (image.caption) setContent(image.caption);
    }
    const receiveHandoff = () => {
      const copy = readSocialCopy();
      if (copy?.caption) setContent(copy.caption);
      const next = readSocialImage();
      if (next?.url) {
        setMediaUrl(next.url);
        if (next.caption) setContent(next.caption);
      }
    };
    window.addEventListener("ainpzr:handoff", receiveHandoff);
    return () => window.removeEventListener("ainpzr:handoff", receiveHandoff);
  }, []);

  useEffect(() => { if (stream.tokens) setOutput(stream.tokens); }, [stream.tokens]);
  const formattedOutput = useMemo(() => {
    if (platform === "YouTube") return `TITLE\n${title}\n\nDESCRIPTION\n${description}\n\nTAGS\n${tags}\n\nTHUMBNAIL PROMPT\n${thumbnailPrompt}\n\nCHAPTERS\n${chapters}`;
    if (platform === "Instagram") return `CAPTION\n${content}\n\nHASHTAGS\n${hashtags}\n\nREEL SCRIPT\n${reelScript}`;
    return `${platform.toUpperCase()} POST\n${content}${hashtags ? `\n\n${hashtags}` : ""}`;
  }, [chapters, content, description, hashtags, platform, reelScript, tags, thumbnailPrompt, title]);

  const generate = useCallback(async () => {
    const result = await stream.generate("social", prompt, options);
    if (!result) return;
    setOutput(result);
    saveHistory({ id: createId(), module: "social", prompt, result, createdAt: new Date().toISOString() });
    if (platform === "YouTube") {
      setTitle(extractSection(result, "TITLE").slice(0, 100) || prompt.trim().slice(0, 100));
      setDescription(extractSection(result, "DESCRIPTION").slice(0, 5000) || result.slice(0, 5000));
      setTags(extractSection(result, "TAGS"));
      setThumbnailPrompt(extractSection(result, "THUMBNAIL PROMPT"));
      setChapters(extractSection(result, "CHAPTERS"));
    } else if (platform === "Instagram") {
      setContent(extractSection(result, "CAPTION").slice(0, maxLength) || result.slice(0, maxLength));
      setHashtags(extractSection(result, "HASHTAGS"));
      setReelScript(extractSection(result, "REEL SCRIPT"));
    } else if (platform === "X") {
      const thread = result.split(/\r?\n/).map((post) => post.replace(/^\s*\d+\s*[/.):-]\s*/, "").trim()).filter(Boolean);
      setContent(thread.join("\n"));
    } else setContent(result.slice(0, maxLength));
  }, [maxLength, options, platform, prompt, stream]);

  function addPost(post: QueuedPost) {
    setQueue(queuePost(post));
  }
  function saveDraft() {
    if (platform === "X") {
      if (!xPosts.length || oversizedXPosts.length) return;
      const createdAt = new Date().toISOString();
      xPosts.forEach((post, index) => addPost({
        id: createId(), platform: "X", content: `${index + 1}/${xPosts.length} ${post}`,
        caption: post, mediaUrl: mediaUrl || undefined, status: "Draft", createdAt,
      }));
    } else {
      if (!hasDraft) return;
      addPost({
        id: createId(), platform, content: formattedOutput, title, description,
        tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        thumbnailPrompt, chapters, mediaUrl: mediaUrl || undefined,
        caption: content, hashtags: hashtags.split(/\s+/).filter(Boolean), reelScript,
        status: "Draft", createdAt: new Date().toISOString(),
      });
    }
    notify("Draft saved to your local queue.");
  }
  function updateStatus(post: QueuedPost, status: NonNullable<QueuedPost["status"]>) {
    setQueue(updateQueuedPost({ ...post, status }));
  }
  function exportCsv() {
    const rows = [["platform", "status", "day", "hook", "caption", "hashtags", "content"], ...queue.map((post) => [
      post.platform, post.status ?? "Draft", post.day ?? "", post.hook ?? "", post.caption ?? post.content,
      post.hashtags?.join(" ") ?? "", post.content,
    ])];
    downloadFile("social-queue.csv", rows.map((row) => row.map(csvCell).join(",")).join("\r\n"), "text/csv;charset=utf-8");
  }
  const queuePosts = (posts: QueuedPost[]) => {
    const next = [...posts, ...getQueuedPosts()];
    const unique = next.filter((post, index) => next.findIndex((entry) => entry.id === post.id) === index);
    unique.forEach((post) => queuePost(post));
    setQueue(getQueuedPosts());
    notify("Weekly drafts saved to your local queue.");
  };

  return <ToolLayout
    module="social" title="Social Media Auto-Poster"
    description="Create platform-specific campaigns, validate character limits, and manage a local publishing queue."
    prompt={prompt} setPrompt={setPrompt} options={options} setOptions={(next) => {
      const selectedPlatform = next.platform ?? "YouTube";
      const mode = selectedPlatform === "YouTube" ? "youtube" : selectedPlatform === "Instagram" ? "instagram" : selectedPlatform === "X" ? "x-thread" : selectedPlatform === "LinkedIn" ? "linkedin" : "facebook";
      setOptions({ ...next, mode });
    }}
    output={output} demo={false} loading={stream.isStreaming} error={stream.error}
    onGenerate={() => void generate()} onCancel={stream.cancel} onRegenerate={() => void generate()}
  >
    <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-foreground">
      <strong>Drafts only:</strong> Publishing requires platform-approved integrations (including Meta/YouTube App Review) and a secure backend. This static app prepares drafts; it does not upload or publish.
    </div>
    <section className="mt-5 space-y-4 border-t border-[var(--border)] pt-5">
      <h2 className="text-base font-semibold text-foreground">Platform draft editor</h2>
      {platform === "YouTube" && <>
        <label className="block text-sm text-muted-foreground">Title <span className="float-right">{title.length}/100</span><input aria-label="YouTube title" maxLength={100} className="input-dark mt-2 h-11 px-3 text-foreground" value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <label className="block text-sm text-muted-foreground">Description <span className="float-right">{description.length}/5000</span><textarea maxLength={5000} className="input-dark mt-2 min-h-28 p-3 text-foreground" value={description} onChange={(event) => setDescription(event.target.value)} /></label>
        <label className="block text-sm text-muted-foreground">Tags (comma-separated)<input className="input-dark mt-2 h-11 px-3 text-foreground" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="tutorial, creator tips, ..." /></label>
        <label className="block text-sm text-muted-foreground">Thumbnail prompt<textarea className="input-dark mt-2 min-h-20 p-3 text-foreground" value={thumbnailPrompt} onChange={(event) => setThumbnailPrompt(event.target.value)} /></label>
        <label className="block text-sm text-muted-foreground">Chapters<textarea className="input-dark mt-2 min-h-20 p-3 text-foreground" value={chapters} onChange={(event) => setChapters(event.target.value)} placeholder="00:00 Intro&#10;01:20 Main idea" /></label>
      </>}
      {platform === "Instagram" && <label className="block text-sm text-muted-foreground">Caption <span className="float-right">{content.length}/2200</span><textarea aria-label="Instagram caption" maxLength={2200} className="input-dark mt-2 min-h-36 p-3 text-foreground" value={content} onChange={(event) => setContent(event.target.value)} /></label>}
      {platform !== "YouTube" && platform !== "Instagram" && <label className="block text-sm text-muted-foreground">{platform === "X" ? "Thread (one post per line)" : `${platform} post`} <span className="float-right">{platform === "X" ? `${xPosts.length} posts` : `${content.length}/${maxLength}`}</span><textarea aria-label={`${platform} post content`} maxLength={platform === "X" ? undefined : maxLength} className="input-dark mt-2 min-h-36 p-3 text-foreground" value={content} onChange={(event) => setContent(event.target.value)} /></label>}
      {platform === "Instagram" && <>
        <label className="block text-sm text-muted-foreground">Hashtags<input className="input-dark mt-2 h-11 px-3 text-foreground" value={hashtags} onChange={(event) => setHashtags(event.target.value)} placeholder="#design #creator" /></label>
        <label className="block text-sm text-muted-foreground">Reel script<textarea className="input-dark mt-2 min-h-24 p-3 text-foreground" value={reelScript} onChange={(event) => setReelScript(event.target.value)} /></label>
      </>}
      {platform === "X" && <div className="space-y-1 text-xs">{xPosts.map((post, index) => <p key={index} className={post.length > 280 ? "text-rose-700 dark:text-rose-300" : "text-muted-foreground"}>Post {index + 1}: {post.length}/280</p>)}{oversizedXPosts.length > 0 && <p role="alert" className="text-rose-700 dark:text-rose-300">Shorten each post to 280 characters before saving.</p>}</div>}
      {platform === "LinkedIn" && <p className="text-xs text-muted-foreground">LinkedIn post limit: 3,000 characters.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={saveDraft} disabled={!hasDraft || (platform === "X" && oversizedXPosts.length > 0)} className="btn-primary disabled:opacity-50"><Plus size={15} />Save draft to queue</button>
        <button type="button" onClick={() => { const image = readSocialImage(); if (image?.url) setMediaUrl(image.url); else notify("No image handoff found. Send an image from the Image module first.", "error"); }} className="btn-ghost"><ImagePlus size={15} />Use Image</button>
      </div>
      {mediaUrl && <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-3"><img src={mediaUrl} alt="Attached media preview" className="h-20 w-20 rounded-lg object-cover" /><div className="min-w-0 flex-1"><p className="text-sm font-medium text-foreground">Attached media preview</p><p className="truncate text-xs text-muted-foreground">{mediaUrl}</p></div><button type="button" className="text-xs text-muted-foreground underline" onClick={() => setMediaUrl("")}>Remove</button></div>}
    </section>
    <SocialCalendar onQueue={queuePosts} />
    <section className="mt-5 border-t border-[var(--border)] pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-base font-semibold text-foreground">Publishing queue <span className="text-sm font-normal text-muted-foreground">({queue.length})</span></h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => downloadFile("social-queue.json", JSON.stringify(queue, null, 2), "application/json")} className="btn-ghost px-3 py-2 text-xs"><Download size={14} />JSON</button>
          <button type="button" onClick={exportCsv} className="btn-ghost px-3 py-2 text-xs"><Download size={14} />CSV</button>
        </div>
      </div>
      {queue.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Your local queue is empty.</p> : <div className="mt-3 space-y-3">{queue.map((post) => <article key={post.id} className="rounded-xl border border-[var(--border)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="text-sm font-semibold text-foreground">{post.day ? `${post.day} · ` : ""}{post.platform}</span>{post.hook && <span className="text-xs text-muted-foreground">{post.hook}</span>}</div>
          <div className="flex items-center gap-2"><label className="sr-only" htmlFor={`status-${post.id}`}>Post status</label><select id={`status-${post.id}`} value={post.status ?? "Draft"} onChange={(event) => updateStatus(post, event.target.value as NonNullable<QueuedPost["status"]>)} className="input-dark h-9 px-2 text-xs"><option>Draft</option><option>Ready</option><option>Posted</option></select><button type="button" aria-label="Delete queued post" onClick={() => setQueue(removeQueuedPost(post.id))} className="icon-button"><Trash2 size={15} /></button></div>
        </div><p className="mt-2 line-clamp-5 whitespace-pre-wrap text-sm text-muted-foreground">{post.content}</p>
        {post.mediaUrl && <img src={post.mediaUrl} alt="Queued post media" className="mt-3 h-24 rounded-lg object-cover" />}
      </article>)}</div>}
    </section>
  </ToolLayout>;
}
