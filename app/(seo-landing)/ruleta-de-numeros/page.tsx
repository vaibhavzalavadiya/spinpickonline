import { Metadata } from "next";
import Link from "next/link";
import SpanishNumberWheel from "@/components/SpanishNumberWheel";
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
  title: "Ruleta de Números Aleatorios Gratis Online",
  description:
    "Gira la ruleta de números del 1 al 10, 1 al 20, 1 al 50, 1 al 100 o rango personalizado. Excluye números, saca varios resultados únicos y comparte.",
  canonical: "/ruleta-de-numeros",
  languages: TOOL_HREFLANG.numberWheel,
  locale: "es_ES",
});

const FAQS = [
  {
    question: "¿Cómo funciona la ruleta del 1 al 100 sin que los números se vean ilegibles?",
    answer:
      "Cuando el rango supera los 36 números, la ruleta muestra una vista visual optimizada en la rueda y calcula siempre la selección exacta sobre todo el rango completo mediante la Web Crypto API.",
  },
  {
    question: "¿Puedo sacar varios números a la vez sin que se repitan?",
    answer:
      "Sí. Activa «Números únicos» o «Eliminar número tras girar» y elige si quieres sacar 1, 2, 3 o 5 números en una sola tirada.",
  },
  {
    question: "¿Puedo excluir números concretos de la ruleta?",
    answer:
      "Sí. Escribe en el campo de exclusiones los números separados por coma (por ejemplo: 4, 13, 25) para dejarlos fuera del sorteo automáticamente.",
  },
];

export default function RuletaDeNumerosPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Ruleta de Números Aleatorios",
    url: `${SITE_CONFIG.url}/ruleta-de-numeros`,
    description:
      "Ruleta de números aleatorios del 1 al 10, 1 al 20, 1 al 50, 1 al 100 o rango personalizado con exclusiones y extracción múltiple.",
    featureList:
      "Rangos 1-10, 1-20, 1-50 y 1-100, Mínimo y máximo personalizados, Exclusión de números, Números únicos sin repetición, Extracción múltiple",
    inLanguage: "es",
  });

  const faqSchema = generateFAQSchema(FAQS, "es");

  const howToSchema = generateHowToSchema({
    name: "Cómo elegir un número al azar en la ruleta",
    description: "Configura tu rango y sortea números únicos en tres pasos.",
    inLanguage: "es",
    steps: [
      { position: 1, name: "Elige el rango", text: "Pulsa 1–10, 1–20, 1–50, 1–100 o escribe un mínimo y máximo propios." },
      { position: 2, name: "Configura exclusiones o cantidad", text: "Indica si deseas excluir números y cuántos números quieres sacar por tirada." },
      { position: 3, name: "Gira y copia el resultado", text: "Pulsa «¡Girar Números!» y copia o comparte los números elegidos." },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Ruleta Aleatoria", item: `${SITE_CONFIG.url}/ruleta-aleatoria` },
    { name: "Ruleta de Números", item: `${SITE_CONFIG.url}/ruleta-de-numeros` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-cyan-50/25 to-white" lang="es">
      <DocumentLangSync lang="es" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-8 lg:pb-14 lg:pt-8 pt-5 bg-gradient-to-b from-cyan-50/60 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <nav aria-label="Breadcrumb" className="mb-3 flex justify-center text-xs text-gray-500">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/ruleta-aleatoria" className="hover:text-blue-600 transition-colors">
                  Ruleta Aleatoria
                </Link>
              </li>
              <li>/</li>
              <li className="text-gray-800 font-semibold">Ruleta de Números</li>
            </ol>
          </nav>

          <div className="text-center lg:mb-8 sm:mb-6 mb-4">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
              Ruleta de Números
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Sortea números al azar con la <strong>ruleta de números aleatorios</strong> del 1 al 10, del 1 al 100 o
              cualquier rango personalizado, con exclusiones y sin repeticiones.
            </p>
          </div>

          <SpanishNumberWheel />
        </div>
      </section>

      <section className="py-8 lg:py-12 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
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

      <SpanishRelatedTools currentPath="/ruleta-de-numeros" englishHref="/random-number-wheel" />
    </div>
  );
}
