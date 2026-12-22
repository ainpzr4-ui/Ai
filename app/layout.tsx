import type { Metadata } from "next";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai";

export const metadata: Metadata = {
  title: "Ainpzr™ — AI Creative Workspace",
  description: "Create code, video scripts, images, copy, social posts, affiliate links, products, and voice content with Ainpzr™.",
  applicationName: "Ainpzr™",
  metadataBase: new URL("https://ainpzr4-ui.github.io/Ai/"),
  icons: { icon: `${basePath}/icons/favicon.svg`, apple: `${basePath}/icons/apple-touch-icon.svg` },
  manifest: `${basePath}/manifest.json`,
  openGraph: {
    title: "Ainpzr™ — AI Creative Workspace",
    description: "Your all-in-one AI studio for ideas, content, and digital products.",
    siteName: "Ainpzr™",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1440px]">
          <Sidebar />
          <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
            {children}
            <Footer />
          </main>
        </div>
      </body>
    </html>
  );
}
