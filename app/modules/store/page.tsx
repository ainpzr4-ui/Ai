"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Download, ImagePlus, Lightbulb, Pencil, Plus, Trash2, Upload } from "lucide-react";
import StorefrontPreview from "@/components/StorefrontPreview";
import { notify } from "@/components/Toast";
import { useStream } from "@/hooks/useStream";
import { deleteProduct, getProducts, saveHistory, saveProduct, type DigitalProduct } from "@/lib/store";
import { downloadFile } from "@/lib/utils";

const types = ["Prompt Bundle", "Template", "E-book", "Checklist", "Notion Template"];
const newForm = () => ({ name: "", description: "", price: "", currency: "USD" as "USD" | "INR", type: types[0], checkoutUrl: "", coverPrompt: "", coverImage: "", tags: "" });
const makeId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function isProduct(value: unknown): value is DigitalProduct {
  if (!value || typeof value !== "object") return false;
  const product = value as Partial<DigitalProduct>;
  if (typeof product.id !== "string" || typeof product.name !== "string" || typeof product.description !== "string" || typeof product.price !== "string" || typeof product.createdAt !== "string") return false;
  if (product.name.trim() === "" || (product.type !== undefined && typeof product.type !== "string")) return false;
  if (product.currency !== undefined && product.currency !== "INR" && product.currency !== "USD") return false;
  if (product.tags !== undefined && (!Array.isArray(product.tags) || product.tags.some((tag) => typeof tag !== "string"))) return false;
  if (product.coverPrompt !== undefined && typeof product.coverPrompt !== "string") return false;
  if (product.coverImage !== undefined && typeof product.coverImage !== "string") return false;
  if (product.checkoutUrl !== undefined && typeof product.checkoutUrl !== "string") return false;
  if (product.checkoutUrl) {
    try { if (!["http:", "https:"].includes(new URL(product.checkoutUrl).protocol)) return false; } catch { return false; }
  }
  return true;
}

