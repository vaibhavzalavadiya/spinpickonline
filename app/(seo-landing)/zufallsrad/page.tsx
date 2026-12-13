import { Metadata } from "next";
import Link from "next/link";
import HomeWheel from "@/components/HomeWheel";
import DocumentLangSync from "@/components/DocumentLangSync";
import {
  generateMetadata as genMeta,
  HOMEPAGE_HREFLANG,
  generateFAQSchema,
  generateWebApplicationSchema,
  generateHowToSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import { DE_PRESETS } from "@/lib/international-data";
import {
  IoSparklesOutline,
  IoShieldCheckmarkOutline,
  IoPhonePortraitOutline,
  IoShareSocialOutline,
  IoGlobeOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Zufallsrad – Kostenloses Glücksrad online drehen",
  description:
    "Erstelle dein eigenes Glücksrad, füge Namen oder Optionen hinzu und drehe das Rad. Kostenlos, ohne Anmeldung und direkt im Browser.",
  canonical: "/zufallsrad",
  languages: HOMEPAGE_HREFLANG,
  locale: "de_DE",
});

const DEFAULT_DE_ENTRIES = DE_PRESETS[0].entries;

const FAQS = [
  {
    question: "Wie funktioniert dieses Zufallsrad und Glücksrad online?",
    answer:
      "Unser Zufallsrad nutzt die kryptografisch sichere Web Crypto API deines Browsers. Haben alle Einträge dasselbe Gewicht (1x), besitzt jede Option exakt dieselbe Gewinnchance. Bei benutzerdefinierten Gewichten (2x, 3x oder 5x) steigt die Wahrscheinlichkeit entsprechend.",
  },
  {
    question: "Ist das Online-Glücksrad kostenlos und ohne Anmeldung nutzbar?",
    answer:
      "Ja, das Zufallsrad ist zu 100 % kostenlos. Du musst weder ein Konto erstellen noch persönliche Daten angeben und kannst beliebig viele Namen, Preise oder Aufgaben eintragen.",
  },
  {
    question: "Kann ich das Glücksrad selbst erstellen und mit anderen teilen?",
    answer:
      "Ja. Klicke nach dem Bearbeiten einfach auf «Glücksrad teilen». Dein individuelles Rad inklusive Einträgen und Farben wird direkt im Link gespeichert und lässt sich per WhatsApp oder Link verschicken.",
  },
  {
    question: "Eignet sich das Namensrad für Schule, Teams und Verlosungen?",
    answer:
      "Ja! Über die Vorlagen oben kannst du sofort zwischen Namen, Ja oder Nein, Zahlen, Teams, Verlosung, Essen und Aufgaben wechseln oder Gewinner nach jedem Dreh automatisch entfernen.",
  },
  {
    question: "Funktioniert das Zufallsrad auch auf Smartphone und Tablet?",
    answer:
      "Ja, das Design passt sich nahtlos an Smartphones, Tablets und Whiteboards an. Auch lange deutsche Begriffe werden übersichtlich umgebrochen.",
  },
];

