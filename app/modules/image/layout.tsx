import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("AI Image & Design", "Shape detailed image prompts, create variations, and collect visual references.", "/modules/image");
export default function ImageLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
