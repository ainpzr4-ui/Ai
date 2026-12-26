import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("Settings", "Manage browser-local API keys, theme, backups, and your Ainpzr workspace.", "/settings");
export default function SettingsLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
