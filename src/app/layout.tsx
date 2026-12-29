import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { origin } from "@/lib/site";
import { profile } from "@/data/portfolio";
import "./globals.css";
import "./work.css";
import "./story.css";
import "./world.css";
const sans = localFont({
  src: "./fonts/geist.woff2",
  weight: "100 900",
  variable: "--font-sans",
  display: "swap",
});
const hand = localFont({
  src: "./fonts/hand.woff2",
  weight: "700",
  variable: "--font-hand",
  display: "swap",
});
const mono = localFont({
  preload: false,
  src: "./fonts/mono.woff2",
  weight: "100 900",
  variable: "--font-mono",
  display: "swap",
});
export const viewport: Viewport = {
  themeColor: "#f5f4ee",
  viewportFit: "cover",
};
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  icons: { icon: "/icon.svg" },
  title: profile.name,
  authors: [{ name: profile.name }],
  robots: { index: true, follow: true },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Select the first frame before paint, including on the static export. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
        if(location.pathname === "/" && !location.hash && !sessionStorage.getItem("pk-world-entered") &&
           window.WebGL2RenderingContext && !matchMedia("(prefers-reduced-motion: reduce)").matches &&
           !navigator.connection?.saveData) document.documentElement.dataset.launch="true"
      } catch {}`,
          }}
        />
      </head>
      <body
        className={sans.variable + " " + mono.variable + " " + hand.variable}
      >
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
        <noscript>
          <style>
            {
              ".js-only,.menu-toggle,.core-interface,.layer-tabs,.signal-controls,.view-switch,.open-preview{display:none!important}"
            }
          </style>
        </noscript>
      </body>
    </html>
  );
}
