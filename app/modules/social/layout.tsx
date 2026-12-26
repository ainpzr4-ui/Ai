import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("Social Media Studio", "Write platform-aware social content and manage a browser-local publishing queue.", "/modules/social");
export default function SocialLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
