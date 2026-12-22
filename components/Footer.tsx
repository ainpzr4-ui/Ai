"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getFirstUseDate } from "@/lib/store";

export default function Footer() {
  const [firstUse, setFirstUse] = useState("");
  useEffect(() => setFirstUse(getFirstUseDate()), []);
  return (
    <footer className="mt-16 flex flex-col gap-4 border-t border-[var(--border)] pt-6 text-center text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:text-left">
      <div><span className="font-semibold text-text">Ainpzr™</span> · © {new Date().getFullYear()} · First use: {firstUse || "—"} · v1.0.0</div>
      <nav aria-label="Legal" className="flex justify-center gap-4"><Link className="hover:text-text" href="/privacy">Privacy</Link><Link className="hover:text-text" href="/terms">Terms</Link><a className="hover:text-text" href="https://github.com/ainpzr4-ui/Ai">Source</a></nav>
    </footer>
  );
}
