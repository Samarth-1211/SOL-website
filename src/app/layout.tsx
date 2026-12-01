import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Motion, motionBootScript } from "@/components/motion/Motion";
import { Inter } from "next/font/google";
import { BagProvider } from "@/components/bag/BagProvider";
import { BagToast } from "@/components/bag/BagToast";
import { Header, type SearchItem } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getCategory, products } from "@/data/catalog";
import { withImages } from "@/lib/images";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "S.O.L — Soul of Lifestyle | Men's Clothing, Footwear & Accessories",
    template: "%s | S.O.L",
  },
  description:
    "Shop considered menswear: shirts, graphic sweatshirts, half-zips, track pants and trousers. Free delivery over ₹2,999 and free 30-day returns.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

/** Lightweight product index for the header search and bag toast. */
const searchIndex: SearchItem[] = products.map((p) => {
  const { images } = withImages(p);
  return {
    slug: p.slug,
    name: p.name,
    price: p.price,
    // Searchable text — category plus colour, so "black shirt" finds black shirts.
    category: [getCategory(p.category)?.label, ...p.colours.map((c) => c.name)].join(" "),
    image: images[0],
  };
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
      </head>
      <body>
        <Suspense fallback={null}>
          <Motion />
        </Suspense>
        <BagProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-white focus:px-4 focus:py-2"
          >
            Skip to content
          </a>
          <Header searchIndex={searchIndex} />
          <div id="main">{children}</div>
          <Footer />
          <BagToast index={searchIndex} />
        </BagProvider>
      </body>
    </html>
  );
}
