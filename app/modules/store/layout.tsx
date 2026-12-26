import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("Digital Product Store", "Plan and organize digital product listings in a private local catalog.", "/modules/store");
export default function StoreLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
