import type { Metadata } from "next";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ainpzr™ — AI Creative Workspace",
  description: "Create code, video scripts, images, copy, social posts, affiliate links, products, and voice content with Ainpzr™.",
  applicationName: "Ainpzr™",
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
            <footer className="mt-16 border-t border-white/[0.06] pt-5 text-center text-xs text-slate-600">
              © {new Date().getFullYear()} Ainpzr™ · Create with clarity.
            </footer>
          </main>
        </div>
      </body>
    </html>
  );
}
