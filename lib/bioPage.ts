import type { AffiliateLink } from "@/lib/store";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}

export function buildBioPage(title: string, links: AffiliateLink[]): string {
  const cards = links.filter((link) => link.active !== false).flatMap((link) => {
    try {
      const destination = new URL(link.destination);
      if (!["http:", "https:"].includes(destination.protocol)) return [];
      return [`<a href="${escapeHtml(destination.toString())}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.name)}</a>`];
    } catch { return []; }
  }).join("\n");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 10% 5%,#312e81,transparent 45%),radial-gradient(ellipse at 90% 90%,#831843,transparent 45%),#09090f;color:#f8fafc;font:16px/1.5 system-ui,sans-serif}
main{width:min(100%,520px);text-align:center}.mark{width:72px;height:72px;margin:0 auto 18px;border-radius:24px;background:linear-gradient(135deg,#7c3aed,#ec4899,#f59e0b);box-shadow:0 12px 48px #7c3aed55}
h1{margin:0 0 24px;font-size:clamp(28px,8vw,40px);letter-spacing:-.04em}nav{display:grid;gap:12px}a{padding:16px 20px;border:1px solid #ffffff25;border-radius:16px;background:#ffffff12;color:#fff;text-decoration:none;font-weight:650;backdrop-filter:blur(14px);transition:transform .2s,background .2s}a:hover{transform:translateY(-2px);background:#ffffff20}footer{margin-top:24px;color:#cbd5e1;font-size:12px}
</style></head><body><main><div class="mark" aria-hidden="true"></div><h1>${escapeHtml(title)}</h1><nav aria-label="Links">${cards}</nav><footer>Made with Ainpzr</footer></main></body></html>`;
}
