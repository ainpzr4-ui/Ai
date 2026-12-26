import type { Metadata } from "next";

const site = "https://ainpzr4-ui.github.io/Ai";

export function createPageMetadata(title: string, description: string, route: string): Metadata {
  const url = `${site}${route === "/" ? "/" : `${route.replace(/\/$/, "")}/`}`;
  const pageTitle = `${title} | Ainpzr™`;
  return {
    title: pageTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: pageTitle,
      description,
      url,
      siteName: "Ainpzr™",
      type: "website",
      images: [{ url: `${site}/og.svg`, width: 1200, height: 630, alt: "Ainpzr AI Creative Workspace" }],
    },
    twitter: { card: "summary_large_image", title: pageTitle, description, images: [`${site}/og.svg`] },
  };
}
