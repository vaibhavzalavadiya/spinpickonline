import { Metadata } from "next";
import Link from "next/link";
import SpanishYesNoWheel from "@/components/SpanishYesNoWheel";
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
  title: "Ruleta Sí o No – Decide al Azar Gratis",
  description:
    "Gira la ruleta sí o no gratis y decide al instante. Cambia entre Sí / No y Sí / No / Tal vez, lleva el recuento de resultados y comparte por WhatsApp.",
  canonical: "/ruleta-si-o-no",
  languages: TOOL_HREFLANG.yesNo,
  locale: "es_ES",
});

const FAQS = [
  {
    question: "¿La ruleta Sí o No tiene exactamente 50 % y 50 % de probabilidad?",
    answer:
      "Sí. Por defecto ambas opciones tienen el mismo peso y tamaño visual, utilizando la Web Crypto API del navegador para que «Sí» y «No» tengan exactamente la misma probabilidad.",
  },
  {
    question: "¿Puedo añadir la opción «Tal vez» o personalizar los textos?",
    answer:
      "Sí. Puedes activar el modo «Sí / No / Tal vez» con un clic o editar libremente cada etiqueta para adaptarla a tu pregunta.",
  },
  {
    question: "¿Cómo reinicio el contador de respuestas?",
    answer:
      "Pulsa el botón «Reiniciar» junto al historial de giros para poner a cero los contadores de Sí, No y Tal vez.",
  },
];

export default function RuletaSiONoPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Ruleta Sí o No",
    url: `${SITE_CONFIG.url}/ruleta-si-o-no`,
    description:
      "Ruleta sí o no gratuita y rápida para tomar decisiones al azar con historial, contador por respuesta y opciones editables.",
    featureList: "Modo Sí o No 50/50, Modo Sí / No / Tal vez, Contador de respuestas, Edición rápida, Compartir por WhatsApp",
    inLanguage: "es",
  });

  const faqSchema = generateFAQSchema(FAQS, "es");

  const howToSchema = generateHowToSchema({
    name: "Cómo decidir con la ruleta Sí o No",
    description: "Toma una decisión rápida en segundos.",
    inLanguage: "es",
    steps: [
      { position: 1, name: "Elige el modo", text: "Selecciona Sí / No o Sí / No / Tal vez." },
      { position: 2, name: "Gira la ruleta", text: "Pulsa «¡Girar Sí o No!» para obtener tu respuesta al instante." },
      { position: 3, name: "Consulta el recuento", text: "Revisa el historial y comparte el resultado si lo deseas." },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Ruleta Aleatoria", item: `${SITE_CONFIG.url}/ruleta-aleatoria` },
    { name: "Ruleta Sí o No", item: `${SITE_CONFIG.url}/ruleta-si-o-no` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-emerald-50/20 to-white" lang="es">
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
              <li className="text-[#10132E] font-semibold">Ruleta Sí o No</li>
            </ol>
          </nav>

          <div className="mb-3 sm:mb-5">
            <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
              Ruleta Sí o No
            </h1>
            <p className="text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
              Gira la <strong>ruleta sí o no</strong> y decide al instante con probabilidad equitativa.
            </p>
          </div>

          <SpanishYesNoWheel />
        </div>
      </section>

      <section className="py-8 lg:py-12 bg-white">
        <div className="container mx-auto px-4 !max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 text-center mb-6">
            Cuándo usar la ruleta Sí o No
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-600">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <h3 className="font-bold text-gray-900 mb-1">Decisiones cotidianas</h3>
              <p className="text-xs sm:text-sm">Salir o quedarse en casa, pedir comida o cocinar, empezar hoy o mañana.</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <h3 className="font-bold text-gray-900 mb-1">Juegos y retos</h3>
              <p className="text-xs sm:text-sm">Responde preguntas rápidas con amigos o decide si se acepta un desafío.</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <h3 className="font-bold text-gray-900 mb-1">Desempates rápidos</h3>
              <p className="text-xs sm:text-sm">Cuando dos opciones están empatadas y necesitas una resolución imparcial.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 lg:py-12 bg-gray-50">
        <div className="container mx-auto px-4 !max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 text-center mb-6">
            Preguntas frecuentes
          </h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <div key={faq.question} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-xs">
                <h3 className="font-bold text-sm sm:text-base text-gray-900 mb-1.5">{faq.question}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SpanishRelatedTools currentPath="/ruleta-si-o-no" englishHref="/yes-no-wheel" />
    </div>
  );
}
