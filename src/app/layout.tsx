import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Metrics } from "@/components/Metrics";
import { introOnceScript } from "@/components/home/IntroOnce";

// Big Shoulders' opsz axis replaces "Big Shoulders Display": at display
// sizes the browser picks the display cut on its own (font-optical-sizing).
const bigShoulders = Big_Shoulders({
  variable: "--font-big-shoulders",
  subsets: ["latin"],
  axes: ["opsz"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ben Holland — Design Engineer",
  description:
    "Ben Holland is a design engineer in San Francisco who designs and builds digital products, from the brand to the code.",
};

// Ben Dec 17: let the see-through header run up under the iPhone status
// bar (cover + safe-area padding on SiteHeader) instead of a solid tint.
// (A theme-color meta would make Safari paint that strip solid.)
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bigShoulders.variable} ${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introOnceScript }} />
        {/* Light mode if chosen before (dark is the default), before paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("bh-theme")==="light"){document.documentElement.dataset.theme="light";addEventListener("DOMContentLoaded",function(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.content="#f4f1ea"})}}catch(e){}`,
          }}
        />
      </head>
      <body>
        {children}
        <Metrics />
      </body>
    </html>
  );
}
