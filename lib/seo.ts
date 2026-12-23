import { Metadata } from "next";
import { SITE_CONFIG } from "./constants";

// Hreflang mapping for homepage language variants
// Each international page is a language variant of the homepage
export const HOMEPAGE_HREFLANG: Record<string, string> = {
  en: `${SITE_CONFIG.url}`,
  es: `${SITE_CONFIG.url}/ruleta-aleatoria`,
  pt: `${SITE_CONFIG.url}/roda-da-sorte`,
  fr: `${SITE_CONFIG.url}/roue-aleatoire`,
  de: `${SITE_CONFIG.url}/zufallsrad`,
  id: `${SITE_CONFIG.url}/roda-putar`,
  "x-default": `${SITE_CONFIG.url}`,
};

// Reciprocal English <-> Spanish specialized tool hreflang pairs
export function buildToolHreflang(enPath: string, esPath: string): Record<string, string> {
  const cleanEn = enPath.startsWith("/") ? enPath : `/${enPath}`;
  const cleanEs = esPath.startsWith("/") ? esPath : `/${esPath}`;
  const enUrl = `${SITE_CONFIG.url}${cleanEn}`;
  const esUrl = `${SITE_CONFIG.url}${cleanEs}`;
  return {
    en: enUrl,
    es: esUrl,
    "x-default": enUrl,
  };
}

export const TOOL_HREFLANG = {
  namePicker: buildToolHreflang("/name-picker", "/ruleta-de-nombres"),
  luckyDraw: buildToolHreflang("/lucky-draw-wheel", "/ruleta-para-sorteos"),
  yesNo: buildToolHreflang("/yes-no-wheel", "/ruleta-si-o-no"),
  teamPicker: buildToolHreflang("/team-picker", "/generador-de-equipos"),
  shareableWheels: buildToolHreflang("/shareable-wheels", "/ruleta-para-compartir"),
  footballPicker: buildToolHreflang("/football-club-picker", "/ruleta-de-futbol"),
  numberWheel: buildToolHreflang("/random-number-wheel", "/ruleta-de-numeros"),
} as const;

// Generate canonical URL
export function getCanonicalUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_CONFIG.url}${cleanPath}`;
}

// Generate page metadata following SEO rules
export function generateMetadata({
  title,
  description,
  canonical,
  robots = "index, follow",
  ogImage,
  ogType = "website",
  languages,
  locale = "en_US",
}: {
  title: string;
  description: string;
  canonical: string;
  robots?: "index, follow" | "noindex, follow" | "noindex, nofollow";
  ogImage?: string;
  ogType?: "website" | "article";
  languages?: Record<string, string>;
  locale?: string;
}): Metadata {
  // Validate title length (30-60 chars)
  // if (title.length < 30 || title.length > 60) {
  //   console.warn(`Title "${title}" is ${title.length} characters. Should be 30-60.`);
  // }

  // Validate description length (120-160 chars)
  // if (description.length < 120 || description.length > 160) {
  //   console.warn(`Description "${description}" is ${description.length} characters. Should be 120-160.`);
  // }

  const canonicalUrl = getCanonicalUrl(canonical);
  const [index, follow] = robots.split(", ");
  const resolvedOgImage = ogImage || `${SITE_CONFIG.url}/opengraph-image.png`;
  const lowerOgImage = resolvedOgImage.toLowerCase();
  const ogImageType =
    lowerOgImage.endsWith(".jpg") || lowerOgImage.endsWith(".jpeg")
      ? "image/jpeg"
      : lowerOgImage.endsWith(".webp")
        ? "image/webp"
        : "image/png";

  return {
    metadataBase: new URL(SITE_CONFIG.url),
    title,
    description,
    robots: {
      index: index === "index",
      follow: follow === "follow",
    },
    alternates: {
      canonical: canonicalUrl,
      ...(languages ? { languages } : {}),
    },
    openGraph: {
      title,
      description,
      type: ogType,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      locale,
      images: [
        {
          url: resolvedOgImage,
          width: 1200,
          height: 630,
          type: ogImageType,
          alt: `${title} - ${SITE_CONFIG.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@spinpickonline",
      creator: "@spinpickonline",
      title,
      description,
      images: [resolvedOgImage],
    },
  };
}

// Generate Organization schema
export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    logo: `${SITE_CONFIG.url}/images/logo.png`,
    description: SITE_CONFIG.description,
    sameAs: [
      "https://twitter.com/spinpickonline",
      "https://www.facebook.com/spinpickonline",
      "https://www.youtube.com/@spinpickonline",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: `${SITE_CONFIG.url}/contact`,
    },
  };
}

// Generate WebSite schema
export function generateWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    alternateName: "SpinPick Online",
    url: SITE_CONFIG.url,
  };
}

// Generate WebApplication schema (page-specific)
export function generateWebApplicationSchema(opts?: {
  name?: string;
  url?: string;
  description?: string;
  featureList?: string;
  inLanguage?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: opts?.name ?? "Random Picker Wheel",
    url: opts?.url ?? SITE_CONFIG.url,
    description: opts?.description ?? SITE_CONFIG.description,
    applicationCategory: "UtilityApplication",
    operatingSystem: "Web",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    ...(opts?.inLanguage ? { inLanguage: opts.inLanguage } : {}),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList:
      opts?.featureList ?? "Random name picker, Spin the wheel, Decision wheel, Team picker, Giveaway winner selector, Custom wheel creator, Yes/No wheel, Shareable wheels",
  };
}

// Generate FAQPage schema
export function generateFAQSchema(
  faqs: Array<{ question: string; answer: string }>,
  inLanguage?: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(inLanguage ? { inLanguage } : {}),
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

// Generate HowTo schema
export function generateHowToSchema({
  name,
  description,
  steps,
  inLanguage,
}: {
  name: string;
  description: string;
  steps: Array<{ name: string; text: string; position: number }>;
  inLanguage?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    ...(inLanguage ? { inLanguage } : {}),
    step: steps.map((step) => ({
      "@type": "HowToStep",
      name: step.name,
      text: step.text,
      position: step.position,
    })),
  };
}

// Generate Article schema
export function generateArticleSchema({
  headline,
  datePublished,
  dateModified,
}: {
  headline: string;
  datePublished: string;
  dateModified: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    author: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
    },
    datePublished,
    dateModified,
  };
}

// Generate BreadcrumbList schema
export function generateBreadcrumbSchema(items: Array<{ name: string; item: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.item,
    })),
  };
}

// Generate ItemList schema — helps AI engines extract ranked tool listings
export function generateItemListSchema(items: Array<{ name: string; url: string; description: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
      description: item.description,
    })),
  };
}

// Generate speakable CSS selectors for voice AI answers (Google Assistant, Siri, Alexa)
export function getSpeakableProperty(cssSelectors: string[] = ["h1", ".speakable-summary"]) {
  return {
    "@type": "SpeakableSpecification",
    cssSelector: cssSelectors,
  };
}

