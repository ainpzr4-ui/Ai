"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getFirstUseDate } from "@/lib/store";

export default function Footer() {
  const [firstUse, setFirstUse] = useState("");
  useEffect(() => setFirstUse(getFirstUseDate()), []);
  return (
    <footer className="mt-16 flex flex-col gap-3 border-t border-white/[0.06] pt-5 text-center text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:text-left">
      <span>© {new Date().getFullYear()} Ainpzr™ · First use: {firstUse || "—"}</span>
      <nav aria-label="Legal" className="flex justify-center gap-4"><Link className="hover:text-slate-300" href="/privacy">Privacy</Link><Link className="hover:text-slate-300" href="/terms">Terms</Link><a className="hover:text-slate-300" href="https://github.com/ainpzr4-ui/Ai">Source</a></nav>
    </footer>
  );
}
