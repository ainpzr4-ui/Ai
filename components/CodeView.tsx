import type { ReactNode } from "react";

const tokenPattern = /(#[!].*[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|def|class|return|export|default|import|from|if|else|elif|for|while|try|catch|finally|async|await|SELECT|FROM|WHERE|JOIN|INSERT|UPDATE|CREATE|DROP|true|false|None|null|undefined)\b|\b\d+(?:\.\d+)?\b|<\/?[A-Za][A-Za0-9:-]*)/g;

function colorFor(token: string) {
  if (token.startsWith("//") || token.startsWith("/*")) return "text-slate-500";
  if (/^["'`]/.test(token)) return "text-emerald-300";
  if (/^\d/.test(token)) return "text-amber-300";
  return "text-sky-300";
}

export default function CodeView({ code }: { code: string }) {
  const pieces: ReactNode[] = [];
  let cursor = 0;
  for (const match of code.matchAll(tokenPattern)) {
    const index = match.index ?? 0;
    if (index > cursor) pieces.push(code.slice(cursor, index));
    const token = match[0];
    pieces.push(<span className={colorFor(token)} key={`${index}-${token}`}>{token}</span>);
    cursor = index + token.length;
  }
  if (cursor < code.length) pieces.push(code.slice(cursor));
  return <pre className="overflow-x-auto whitespace-pre-wrap break-words p-5 text-sm leading-7 text-slate-200"><code>{pieces}</code></pre>;
}