export default function ZufallsradPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Zufallsrad – Kostenloses Glücksrad online drehen",
    url: `${SITE_CONFIG.url}/zufallsrad`,
    description:
      "Kostenloses Online-Zufallsrad und Glücksrad zum Selbsterstellen für Namen, Teams, Verlosungen, Schule und Entscheidungen ohne Anmeldung.",
    featureList:
      "Zufallsrad drehen, Glücksrad online, Namensrad, Vorlagen für Teams & Verlosung, Teilbare Links, Vollbildmodus",
    inLanguage: "de",
  });

  const faqSchema = generateFAQSchema(FAQS, "de");

  const howToSchema = generateHowToSchema({
    name: "Zufallsrad online erstellen und drehen",
    description: "In drei schnellen Schritten zum fairen Zufallsrad-Ergebnis.",
    inLanguage: "de",
    steps: [
      {
        position: 1,
        name: "Vorlage wählen oder Einträge einfügen",
        text: "Wähle Namen, Ja oder Nein, Zahlen, Teams, Verlosung, Essen oder Aufgaben – oder füge deine eigene Liste per Textfeld ein.",
      },
      {
        position: 2,
        name: "Zufallsrad drehen",
        text: "Starte das Rad mit einem Klick. Der Gewinner wird fair über den kryptografischen Zufallsgenerator ermittelt.",
      },
      {
        position: 3,
        name: "Ergebnis nutzen oder Glücksrad teilen",
        text: "Entferne gezogene Gewinner bei Mehrfachauslosungen oder teile das fertige Rad per Link oder WhatsApp.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Startseite", item: `${SITE_CONFIG.url}/zufallsrad` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white" lang="de">
      <DocumentLangSync lang="de" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-8 lg:pb-14 lg:pt-8 pt-5 bg-gradient-to-b from-amber-50/70 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <div className="text-center lg:mb-8 sm:mb-6 mb-4">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
              Zufallsrad – Namen und Optionen zufällig auswählen
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Erstelle dein <strong>Online-Glücksrad</strong> mit Namen, Zahlen oder Aufgaben, drehe
              das <strong>Zufallsrad kostenlos</strong> und teile es direkt im Browser.
            </p>
          </div>

          <HomeWheel
            defaultEntries={DEFAULT_DE_ENTRIES}
            storageKey="zufallsradState"
            shareTargetPath="/zufallsrad"
            locale="de"
            presetModes={DE_PRESETS}
          />
        </div>
      </section>

      <section className="py-8 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Einsatzbereiche für dein Online-Glücksrad &amp; Zufallsrad
            </h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
              Ob Unterricht, Team-Aufteilung, Gewinnspiel oder schnelle Entscheidung im Alltag.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: <IoShieldCheckmarkOutline className="text-xl text-amber-600" />,
                bg: "from-amber-50 to-yellow-50",
                border: "border-amber-200",
                title: "Echter Zufallsgenerator",
                desc: "Gleiche Chancen bei Standard-Einträgen über die Web Crypto API — transparent und nachvollziehbar bei jeder Drehung.",
              },
              {
                icon: <IoSparklesOutline className="text-xl text-blue-600" />,
                bg: "from-blue-50 to-indigo-50",
                border: "border-blue-200",
                title: "Namensrad & Klassenzimmer",
                desc: "Ideal für Lehrer und Moderatoren: Schüler per Zufall aufrufen oder Aufgaben ohne Bevorzugung zuteilen.",
              },
              {
                icon: <IoPhonePortraitOutline className="text-xl text-emerald-600" />,
                bg: "from-emerald-50 to-green-50",
                border: "border-emerald-200",
                title: "Verlosungen & Teams",
                desc: "Ziehe Gewinner einmalig (ohne Doppelgewinne) oder nutze fertige Vorlagen für Teams, Verlosung und Essen.",
              },
              {
                icon: <IoShareSocialOutline className="text-xl text-purple-600" />,
                bg: "from-purple-50 to-violet-50",
                border: "border-purple-200",
                title: "Direkt im Browser teilen",
                desc: "Sichere deinen Link auf /zufallsrad und teile dein Glücksrad über WhatsApp, Link oder Stream-Overlay.",
              },
            ].map((card) => (
              <div key={card.title} className={`bg-gradient-to-br ${card.bg} p-4 rounded-xl border ${card.border}`}>
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center mb-3 shadow-xs">
                  {card.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-1.5 text-sm sm:text-base">{card.title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 lg:py-12 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 text-center mb-6">
            Häufige Fragen zum Zufallsrad
          </h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group bg-white rounded-xl p-4 sm:p-5 border border-gray-200">
                <summary className="font-bold text-gray-900 text-sm sm:text-base cursor-pointer list-none flex items-center justify-between gap-2">
                  <span>{faq.question}</span>
                  <span className="text-gray-400 text-xs group-open:rotate-180 transition-transform flex-shrink-0">▼</span>
                </summary>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-2.5">{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-2 text-xs">
            <Link href="/" hrefLang="en" className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-blue-400 font-semibold">
              <IoGlobeOutline className="w-3.5 h-3.5" /> English Version
            </Link>
            <Link href="/ruleta-aleatoria" hrefLang="es" className="px-3.5 py-2 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-red-400 font-semibold">
              Español: Ruleta Aleatoria
            </Link>
            <Link href="/roue-aleatoire" hrefLang="fr" className="px-3.5 py-2 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-blue-400 font-semibold">
              Français: Roue Aléatoire
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
