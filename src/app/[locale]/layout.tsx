import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Bungee } from "next/font/google";
import { hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { ThemeProvider } from "next-themes";
import { JsonLd, SiteFooter, SiteHeader } from "@/components/site";
import { getDynamicNavigation } from "@/lib/content";
import { SidebarAds } from "@/components/ads/SidebarAds";
import { DismissibleStickyBanner } from "@/components/ads/DismissibleStickyBanner";
import { routing, type Locale } from "@/i18n/routing";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const display = Bungee({ weight: "400", subsets: ["latin"], variable: "--font-display" });

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const CID = process.env.NEXT_PUBLIC_CLARITY_ID;
const AD_KEY = process.env.NEXT_PUBLIC_AD_NATIVE_BANNER;
const AD_HOST = process.env.NEXT_PUBLIC_ADSTERRA_HOST;
const ADSENSE_ID = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_ID;
const AD_SIDEBAR_LEFT = process.env.NEXT_PUBLIC_AD_SIDEBAR_160X600;
const AD_SIDEBAR_RIGHT = process.env.NEXT_PUBLIC_AD_SIDEBAR_160X300;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://skate3browsergame.wiki";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const image = `${siteUrl}/images/hero.webp`;
  return {
    metadataBase: new URL(siteUrl),
    icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
    manifest: "/site.webmanifest",
    ...(locale !== "en" ? { robots: { index: false, follow: true } } : {}),
    title: { default: "Skate 3 Browser Game Wiki", template: "%s" },
    description: "How to play Skate 3 in your browser — the RPCS3-based web port explained step by step, the official Xbox Cloud Gaming route, system requirements, controls and every question answered.",
    openGraph: { type: "website", locale, url: siteUrl + "/en", siteName: "Skate 3 Browser Game Wiki", images: [{ url: image }] },
    twitter: { card: "summary_large_image", images: [image] },
    alternates: { canonical: siteUrl + "/en", languages: { en: `${siteUrl}/en`, "x-default": `${siteUrl}/en` } },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!hasLocale(routing.locales, locale)) notFound();
  const messages = await getMessages();
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Skate 3 Browser Game Wiki",
    url: siteUrl,
    logo: `${siteUrl}/android-chrome-512x512.png`,
    image: `${siteUrl}/images/hero.webp`,
  };

  return (
    <html lang={locale} className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <NextIntlClientProvider messages={messages}>
            <JsonLd data={organization} />
            {ADSENSE_ID && ADSENSE_ID !== "0" && (<>
              <meta name="google-adsense-account" content={ADSENSE_ID} />
              <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_ID}`} crossOrigin="anonymous" />
            </>)}
            <SidebarAds leftKey={AD_SIDEBAR_LEFT} rightKey={AD_SIDEBAR_RIGHT} />
            <DismissibleStickyBanner adKey={process.env.NEXT_PUBLIC_AD_STICKY_320X50} />
            <SiteHeader locale={locale} />
            {children}
            <SiteFooter locale={locale} navGroups={getDynamicNavigation(locale as Locale)} />
          </NextIntlClientProvider>
        </ThemeProvider>

      {GA_ID && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" /><Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}</Script></>}
      {CID && <Script id="clarity" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CID}");`}</Script>}
      {AD_KEY && AD_HOST && <div id={`container-${AD_KEY}`} className="container max-w-2xl mx-auto my-6 min-h-[90px]" />}
      {AD_KEY && AD_HOST && <Script id="ad-native" strategy="afterInteractive" src={`https://bauval.org/21/${AD_KEY}`} data-cfasync="false" />}
      {process.env.NEXT_PUBLIC_AD_SOCIALBAR && <Script id="ad-socialbar" strategy="afterInteractive" src={`https://bauval.org/14/${process.env.NEXT_PUBLIC_AD_SOCIALBAR}`} data-cfasync="false" />}
    </body>
    </html>
  );
}
