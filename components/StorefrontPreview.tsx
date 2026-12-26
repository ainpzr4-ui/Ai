"use client";

import { useRef, useState } from "react";
import { ExternalLink, ShoppingBag, X } from "lucide-react";
import { notify } from "@/components/Toast";
import type { DigitalProduct } from "@/lib/store";
import { copyText } from "@/lib/utils";
import { useFocusTrap } from "@/hooks/useFocusTrap";

type Props = { products: DigitalProduct[] };

export default function StorefrontPreview({ products }: Props) {
  const [selected, setSelected] = useState<DigitalProduct | null>(null);
  const [instructions, setInstructions] = useState("");
  const dialogRef = useRef<HTMLElement>(null);
  useFocusTrap(Boolean(selected), dialogRef);

  async function copyInstructions() {
    try { await copyText(instructions); notify("Payment instructions copied."); }
    catch { notify("Clipboard access is unavailable in this browser.", "error"); }
  }

  return <>
    <section className="mt-6 border-t border-[var(--border)] pt-5">
      <div className="flex items-center gap-2"><ShoppingBag size={17} className="text-violet-700 dark:text-violet-300" /><h2 className="text-base font-semibold text-foreground">Storefront preview</h2><span className="text-xs text-muted-foreground">Public-style local preview</span></div>
      {products.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Add products to preview your storefront.</p> : <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <article key={product.id} className="glass card-hover overflow-hidden rounded-2xl">
        {product.coverImage ? <img src={product.coverImage} alt={`${product.name} cover`} className="h-40 w-full object-cover" /> : <div className="flex h-40 items-center justify-center bg-gradient-to-br from-violet-500/25 via-pink-500/10 to-amber-400/20"><ShoppingBag size={32} className="text-violet-800 dark:text-violet-200" /></div>}
        <div className="p-4"><div className="flex items-start justify-between gap-2"><h3 className="font-semibold text-foreground">{product.name}</h3><span className="shrink-0 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200">{product.currency === "INR" ? "₹" : "$"}{product.price || "—"}</span></div>
          <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">{product.type ?? "Digital product"}</p><p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-muted-foreground">{product.description}</p>
          {product.tags?.length ? <div className="mt-3 flex flex-wrap gap-1">{product.tags.map((tag) => <span key={tag} className="rounded-full border border-[var(--border)] px-2 py-0.5 text-xs text-muted-foreground">{tag}</span>)}</div> : null}
          <div className="mt-4 flex gap-2"><button type="button" onClick={() => { if (product.checkoutUrl) window.open(product.checkoutUrl, "_blank", "noopener,noreferrer"); else setSelected(product); }} className="btn-primary flex-1">Buy</button><button type="button" onClick={() => setSelected(product)} className="btn-ghost px-3 text-xs">Payment info</button></div>
        </div>
      </article>)}</div>}
    </section>
    {selected && <div role="presentation" className="fixed inset-0 z-[80] grid place-items-center bg-black/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="payment-title" tabIndex={-1} className="glass w-full max-w-lg rounded-2xl p-5 shadow-2xl">
        <div className="flex items-center justify-between"><h2 id="payment-title" className="text-lg font-semibold text-foreground">Payment details · {selected.name}</h2><button type="button" aria-label="Close payment details" className="icon-button" onClick={() => setSelected(null)}><X size={17} /></button></div>
        {selected.checkoutUrl && <a className="mt-3 inline-flex items-center gap-2 text-sm text-cyan-800 underline dark:text-cyan-300" href={selected.checkoutUrl} target="_blank" rel="noopener noreferrer">Open configured checkout <ExternalLink size={14} /></a>}
        <label className="mt-4 block text-sm text-muted-foreground">Payment instructions<textarea className="input-dark mt-2 min-h-32 p-3 text-foreground" value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Add your preferred payment method, reference, and delivery steps." /></label>
        <p className="mt-2 text-xs text-muted-foreground">Ainpzr does not process payments. Configure a Razorpay, Instamojo, or Gumroad checkout URL in the product editor.</p>
        <div className="mt-4 flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setSelected(null)}>Close</button><button type="button" className="btn-primary" onClick={() => void copyInstructions()}>Copy instructions</button></div>
      </section>
    </div>}
  </>;
}
