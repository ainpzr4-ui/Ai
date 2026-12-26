import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("AI Copywriter", "Draft blogs, ads, emails, SEO articles, and social captions with Ainpzr.", "/modules/copy");
export default function CopyLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
