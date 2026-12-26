import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("Voice & Music Studio", "Write voice scripts, podcast outlines, and music direction for creative projects.", "/modules/voice");
export default function VoiceLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
