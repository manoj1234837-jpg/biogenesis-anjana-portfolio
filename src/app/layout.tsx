import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Anjana's Portfolio | Anjana T.H.", template: "%s | Anjana's Portfolio" },
  description: "Anjana T.H.'s biotechnology portfolio, exploring molecular biology, genetic engineering and biological innovation.",
  openGraph: {
    title: "Anjana's Portfolio",
    description: "Exploring life at the molecular level with Anjana T.H.",
    type: "website",
    siteName: "Anjana's Portfolio"
  },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
