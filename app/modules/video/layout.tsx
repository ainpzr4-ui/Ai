import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("AI Video Engine", "Create scripts, storyboards, voiceovers, visual search terms, and subtitle files.", "/modules/video");
export default function VideoLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
