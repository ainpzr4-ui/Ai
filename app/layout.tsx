import type { Metadata } from "next";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import AuroraBackground from "@/components/AuroraBackground";
import Onboarding from "@/components/Onboarding";
import ErrorBoundary from "@/components/ErrorBoundary";
import OfflineBanner from "@/components/OfflineBanner";
import InstallPrompt from "@/components/InstallPrompt";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ai";

export const metadata: Metadata = {
  title: "Ainpzr™ — AI Creative Workspace",
  description: "Create code, video scripts, images, copy, social posts, affiliate links, products, and voice content with Ainpzr™.",
  applicationName: "Ainpzr™",
  metadataBase: new URL("https://ainpzr4-ui.github.io/Ai/"),
  icons: { icon: `${basePath}/icons/favicon.svg`, apple: `${basePath}/icons/apple-touch-icon.svg` },
  manifest: `${basePath}/manifest.json`,
  keywords: ["AI workspace", "AI code generator", "video script", "copywriter", "design prompts"],
  alternates: { canonical: "https://ainpzr4-ui.github.io/Ai/" },
  openGraph: {
    title: "Ainpzr™ — AI Creative Workspace",
    description: "Your all-in-one AI studio for ideas, content, and digital products.",
    siteName: "Ainpzr™",
    type: "website",
    url: "https://ainpzr4-ui.github.io/Ai/",
    images: [{ url: `${basePath}/og.svg`, width: 1200, height: 630, alt: "Ainpzr AI Creative Workspace" }],
  },
  twitter: { card: "summary_large_image", title: "Ainpzr — AI Creative Workspace", description: "Create code, video, design, copy, social, store, and voice content.", images: [`${basePath}/og.svg`] },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem("ainpzr:theme");var d=t==="light"?"light":t==="dark"?"dark":(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.theme=d;document.documentElement.style.colorScheme=d}catch(e){}})()` }} />
        <link rel="preconnect" href="https://api.groq.com" />
        <link rel="preconnect" href="https://generativelanguage.googleapis.com" />
        <link rel="preconnect" href="https://image.pollinations.ai" />
      </head>
      <body>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <AuroraBackground />
        <ErrorBoundary>
          <Navbar />
          <OfflineBanner />
          <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1440px]">
            <Sidebar />
            <main id="main-content" className="min-w-0 flex-1 px-4 py-8 pb-24 sm:px-6 lg:px-10 lg:py-10 lg:pb-10">
              {children}
              <Footer />
            </main>
          </div>
          <Onboarding />
        </ErrorBoundary>
        <InstallPrompt />
        <ServiceWorkerRegister />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Ainpzr™", applicationCategory: "BusinessApplication", operatingSystem: "Web", description: "A browser-first AI creative workspace for code, video, design, copy, social, store, affiliate, and voice.", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }) }} />
      </body>
    </html>
  );
}
