import "./features.css";
import type { Metadata } from "next";
import "./globals.css";
import "./companion.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
export const metadata: Metadata = {
  title: { default: "Project Prime", template: "%s | Project Prime" },
  description:
    "Play Project Prime. Explore 26 native arenas, master seven classic modes and track your Hunter License.",
  metadataBase: new URL("https://projectprime.gg"),
  openGraph: { siteName: "Project Prime", images: ["/art/horizon.webp"] },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#content" className="skip">
          Skip to content
        </a>
        <SiteHeader />
        <div id="content" tabIndex={-1}>
          {children}
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