function inlineMarkdown(line: string) {
  const chunks = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return chunks.map((chunk, index) => {
    if (chunk.startsWith("**") && chunk.endsWith("**")) return <strong key={index}>{chunk.slice(2, -2)}</strong>;
    if (chunk.startsWith("`") && chunk.endsWith("`")) return <code key={index} className="rounded bg-black/10 px-1 dark:bg-white/10">{chunk.slice(1, -1)}</code>;
    if (chunk.startsWith("*") && chunk.endsWith("*")) return <em key={index}>{chunk.slice(1, -1)}</em>;
    return <span key={index}>{chunk}</span>;
  });
}
function MarkdownPreview({ value }: { value: string }) {
  return <div className="prose-sm max-w-none space-y-2 text-foreground">{value.split("\n").map((line, index) => {
    const heading = line.match(/^(#{1,3})\s+(.+)/);
    if (heading) return heading[1].length === 1 ? <h2 key={index} className="text-xl font-semibold">{inlineMarkdown(heading[2])}</h2> : heading[1].length === 2 ? <h3 key={index} className="text-lg font-semibold">{inlineMarkdown(heading[2])}</h3> : <h4 key={index} className="font-semibold">{inlineMarkdown(heading[2])}</h4>;
    if (/^\s*[-*]\s+/.test(line)) return <p key={index} className="pl-4 before:mr-2 before:content-['•']">{inlineMarkdown(line.replace(/^\s*[-*]\s+/, ""))}</p>;
    if (/^\s*\d+\.\s+/.test(line)) return <p key={index} className="pl-4">{inlineMarkdown(line.replace(/^\s*\d+\.\s+/, ""))}</p>;
    return line ? <p key={index}>{inlineMarkdown(line)}</p> : <div key={index} className="h-1" />;
  })}</div>;
}

export default function StorePage() {
  const stream = useStream();
  const inputRef = useRef<HTMLInputElement>(null);
  const [products, setProducts] = useState<DigitalProduct[]>([]);
  const [form, setForm] = useState(newForm);
  const [editingId, setEditingId] = useState("");
  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [ideaTopic, setIdeaTopic] = useState("");
  const [ideas, setIdeas] = useState("");
  const [ideaError, setIdeaError] = useState("");

  useEffect(() => setProducts(getProducts()), []);
  function setField<K extends keyof ReturnType<typeof newForm>>(key: K, value: ReturnType<typeof newForm>[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim()) return;
    if (form.checkoutUrl) {
      try { if (!["http:", "https:"].includes(new URL(form.checkoutUrl).protocol)) throw new Error(); }
      catch { notify("Checkout must be a valid HTTP or HTTPS URL.", "error"); return; }
    }
    const previous = products.find((item) => item.id === editingId);
    const product: DigitalProduct = {
      id: previous?.id ?? makeId(), name: form.name.trim(), description: form.description.trim(),
      price: form.price.trim(), currency: form.currency, type: form.type, checkoutUrl: form.checkoutUrl.trim(),
      coverPrompt: form.coverPrompt.trim(), coverImage: form.coverImage || previous?.coverImage,
      tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean), createdAt: previous?.createdAt ?? new Date().toISOString(),
    };
    const next = saveProduct(product);
    setProducts(next);
    setForm(newForm());
    setEditingId("");
    setPreviewMarkdown(false);
    notify(previous ? "Product updated." : "Product added to your catalog.");
  }
  function edit(product: DigitalProduct) {
    setEditingId(product.id);
    setForm({
      name: product.name, description: product.description, price: product.price, currency: product.currency ?? "USD",
      type: product.type ?? types[0], checkoutUrl: product.checkoutUrl ?? "", coverPrompt: product.coverPrompt ?? "", coverImage: product.coverImage ?? "", tags: product.tags?.join(", ") ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function generateIdeas() {
    setIdeaError("");
    setIdeas("");
    const result = await stream.generate("store", ideaTopic.trim() || "useful digital products for creators", { mode: "ideas", language: "English", currency: form.currency });
    setIdeas(result);
    if (result) {
      saveHistory({ id: makeId(), module: "store", prompt: ideaTopic, result, createdAt: new Date().toISOString() });
      notify("Five product concepts generated.");
    }
  }
  function generateCover() {
    if (!form.coverPrompt.trim()) { notify("Add a cover image prompt first.", "error"); return; }
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(form.coverPrompt.slice(0, 900))}?model=flux&nologo=true&width=1024&height=1024`;
    setField("coverImage", url);
  }
  function saveCoverToDraft(url: string) {
    setField("coverImage", url);
  }
  async function importCatalog(file?: File) {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const list = Array.isArray(parsed) ? parsed : (parsed as { products?: unknown })?.products;
      if (!Array.isArray(list) || !list.every(isProduct)) throw new Error("Catalog must be an array of valid products.");
      const merged = [...list, ...products];
      const unique = merged.filter((item, index) => merged.findIndex((entry) => entry.id === item.id) === index);
      unique.forEach((product) => saveProduct(product));
      setProducts(getProducts());
      notify(`${list.length} catalog product${list.length === 1 ? "" : "s"} imported.`);
    } catch (reason) { notify(reason instanceof Error ? reason.message : "Could not import catalog JSON.", "error"); }
    finally { if (inputRef.current) inputRef.current.value = ""; }
  }

  return <main className="mx-auto max-w-5xl">
    <header className="mb-7"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Ainpzr studio</p><h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Digital Product Store</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">Design product listings, preview the storefront, and connect your own checkout provider.</p></header>
    <section className="glass rounded-2xl p-4 sm:p-6">
      <h2 className="text-base font-semibold text-foreground">{editingId ? "Edit product" : "Product editor"}</h2>
      <form onSubmit={save} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm text-muted-foreground">Product title<input required maxLength={120} className="input-dark mt-2 h-11 px-3 text-foreground" value={form.name} onChange={(event) => setField("name", event.target.value)} placeholder="The focused creator toolkit" /></label>
        <label className="text-sm text-muted-foreground">Product type<select className="input-dark mt-2 h-11 px-3 text-foreground" value={form.type} onChange={(event) => setField("type", event.target.value)}>{types.map((type) => <option key={type}>{type}</option>)}</select></label>
        <div className="sm:col-span-2"><div className="flex items-center justify-between"><label htmlFor="product-description" className="text-sm text-muted-foreground">Description (Markdown supported)</label><button type="button" className="text-xs text-cyan-800 underline dark:text-cyan-300" onClick={() => setPreviewMarkdown((value) => !value)}>{previewMarkdown ? "Edit Markdown" : "Preview"}</button></div>
          {previewMarkdown ? <div className="glass mt-2 min-h-32 rounded-xl p-3"><MarkdownPreview value={form.description} /></div> : <textarea id="product-description" maxLength={5000} className="input-dark mt-2 min-h-32 w-full resize-y p-3 text-foreground" value={form.description} onChange={(event) => setField("description", event.target.value)} placeholder={"## What you'll get\n- Practical templates\n- Step-by-step guide"} />}
        </div>
        <div className="grid grid-cols-[1fr_8rem] gap-2"><label className="text-sm text-muted-foreground">Price<input aria-label="Price amount" inputMode="decimal" pattern="[0-9]+([.,][0-9]{1,2})?" className="input-dark mt-2 h-11 px-3 text-foreground" value={form.price} onChange={(event) => setField("price", event.target.value)} placeholder="19.00" /></label><label className="text-sm text-muted-foreground">Currency<select className="input-dark mt-2 h-11 px-3 text-foreground" value={form.currency} onChange={(event) => setField("currency", event.target.value as "USD" | "INR")}><option value="USD">USD $</option><option value="INR">INR ₹</option></select></label></div>
        <label className="text-sm text-muted-foreground">Checkout URL (Razorpay / Instamojo / Gumroad)<input type="url" className="input-dark mt-2 h-11 px-3 text-foreground" value={form.checkoutUrl} onChange={(event) => setField("checkoutUrl", event.target.value)} placeholder="https://checkout.example/..." /></label>
        <label className="text-sm text-muted-foreground">Cover image prompt<input className="input-dark mt-2 h-11 px-3 text-foreground" value={form.coverPrompt} onChange={(event) => setField("coverPrompt", event.target.value)} placeholder="Editorial cover art, indigo and warm gold" /></label>
        <label className="text-sm text-muted-foreground">Tags (comma-separated)<input className="input-dark mt-2 h-11 px-3 text-foreground" value={form.tags} onChange={(event) => setField("tags", event.target.value)} placeholder="productivity, creator" /></label>
        <div className="flex flex-wrap gap-2 sm:col-span-2"><button type="submit" className="btn-primary"><Plus size={15} />{editingId ? "Save product" : "Add product"}</button><button type="button" onClick={generateCover} className="btn-ghost"><ImagePlus size={15} />Generate cover with Pollinations</button>{editingId && <button type="button" className="btn-ghost" onClick={() => { setEditingId(""); setForm(newForm()); }}>Cancel edit</button>}</div>
        {form.coverImage && <div className="sm:col-span-2"><img alt="Generated product cover preview" src={form.coverImage} className="h-48 w-full rounded-xl object-cover sm:w-64" /><button type="button" onClick={() => saveCoverToDraft("")} className="mt-2 text-xs text-muted-foreground underline">Remove preview</button></div>}
      </form>
      <p className="mt-3 text-xs text-muted-foreground">Cover generation contacts Pollinations. Ainpzr does not process payments; buyers are sent to your configured checkout.</p>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4"><button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => downloadFile("ainpzr-catalog.json", JSON.stringify(products, null, 2), "application/json")}><Download size={14} />Export catalog JSON</button><button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => inputRef.current?.click()}><Upload size={14} />Import catalog JSON</button><input ref={inputRef} className="hidden" type="file" accept="application/json,.json" onChange={(event) => void importCatalog(event.target.files?.[0])} /></div>
    </section>

    <section className="glass mt-5 rounded-2xl p-4 sm:p-6"><div className="flex items-center gap-2"><Lightbulb size={17} className="text-amber-700 dark:text-amber-300" /><h2 className="text-base font-semibold text-foreground">Generate five product ideas</h2></div><p className="mt-1 text-sm text-muted-foreground">Shared AI streaming generates five ideas with suggested pricing in your selected currency.</p><div className="mt-3 flex flex-col gap-2 sm:flex-row"><label htmlFor="idea-topic" className="sr-only">Idea market or topic</label><input id="idea-topic" className="input-dark h-11 flex-1 px-3 text-foreground" value={ideaTopic} onChange={(event) => setIdeaTopic(event.target.value)} placeholder="Topic or audience (optional)" /><button type="button" disabled={stream.isStreaming} className="btn-primary disabled:opacity-50" onClick={() => void generateIdeas()}>{stream.isStreaming ? "Generating…" : "Generate ideas"}</button></div>    {(ideaError || stream.error) && <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{ideaError || stream.error}</p>}{(ideas || stream.tokens) && <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-[var(--border)] p-4 text-sm leading-6 text-foreground">{ideas || stream.tokens}{stream.isStreaming && <span className="stream-cursor" aria-label="Generating" />}</pre>}</section>

    <section className="glass mt-5 rounded-2xl p-4 sm:p-6"><h2 className="text-base font-semibold text-foreground">Catalog products <span className="text-sm font-normal text-muted-foreground">({products.length})</span></h2>{products.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Your catalog is empty.</p> : <div className="mt-3 grid gap-3 sm:grid-cols-2">{products.map((product) => <article key={product.id} className="rounded-xl border border-[var(--border)] p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold text-foreground">{product.name}</h3><p className="mt-1 text-xs uppercase text-muted-foreground">{product.type} · {product.currency ?? "USD"}</p></div><span className="font-semibold text-foreground">{product.currency === "INR" ? "₹" : "$"}{product.price || "—"}</span></div>{product.description && <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-muted-foreground">{product.description}</p>}{product.coverImage && <img src={product.coverImage} alt={`${product.name} cover`} className="mt-3 h-28 w-full rounded-lg object-cover" />}<div className="mt-3 flex flex-wrap gap-2"><button type="button" className="btn-ghost px-3 py-2 text-xs" onClick={() => edit(product)}><Pencil size={13} />Edit</button><button type="button" aria-label={`Delete ${product.name}`} className="btn-ghost px-3 py-2 text-xs text-rose-700 dark:text-rose-300" onClick={() => setProducts(deleteProduct(product.id))}><Trash2 size={13} />Delete</button></div></article>)}</div>}
      <StorefrontPreview products={products} />
    </section>
  </main>;
}
