import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("Privacy", "Learn how Ainpzr handles local workspace data, provider requests, and browser keys.", "/privacy");
export default function PrivacyLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
