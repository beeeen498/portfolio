import type { Metadata } from "next";
import {
  Teko,
  Russo_One,
  Abel,
  Syncopate,
  Karantina,
  Heebo,
} from "next/font/google";
import { LanguageProvider } from "@/context/LanguageContext";
import { LoaderProvider } from "@/context/LoaderContext";
import Loader from "@/components/shared/Loader/Loader";
import Header from "@/components/shared/Header/Header";
import Footer from "@/components/shared/Footer/Footer";
import Script from "next/script";
import { SITE_URL, SITE_TITLE, SITE_DESCRIPTION } from "@/lib/site";
import { LOADER_PLAYED_KEY, LOADING_CLASS } from "@/lib/loader";
import "@/app/main.scss";

/* ========================
   FONTS
======================== */
const teko = Teko({
  variable: "--font-teko",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const russoOne = Russo_One({
  variable: "--font-russo",
  subsets: ["latin"],
  weight: "400",
});

const abel = Abel({
  variable: "--font-abel",
  subsets: ["latin"],
  weight: "400",
});

const syncopate = Syncopate({
  variable: "--font-syncopate",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const karantina = Karantina({
  variable: "--font-karantina",
  subsets: ["hebrew"],
  weight: ["400", "700"],
});

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["hebrew"],
  weight: ["300", "400", "700"],
});

/* ========================
   METADATA
======================== */
export const metadata: Metadata = {
  /* base for relative URLs (OG image, sitemap links) */
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: [
    "Front End Developer",
    "React",
    "Next.js",
    "Portfolio",
    "Ben Kedem",
  ],
  authors: [{ name: "Ben Kedem" }],
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    locale: "en_US",
    url: "/",
    /* image comes from app/opengraph-image.jpg (Next adds the tags + real size) */
  },
  /* large preview card on X/Twitter — reuses the OG image */
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

/* ========================
   PRE-PAINT SCRIPT
   runs while the HTML is parsed, before the first paint.
   first visit this session → add "loading" (shows the grey
   pre-loader + locks scroll). repeat visit or JS off → nothing,
   so the page never flashes grey.
   if storage throws, the catch skips the intro on purpose and
   shows the page (matches hasLoaderPlayed in lib/loader.ts).
======================== */
const prePaintScript = `(function(){try{if(!sessionStorage.getItem("${LOADER_PLAYED_KEY}"))document.documentElement.classList.add("${LOADING_CLASS}")}catch(e){}})()`;

/* ========================
   ROOT LAYOUT
======================== */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${teko.variable} ${russoOne.variable} ${abel.variable} ${syncopate.variable} ${karantina.variable} ${heebo.variable}`}
      /* the pre-paint script changes <html> classes before React hydrates */
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaintScript }} />
      </head>
      <body>
        {/* ========================
            PRE-LOADER — grey screen that covers the page
            until the Loader component mounts and takes over.
            only visible while <html> has the "loading" class.
        ======================== */}
        <div id="pre-loader" />

        <LanguageProvider>
          <LoaderProvider>
            <Loader />
            <Header />
            {children}
            <Footer />
          </LoaderProvider>
        </LanguageProvider>

        {/* ========================
            ACCESSIBILITY WIDGET
        ======================== */}
        <Script
          src="https://negishot.co.il/cdn/widget.php?code=NGS_914747EA86CD"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
