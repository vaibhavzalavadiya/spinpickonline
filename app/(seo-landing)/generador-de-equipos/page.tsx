import { Metadata } from "next";
import Link from "next/link";
import TeamPickerWheel from "@/components/TeamPickerWheel";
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
import { ES_TEAM_DEFAULT_ENTRIES } from "@/lib/international-data";
import { IoPeopleOutline, IoDownloadOutline, IoShareSocialOutline } from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Generador de Equipos Aleatorios Gratis Online",
  description:
    "Forma equipos aleatorios equilibrados en segundos. Pega nombres o importa CSV, asigna capitanes, reparte números impares y comparte el resultado exacto.",
  canonical: "/generador-de-equipos",
  languages: TOOL_HREFLANG.teamPicker,
  locale: "es_ES",
});

const FAQS = [
  {
    question: "¿Cómo funciona el reparto cuando el número de participantes es impar?",
    answer:
      "El generador distribuye a los participantes de forma equilibrada para que la diferencia entre equipos sea como máximo de 1 persona, y muestra un aviso claro si el reparto no es exacto.",
  },
  {
    question: "¿Puedo importar una lista de alumnos o jugadores desde CSV?",
    answer:
      "Sí. Haz clic en «Importar CSV» para cargar un archivo .csv o .txt, o usa «Añadir varios» para pegar nombres uno por línea.",
  },
  {
    question: "¿Se conservan exactamente los equipos generados al compartir el enlace?",
    answer:
      "Sí. Al compartir el enlace desde la pestaña de Equipos se guarda la composición exacta de cada equipo y sus capitanes para que todo el grupo vea el mismo resultado.",
  },
];

export default function GeneradorDeEquiposPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Generador de Equipos Aleatorios",
    url: `${SITE_CONFIG.url}/generador-de-equipos`,
    description:
      "Generador de equipos y grupos aleatorios gratis online con importación CSV, capitanes opcionales, reparto equilibrado y enlace compartible.",
    featureList:
      "Reparto equilibrado de grupos, Asignación opcional de capitanes, Importación CSV y pegado masivo, Exportación a CSV e imagen, Enlace exacto por WhatsApp",
    inLanguage: "es",
  });

  const faqSchema = generateFAQSchema(FAQS, "es");

  const howToSchema = generateHowToSchema({
    name: "Cómo formar equipos aleatorios online",
    description: "Divide participantes en equipos equilibrados en tres pasos.",
    inLanguage: "es",
    steps: [
      { position: 1, name: "Añade a los participantes", text: "Escribe nombres, pégalos en bloque o importa un CSV." },
      { position: 2, name: "Elige número de equipos", text: "Selecciona 2, 3, 4 o más grupos y decide si quieres capitanes." },
      { position: 3, name: "Genera y comparte", text: "Pulsa «¡Generar Equipos!» y copia el texto, descarga el CSV o comparte el enlace." },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Ruleta Aleatoria", item: `${SITE_CONFIG.url}/ruleta-aleatoria` },
    { name: "Generador de Equipos", item: `${SITE_CONFIG.url}/generador-de-equipos` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-indigo-50/20 to-white" lang="es">
      <DocumentLangSync lang="es" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-8 lg:pb-14 lg:pt-8 pt-5 bg-gradient-to-b from-indigo-50/60 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <nav aria-label="Breadcrumb" className="mb-3 flex justify-center text-xs text-gray-500">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/ruleta-aleatoria" className="hover:text-blue-600 transition-colors">
                  Ruleta Aleatoria
                </Link>
              </li>
              <li>/</li>
              <li className="text-gray-800 font-semibold">Generador de Equipos</li>
            </ol>
          </nav>

          <div className="text-center lg:mb-8 sm:mb-6 mb-4">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
              Generador de Equipos Aleatorios
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Divide cualquier lista de nombres en <strong>equipos al azar equilibrados</strong>, asigna capitanes y
              comparte la alineación exacta con un enlace.
            </p>
          </div>

          <TeamPickerWheel
            locale="es"
            defaultEntries={ES_TEAM_DEFAULT_ENTRIES}
            shareTargetPath="/generador-de-equipos"
            toolType="es_team_generator"
            storageKey="generadorDeEquiposV1"
            showCsvImport
            csvFileName="equipos-spinpick.csv"
            showRichShareBar
          />
        </div>
      </section>

      <section className="py-8 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8">
            Ventajas para clases, pachangas y trabajo en grupo
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: <IoPeopleOutline className="text-2xl text-blue-600" />,
                title: "Grupos siempre equilibrados",
                desc: "Evita que un equipo quede con ventaja injusta: reparte los nombres de manera uniforme incluso con totales impares.",
              },
              {
                icon: <IoDownloadOutline className="text-2xl text-emerald-600" />,
                title: "Importa y exporta CSV",
                desc: "Carga listas desde Excel o Google Sheets y descarga el reparto final en CSV o imagen PNG.",
              },
              {
                icon: <IoShareSocialOutline className="text-2xl text-purple-600" />,
                title: "Comparte los equipos exactos",
                desc: "El enlace de resultado reproduce exactamente los mismos equipos y capitanes para que nadie dude del sorteo.",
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

      <SpanishRelatedTools currentPath="/generador-de-equipos" englishHref="/team-picker" />
    </div>
  );
}
