import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("Terms of Use", "Review the terms and limitations for using the Ainpzr creative workspace.", "/terms");
export default function TermsLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
