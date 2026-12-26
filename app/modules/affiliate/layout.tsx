import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata("Affiliate Link Manager", "Create tracked affiliate links with campaign parameters and local click counts.", "/modules/affiliate");
export default function AffiliateLayout({ children }: Readonly<{ children: ReactNode }>) { return children; }
