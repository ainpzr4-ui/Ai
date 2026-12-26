import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("AI Code Builder", "Generate, preview, explain, test, and refine code with Ainpzr.", "/modules/code");
export default function CodeLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
