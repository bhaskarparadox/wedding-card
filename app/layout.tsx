import type { Metadata, Viewport } from "next";
import config from "@/config/wedding.config";
import "./globals.css";
import "./_wedding.css";

export const metadata: Metadata = {
  title: `${config.coupleNames.groom} ও ${config.coupleNames.bride}র বিয়ের চিঠি`,
  description: `${config.coupleNamesScript} · ${config.dateDisplay.day} ${config.dateDisplay.monthYear} · ${config.venue.name}`,
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    title: `আমাদের বিয়ের চিঠি · ${config.coupleNamesScript}`,
    description: "সপরিবারে সাদর আমন্ত্রণ। খামটি খুলে দেখুন।",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: `${config.coupleNamesScript}র বিয়ে` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${config.coupleNamesScript}র বিয়ের চিঠি`,
    description: `${config.dateDisplay.day} ${config.dateDisplay.monthYear} · ${config.venue.name}`,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#4e0912",
};

// display=block prevents a font-swap flash on the envelope and hero names:
// glyphs stay invisible for up to ~3s while fonts load, then paint once in
// their true font — no FOUT reflow when Galada arrives mid-view.
const GOOGLE_FONTS =
  "https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400;600&family=Atma:wght@500;700&family=Baloo+Da+2:wght@500;700&family=Cormorant+Garamond:ital,wght@1,500&family=Galada&family=Great+Vibes&family=Hind+Siliguri:wght@400;600&family=Noto+Serif+Bengali:wght@400;600&family=Tiro+Bangla&display=block";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={config.locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={GOOGLE_FONTS} />
        {config.titleArtwork && <link rel="preload" as="image" href={config.titleArtwork} />}
      </head>
      <body>{children}</body>
    </html>
  );
}
