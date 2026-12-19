import { Metadata } from "next";
import Link from "next/link";
import SpanishFootballWheel from "@/components/SpanishFootballWheel";
import DocumentLangSync from "@/components/DocumentLangSync";
import SpanishRelatedTools from "@/components/SpanishRelatedTools";
import {
  generateMetadata as genMeta,
  TOOL_HREFLANG,
  generateFAQSchema,
  generateWebApplicationSchema,
  generateHowToSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata: Metadata = genMeta({
  title: "Ruleta de Fútbol – Elige un Equipo al Azar",
  description:
    "Gira la ruleta de fútbol con clubes de LaLiga 2026/27, Premier League 2026/27, clubes de Latinoamérica, leyendas, retos Modo Carrera y cruces 1 vs 1.",
  canonical: "/ruleta-de-futbol",
  languages: TOOL_HREFLANG.footballPicker,
  locale: "es_ES",
});

const FAQS = [
  {
    question: "¿Qué clubes incluye la ruleta de fútbol?",
    answer:
      "Incluye los 20 equipos de LaLiga 2026/27, los 20 clubes de la Premier League 2026/27, una selección internacional de clubes europeos, gigantes de Latinoamérica, futbolistas históricos y retos del Modo Carrera.",
  },
  {
    question: "¿Cómo genero un partido aleatorio 1 vs 1 con amigos?",
    answer:
      "Pulsa el botón «Cruce 1 vs 1» encima de la ruleta para sortear al instante dos equipos distintos de la lista activa y compartir el enfrentamiento por WhatsApp o enlace.",
  },
  {
    question: "¿Puedo añadir mis propios clubes o eliminar equipos ya sorteados?",
    answer:
      "Sí. Puedes añadir clubes personalizados, eliminar cualquier equipo de la lista o activar «Eliminar equipo tras girar» para evitar repeticiones en torneos entre amigos.",
  },
];

export default function RuletaDeFutbolPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Ruleta de Fútbol Online",
    url: `${SITE_CONFIG.url}/ruleta-de-futbol`,
    description:
      "Ruleta de equipos de fútbol al azar con LaLiga 2026/27, Premier League 2026/27, clubes latinoamericanos, leyendas, Modo Carrera y emparejamiento 1 vs 1.",
    featureList:
      "LaLiga 2026/27, Premier League 2026/27, Clubes de Latinoamérica, Leyendas del fútbol, Modo Carrera en español, Cruce 1 vs 1",
    inLanguage: "es",
  });

  const faqSchema = generateFAQSchema(FAQS, "es");

  const howToSchema = generateHowToSchema({
    name: "Cómo elegir un equipo de fútbol al azar",
    description: "Sortea clubes o cruces 1 vs 1 en tres pasos.",
    inLanguage: "es",
    steps: [
      { position: 1, name: "Elige una liga o categoría", text: "Selecciona LaLiga 2026/27, Europa, Premier League, Latinoamérica, Leyendas o Modo Carrera." },
      { position: 2, name: "Gira o crea un cruce 1 vs 1", text: "Pulsa girar para obtener un club al azar o usa «Cruce 1 vs 1» para emparejar a dos jugadores." },
      { position: 3, name: "Comparte el resultado", text: "Copia el resultado o envíalo por WhatsApp a tus rivales." },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Ruleta Aleatoria", item: `${SITE_CONFIG.url}/ruleta-aleatoria` },
    { name: "Ruleta de Fútbol", item: `${SITE_CONFIG.url}/ruleta-de-futbol` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-emerald-50/25 to-white" lang="es">
      <DocumentLangSync lang="es" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-6 lg:pb-12 pt-2.5 sm:pt-6 lg:pt-7 bg-[#F7F8FC]">
        <div className="container mx-auto px-3 sm:px-4">
          <nav aria-label="Breadcrumb" className="mb-1.5 flex justify-start text-xs text-[#59627B]">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/ruleta-aleatoria" className="hover:text-[#245BFF] transition-colors">
                  Ruleta Aleatoria
                </Link>
              </li>
              <li>/</li>
              <li className="text-[#10132E] font-semibold">Ruleta de Fútbol</li>
            </ol>
          </nav>

          <div className="mb-3 sm:mb-5">
            <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
              Ruleta de Fútbol
            </h1>
            <p className="text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
              Elige un <strong>equipo de fútbol aleatorio</strong>, sortea cruces 1 vs 1 o retos de Modo Carrera.
            </p>
          </div>

          <SpanishFootballWheel />
        </div>
      </section>

      <section className="py-8 lg:py-12 bg-white">
        <div className="container mx-auto px-4 !max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 text-center mb-6">
            Preguntas frecuentes
          </h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <div key={faq.question} className="bg-gray-50 rounded-xl border border-gray-200 p-4 sm:p-5">
                <h3 className="font-bold text-sm sm:text-base text-gray-900 mb-1.5">{faq.question}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SpanishRelatedTools currentPath="/ruleta-de-futbol" englishHref="/football-club-picker" />
    </div>
  );
}
