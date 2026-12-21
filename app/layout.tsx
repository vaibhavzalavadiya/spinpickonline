import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChromeShell from "@/components/ChromeShell";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import TelemetryRouteTracker from "@/components/TelemetryRouteTracker";
import ChunkRecoveryListener from "@/components/ChunkRecoveryListener";
import { generateMetadata as genMeta, generateOrganizationSchema, generateWebSiteSchema } from "@/lib/seo";
import SchemaScript from "@/components/SchemaScript";
import Script from "next/script";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.spinpickonline.com"),
  ...genMeta({
    title: "Free Spin Wheel – Custom Random Picker & Wheel of Names",
    description: "Create a free custom spin wheel for names, teams, giveaways & decisions. Paste your list, spin instantly, and share. 100% free and fair.",
    canonical: "/",
  }),
  authors: [{ name: "SpinPickOnline Team", url: "https://www.spinpickonline.com" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = generateOrganizationSchema();
  const websiteSchema = generateWebSiteSchema();
  const isProdEnv = process.env.NODE_ENV === "production";

  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#3b82f6" />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://googleads.g.doubleclick.net" />
      </head>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}
      >
        <ServiceWorkerRegistrar />
        <ChunkRecoveryListener />
        {isProdEnv && <TelemetryRouteTracker />}

        {/* Global structured data — in body so Next.js manages <head> cleanly */}
        <SchemaScript schema={organizationSchema} />
        <SchemaScript schema={websiteSchema} />
        <ChromeShell header={<Header />} footer={<Footer />}>
          {children}
        </ChromeShell>

        {/* Production-only Google Tag (gtag.js) for G-D4C2689CD1 — strictly excluded on localhost, 127.0.0.1, dev & preview hosts */}
        {isProdEnv && (
          <Script
            id="ga4-gtag-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(){
  try {
    var h = (window.location && window.location.hostname || '').toLowerCase();
    if (h !== 'www.spinpickonline.com' && h !== 'spinpickonline.com') return;
    if (window.__spinpickGaInit) return;
    window.__spinpickGaInit = true;
    window.dataLayer = window.dataLayer || [];
    function gtag(){window.dataLayer.push(arguments);}
    window.gtag = window.gtag || gtag;
    gtag('js', new Date());
    gtag('config', 'G-D4C2689CD1');
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-D4C2689CD1';
    document.head.appendChild(s);
  } catch (e) {}
})();`,
            }}
          />
        )}

        {/* Production-only Microsoft Clarity — strictly excluded on localhost, 127.0.0.1, dev & preview hosts */}
        {isProdEnv && (
          <Script
            id="microsoft-clarity"
            strategy="lazyOnload"
            dangerouslySetInnerHTML={{
              __html: `(function(){
  try {
    var h = (window.location && window.location.hostname || '').toLowerCase();
    if (h !== 'www.spinpickonline.com' && h !== 'spinpickonline.com') return;
    if (window.__spinpickClarityInit) return;
    window.__spinpickClarityInit = true;
    (function(c,l,a,r,i,t,y){
      c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "vjueov1f6s");
  } catch (e) {}
})();`,
            }}
          />
        )}
      </body>
    </html>
  );
}
