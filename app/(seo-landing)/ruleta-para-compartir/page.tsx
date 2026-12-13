import { Metadata } from "next";
import Link from "next/link";
import HomeWheel from "@/components/HomeWheel";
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
import { ES_SHAREABLE_PRESETS } from "@/lib/international-data";
import {
  IoShareSocialOutline,
  IoColorPaletteOutline,
  IoCodeSlashOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Ruleta para Compartir – Crea y Envía tu Ruleta Gratis",
  description:
    "Crea una ruleta personalizada con título, colores y pesos, y compártela al instante por WhatsApp, enlace directo o código iframe sin registro.",
  canonical: "/ruleta-para-compartir",
  languages: TOOL_HREFLANG.shareableWheels,
  locale: "es_ES",
});

const FAQS = [
  {
    question: "¿Qué ve la persona que abre mi enlace compartido?",
    answer:
      "Quien abre el enlace ve exactamente el título de tu ruleta, todas tus opciones, sus colores y pesos personalizados en la interfaz en español, listo para girar sin crear ninguna cuenta.",
  },
  {
    question: "¿Cómo funciona el enlace para compartir? ¿Depende de una base de datos?",
    answer:
      "Toda la configuración de la ruleta va codificada directamente en el propio enlace (?share=...), sin depender de servidores externos. Mientras conserves ese enlace completo y la URL exista, cualquiera podrá abrir exactamente esa ruleta; ten en cuenta que las listas muy largas generan enlaces más extensos.",
  },
  {
    question: "¿Puedo incrustar la ruleta en un blog, Notion o aula virtual?",
    answer:
      "Sí. Al abrir «Compartir Ruleta» encontrarás tanto el enlace directo y el botón de WhatsApp como el código iframe para insertar la rueda en tu web o plataforma educativa.",
  },
];

export default function RuletaParaCompartirPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Ruleta para Compartir Online",
    url: `${SITE_CONFIG.url}/ruleta-para-compartir`,
    description:
      "Creador gratuito de ruletas personalizadas para compartir por enlace, WhatsApp o código iframe con título, colores y pesos incluidos.",
    featureList:
      "Título y colores personalizables, Codificación en enlace directo, Envío por WhatsApp, Código embed iframe, Restauración fiel en español",
    inLanguage: "es",
  });

  const faqSchema = generateFAQSchema(FAQS, "es");

  const howToSchema = generateHowToSchema({
    name: "Cómo crear y compartir una ruleta personalizada",
    description: "Diseña tu rueda y compártela con un enlace en tres pasos.",
    inLanguage: "es",
    steps: [
      { position: 1, name: "Ponle nombre y opciones", text: "Escribe el título de tu ruleta, añade tus entradas y personaliza colores o pesos." },
      { position: 2, name: "Pulsa Compartir Ruleta", text: "Abre el diálogo de compartir debajo de la lista para generar tu enlace único." },
      { position: 3, name: "Envía por WhatsApp o copia el iframe", text: "Comparte el enlace con amigos, alumnos o insértalo en tu página web." },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Ruleta Aleatoria", item: `${SITE_CONFIG.url}/ruleta-aleatoria` },
    { name: "Ruleta para Compartir", item: `${SITE_CONFIG.url}/ruleta-para-compartir` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-pink-50/20 to-white" lang="es">
      <DocumentLangSync lang="es" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-8 lg:pb-14 lg:pt-8 pt-5 bg-gradient-to-b from-pink-50/60 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <nav aria-label="Breadcrumb" className="mb-3 flex justify-center text-xs text-gray-500">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/ruleta-aleatoria" className="hover:text-blue-600 transition-colors">
                  Ruleta Aleatoria
                </Link>
              </li>
              <li>/</li>
              <li className="text-gray-800 font-semibold">Ruleta para Compartir</li>
            </ol>
          </nav>

          <div className="text-center lg:mb-8 sm:mb-6 mb-4">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
              Crea una Ruleta para Compartir
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Diseña tu <strong>ruleta personalizada para compartir</strong> con título, colores y pesos, y envíala
              por WhatsApp o enlace directo sin que nadie tenga que registrarse.
            </p>
          </div>

          <HomeWheel
            defaultEntries={ES_SHAREABLE_PRESETS[0].entries}
            storageKey="ruletaParaCompartirState"
            shareTargetPath="/ruleta-para-compartir"
            locale="es"
            presetModes={ES_SHAREABLE_PRESETS}
            showWheelNameInput
            showClearAll
          />
        </div>
      </section>

      <section className="py-8 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8">
            Todo lo que conserva tu enlace compartido
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: <IoColorPaletteOutline className="text-2xl text-pink-600" />,
                title: "Título, colores y pesos",
                desc: "Cada segmento mantiene su color exacto, su peso (1x a 5x) y el título de la ruleta.",
              },
              {
                icon: <IoShareSocialOutline className="text-2xl text-emerald-600" />,
                title: "WhatsApp y enlace en 1 clic",
                desc: "Envía tu ruleta a grupos de WhatsApp, Telegram o Discord manteniendo la interfaz completamente en español.",
              },
              {
                icon: <IoCodeSlashOutline className="text-2xl text-blue-600" />,
                title: "Embed iframe para webs",
                desc: "Copia el fragmento HTML para incrustar la ruleta en blogs, páginas docentes o Notion.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-gray-200 bg-gray-50 p-5">
                <div className="mb-2.5">{item.icon}</div>
                <h3 className="font-bold text-gray-900 mb-1.5">{item.title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 lg:py-12 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl">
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

      <SpanishRelatedTools currentPath="/ruleta-para-compartir" englishHref="/shareable-wheels" />
    </div>
  );
}
