"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Download, ExternalLink, Link2, Pencil, QrCode, Search, Trash2 } from "lucide-react";
import { notify } from "@/components/Toast";
import { buildBioPage } from "@/lib/bioPage";
import { deleteAffiliateLink, getAffiliateLinks, saveAffiliateLink, trackAffiliateClick, updateAffiliateLink, type AffiliateLink } from "@/lib/store";
import { base62, downloadFile, getBasePath } from "@/lib/utils";
import { qrImageUrl } from "@/lib/qr";

const sources = ["instagram", "youtube", "facebook", "x", "linkedin", "newsletter", "custom"];
const mediums = ["social", "video", "email", "cpc", "affiliate", "custom"];
const campaigns = ["launch", "evergreen", "spring-sale", "creator-partnership", "custom"];
const newLink = () => ({ name: "", destination: "", source: "instagram", medium: "social", campaign: "", tags: "" });
const id = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const csv = (text: string) => `"${text.replace(/"/g, '""')}"`;

export default function AffiliatePage() {
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [form, setForm] = useState(newLink);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [bioTitle, setBioTitle] = useState("My favorite links");

  const refresh = useCallback(() => setLinks(getAffiliateLinks()), []);
  useEffect(() => {
    refresh();
    const hash = window.location.hash;
    const slug = hash.match(/^#\/l\/([A-Za-z0-9]+)$/)?.[1] ?? hash.match(/^#([A-Za-z0-9]{4,})$/)?.[1];
    if (!slug) return;
    const link = getAffiliateLinks().find((item) => item.shortCode === slug && item.active !== false);
    if (link) {
      try {
        const destination = new URL(link.destination);
        if (!["http:", "https:"].includes(destination.protocol)) throw new Error();
        setLinks(trackAffiliateClick(link.id));
        window.location.replace(destination.toString());
      } catch {
        setError("This saved short link has an invalid destination and cannot be opened.");
      }
    }
  }, [refresh]);

  const filtered = useMemo(() => links.filter((link) => {
    const text = `${link.name} ${link.destination} ${(link.tags ?? []).join(" ")}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (filter === "all" || (filter === "active" ? link.active !== false : link.active === false));
  }), [filter, links, search]);
  function setField(key: keyof ReturnType<typeof newLink>, value: string) { setForm((current) => ({ ...current, [key]: value })); }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const url = new URL(form.destination.trim());
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Use a valid HTTP or HTTPS destination.");
      const source = form.source.trim();
      const medium = form.medium.trim();
      const campaign = form.campaign.trim();
      if (source) url.searchParams.set("utm_source", source);
      if (medium) url.searchParams.set("utm_medium", medium);
      if (campaign) url.searchParams.set("utm_campaign", campaign);
      const previous = links.find((link) => link.id === editingId);
      let slug = previous?.shortCode ?? base62(7);
      while (!previous && links.some((item) => item.shortCode === slug)) slug = base62(7);
      const link: AffiliateLink = {
        id: previous?.id ?? id(), name: form.name.trim() || url.hostname, destination: url.toString(),
        shortCode: slug, clicks: previous?.clicks ?? 0, createdAt: previous?.createdAt ?? new Date().toISOString(),
        source, medium, campaign, tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean), active: previous?.active ?? true,
      };
      setLinks(previous ? updateAffiliateLink(link) : saveAffiliateLink(link));
      setForm(newLink());
      setEditingId("");
      notify(previous ? "Link updated." : "Tracked link created.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Enter a valid destination.");
    }
  }
  function edit(link: AffiliateLink) {
    setEditingId(link.id);
    setForm({ name: link.name, destination: link.destination, source: link.source ?? "", medium: link.medium ?? "", campaign: link.campaign ?? "", tags: link.tags?.join(", ") ?? "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function trackedUrl(link: AffiliateLink) {
    return `${window.location.origin}${getBasePath()}/modules/affiliate/#/l/${link.shortCode}`;
  }
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); notify("Copied to clipboard."); }
    catch { notify("Clipboard access is unavailable in this browser.", "error"); }
  }
  async function downloadQr(link: AffiliateLink) {
    try {
      const response = await fetch(qrImageUrl(trackedUrl(link)));
      if (!response.ok) throw new Error(`QR download failed (${response.status}).`);
      const objectUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `${link.shortCode}-qr.png`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch {
      const anchor = document.createElement("a");
      anchor.href = qrImageUrl(trackedUrl(link));
      anchor.target = "_blank";
      anchor.rel = "noreferrer";
      anchor.click();
      notify("QR image opened in a new tab; use Save image to download it.");
    }
  }
  function exportCsv() {
    const rows = [["name", "destination", "shortCode", "clicks", "source", "medium", "campaign", "tags", "active"], ...links.map((link) => [
      link.name, link.destination, link.shortCode, String(link.clicks), link.source ?? "", link.medium ?? "", link.campaign ?? "", (link.tags ?? []).join("|"), String(link.active !== false),
    ])];
    downloadFile("affiliate-links.csv", rows.map((row) => row.map(csv).join(",")).join("\r\n"), "text/csv;charset=utf-8");
  }
  function simulateClick(link: AffiliateLink) {
    setLinks(trackAffiliateClick(link.id));
    notify("Local test click recorded. This does not track public visits.");
  }
  function remove(link: AffiliateLink) {
    setLinks(deleteAffiliateLink(link.id));
    if (editingId === link.id) { setEditingId(""); setForm(newLink()); }
  }

  return <main className="mx-auto max-w-5xl">
    <header className="mb-7"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Ainpzr studio</p><h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Affiliate Link Manager</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">Build attributed links, organize campaigns, and measure browser-local test clicks.</p></header>
    <section className="glass rounded-2xl p-4 sm:p-6">
      <h2 className="text-base font-semibold text-foreground">{editingId ? "Edit tracked link" : "Create a UTM-tagged link"}</h2>
      <form onSubmit={save} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm text-muted-foreground">Link name<input className="input-dark mt-2 h-11 px-3 text-foreground" value={form.name} onChange={(event) => setField("name", event.target.value)} placeholder="Spring launch" /></label>
        <label className="text-sm text-muted-foreground">Destination URL<input className="input-dark mt-2 h-11 px-3 text-foreground" type="url" required value={form.destination} onChange={(event) => setField("destination", event.target.value)} placeholder="https://example.com/product" /></label>
        <label className="text-sm text-muted-foreground">UTM source<select className="input-dark mt-2 h-11 px-3 text-foreground" value={sources.includes(form.source) ? form.source : "custom"} onChange={(event) => setField("source", event.target.value === "custom" ? "" : event.target.value)}>{sources.map((item) => <option key={item}>{item}</option>)}</select>{(!sources.includes(form.source) || form.source === "") && <input className="input-dark mt-2 h-10 px-3 text-foreground" value={form.source} onChange={(event) => setField("source", event.target.value)} placeholder="Custom source" />}</label>
        <label className="text-sm text-muted-foreground">UTM medium<select className="input-dark mt-2 h-11 px-3 text-foreground" value={mediums.includes(form.medium) ? form.medium : "custom"} onChange={(event) => setField("medium", event.target.value === "custom" ? "" : event.target.value)}>{mediums.map((item) => <option key={item}>{item}</option>)}</select>{(!mediums.includes(form.medium) || form.medium === "") && <input className="input-dark mt-2 h-10 px-3 text-foreground" value={form.medium} onChange={(event) => setField("medium", event.target.value)} placeholder="Custom medium" />}</label>
        <label className="text-sm text-muted-foreground">UTM campaign<select className="input-dark mt-2 h-11 px-3 text-foreground" value={campaigns.includes(form.campaign) ? form.campaign : "custom"} onChange={(event) => setField("campaign", event.target.value === "custom" ? "" : event.target.value)}>{campaigns.map((item) => <option key={item}>{item}</option>)}</select><input className="input-dark mt-2 h-10 px-3 text-foreground" value={form.campaign} onChange={(event) => setField("campaign", event.target.value)} placeholder="Campaign identifier" /></label>
        <label className="text-sm text-muted-foreground">Tags (comma-separated)<input className="input-dark mt-2 h-11 px-3 text-foreground" value={form.tags} onChange={(event) => setField("tags", event.target.value)} placeholder="launch, partner" /></label>
        <div className="flex flex-wrap gap-2 sm:col-span-2"><button className="btn-primary" type="submit"><Link2 size={16} />{editingId ? "Save changes" : "Create link"}</button>{editingId && <button type="button" className="btn-ghost" onClick={() => { setEditingId(""); setForm(newLink()); }}>Cancel</button>}</div>
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{error}</p>}
      <p className="mt-3 text-xs leading-5 text-muted-foreground">Short links and click counts work only in this browser. Public tracking requires a server. QR codes are rendered by api.qrserver.com and receive the encoded URL.</p>
    </section>

    <section className="glass mt-5 rounded-2xl p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center"><h2 className="flex-1 text-base font-semibold text-foreground">Your links <span className="text-sm font-normal text-muted-foreground">({links.length})</span></h2>
        <label className="relative"><Search className="absolute left-3 top-3 text-muted-foreground" size={15} /><input aria-label="Search links" className="input-dark h-10 pl-9 pr-3 text-sm text-foreground" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, URL, tags" /></label>
        <select aria-label="Filter links" className="input-dark h-10 px-3 text-sm text-foreground" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All links</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
      </div>
      <div className="mt-3 flex flex-wrap gap-2"><button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => downloadFile("affiliate-links.json", JSON.stringify(links, null, 2), "application/json")}><Download size={14} />Export JSON</button><button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={exportCsv}><Download size={14} />Export CSV</button></div>
      {filtered.length === 0 ? <p className="mt-5 text-sm text-muted-foreground">No matching links yet.</p> : <div className="mt-4 grid gap-3">{filtered.map((link) => <article key={link.id} className="rounded-xl border border-[var(--border)] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-foreground">{link.name}</h3><span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-800 dark:text-emerald-300">{link.clicks} local clicks</span>{link.active === false && <span className="text-xs text-muted-foreground">Inactive</span>}</div><p className="mt-1 break-all text-xs text-muted-foreground">{link.destination}</p><p className="mt-2 break-all text-xs text-cyan-800 dark:text-cyan-300">{trackedUrl(link)}</p><p className="mt-1 text-xs text-muted-foreground">source: {link.source || "—"} · medium: {link.medium || "—"} · campaign: {link.campaign || "—"}</p>{link.tags?.length ? <div className="mt-2 flex flex-wrap gap-1">{link.tags.map((tag) => <span key={tag} className="rounded-full border border-[var(--border)] px-2 py-0.5 text-xs text-muted-foreground">{tag}</span>)}</div> : null}
          <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => void copy(trackedUrl(link))} className="btn-ghost px-3 py-2 text-xs">Copy short link</button><button type="button" onClick={() => simulateClick(link)} className="btn-ghost px-3 py-2 text-xs">Test click</button><a href={qrImageUrl(trackedUrl(link))} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-2 text-xs"><QrCode size={14} />QR preview</a><button type="button" onClick={() => void downloadQr(link)} className="btn-ghost px-3 py-2 text-xs"><Download size={14} />Download QR</button><button type="button" onClick={() => { const updated = { ...link, active: link.active === false }; setLinks(updateAffiliateLink(updated)); }} className="btn-ghost px-3 py-2 text-xs">{link.active === false ? "Activate" : "Deactivate"}</button><button type="button" onClick={() => edit(link)} className="btn-ghost px-3 py-2 text-xs"><Pencil size={14} />Edit</button><button type="button" aria-label={`Delete ${link.name}`} onClick={() => remove(link)} className="btn-ghost px-3 py-2 text-xs text-rose-700 dark:text-rose-300"><Trash2 size={14} />Delete</button><a href={link.destination} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-2 text-xs"><ExternalLink size={14} />Open destination</a></div>
        </div><img src={qrImageUrl(trackedUrl(link))} width="100" height="100" loading="lazy" alt={`QR code for ${link.name}`} className="h-[100px] w-[100px] rounded-lg border border-[var(--border)] bg-white p-1" /></div>
      </article>)}</div>}
    </section>

    <section className="glass mt-5 rounded-2xl p-4 sm:p-6"><h2 className="text-base font-semibold text-foreground">Link-in-bio page generator</h2><p className="mt-1 text-sm text-muted-foreground">Export a standalone, static Aurora-themed HTML page containing active links only.</p><div className="mt-3 flex flex-col gap-2 sm:flex-row"><label htmlFor="bio-title" className="sr-only">Bio page title</label><input id="bio-title" className="input-dark h-11 flex-1 px-3 text-foreground" value={bioTitle} onChange={(event) => setBioTitle(event.target.value)} /><button type="button" className="btn-primary" onClick={() => { const active = links.filter((link) => link.active !== false); if (!active.length) { notify("Create an active link before exporting your bio page.", "error"); return; } downloadFile("ainpzr-link-in-bio.html", buildBioPage(bioTitle.trim() || "My links", active), "text/html;charset=utf-8"); }}><Download size={15} />Download HTML</button></div></section>
  </main>;
}
