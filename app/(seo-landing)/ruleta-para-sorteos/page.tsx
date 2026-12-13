import { Metadata } from "next";
import Link from "next/link";
import SpanishGiveawayWheel from "@/components/SpanishGiveawayWheel";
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
import { IoShieldCheckmarkOutline, IoTrophyOutline, IoGiftOutline } from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Ruleta para Sorteos Gratis – Elige Ganadores Online",
  description:
    "Haz sorteos online gratis con nuestra ruleta para sorteos. Modo participantes o premios con pesos, detección de duplicados, múltiples ganadores y descarga.",
  canonical: "/ruleta-para-sorteos",
  languages: TOOL_HREFLANG.luckyDraw,
  locale: "es_ES",
});

const FAQS = [
  {
    question: "¿Cómo funciona la probabilidad en la ruleta para sorteos?",
    answer:
      "Cada selección se realiza con la Web Crypto API del navegador. En el modo Participantes todas las entradas tienen exactamente la misma probabilidad (peso 1x). En el modo Premios puedes asignar pesos del 1x al 5x y ver el porcentaje exacto de cada premio en pantalla.",
  },
  {
    question: "¿Puedo elegir varios ganadores seguidos sin repetir persona?",
    answer:
      "Sí. Elige la cantidad de ganadores (1, 2, 3 o 5) o activa «Eliminar ganador tras girar» para que cada ganador salga automáticamente de la ruleta tras ser seleccionado.",
  },
  {
    question: "¿Detecta nombres duplicados si pego una lista larga?",
    answer:
      "Sí. La herramienta avisa en tiempo real si hay nombres repetidos en el sorteo y te ofrece un botón de un clic para limpiar duplicados al instante.",
  },
  {
    question: "¿Esta ruleta ofrece sorteos certificados ante notario?",
    answer:
      "No. Es una herramienta gratuita de aleatoriedad local en el navegador pensada para sorteos entre amigos, comunidades, directos, clases y eventos, sin certificación externa ni auditoría de terceros.",
  },
];

export default function RuletaParaSorteosPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Ruleta para Sorteos Gratis",
    url: `${SITE_CONFIG.url}/ruleta-para-sorteos`,
    description:
      "Ruleta de sorteos y premios online gratis con modo participantes, pesos transparentes, control de duplicados y selección de múltiples ganadores.",
    featureList:
      "Modo Participantes y Premios, Detección de duplicados, Múltiples ganadores, Pesos configurables con porcentaje visible, Pantalla completa",
    inLanguage: "es",
  });

  const faqSchema = generateFAQSchema(FAQS, "es");

  const howToSchema = generateHowToSchema({
    name: "Cómo hacer un sorteo online con ruleta",
    description: "Prepara y realiza un sorteo transparente en tres pasos.",
    inLanguage: "es",
    steps: [
      {
        position: 1,
        name: "Elige Participantes o Premios",
        text: "Selecciona si quieres sortear entre nombres de concursantes o repartir premios con pesos configurables.",
      },
      {
        position: 2,
        name: "Pega la lista y revisa duplicados",
        text: "Añade los participantes de golpe y usa el aviso automático si deseas limpiar nombres repetidos.",
      },
      {
        position: 3,
        name: "Gira o elige varios ganadores",
        text: "Pulsa girar para obtener un ganador o usa el selector múltiple para sacar varios ganadores de una sola vez.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Ruleta Aleatoria", item: `${SITE_CONFIG.url}/ruleta-aleatoria` },
    { name: "Ruleta para Sorteos", item: `${SITE_CONFIG.url}/ruleta-para-sorteos` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-purple-50/20 to-white" lang="es">
      <DocumentLangSync lang="es" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-8 lg:pb-14 lg:pt-8 pt-5 bg-gradient-to-b from-purple-50/70 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <nav aria-label="Breadcrumb" className="mb-3 flex justify-center text-xs text-gray-500">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/ruleta-aleatoria" className="hover:text-blue-600 transition-colors">
                  Ruleta Aleatoria
                </Link>
              </li>
              <li>/</li>
              <li className="text-gray-800 font-semibold">Ruleta para Sorteos</li>
            </ol>
          </nav>

          <div className="text-center lg:mb-8 sm:mb-6 mb-4">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
              Ruleta para Sorteos
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Realiza tu <strong>sorteo en ruleta online gratis</strong>: pega participantes, detecta duplicados,
              saca múltiples ganadores y comparte el resultado al instante.
            </p>
          </div>

          <SpanishGiveawayWheel />
        </div>
      </section>

      <section className="py-8 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8">
            Diseñada para sorteos claros y sin enredos
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: <IoTrophyOutline className="text-2xl text-purple-600" />,
                title: "Múltiples ganadores",
                desc: "Elige 1 ganador por giro o saca 2, 3 o 5 ganadores únicos de golpe para sorteos con varios puestos.",
              },
              {
                icon: <IoGiftOutline className="text-2xl text-pink-600" />,
                title: "Ruleta de premios con pesos",
                desc: "Cambia al modo Premios y ajusta el peso (1x a 5x) de cada recompensa viendo siempre el porcentaje real.",
              },
              {
                icon: <IoShieldCheckmarkOutline className="text-2xl text-blue-600" />,
                title: "Aviso de duplicados",
                desc: "Evita que alguien aparezca dos veces por error al copiar listas de comentarios o formularios.",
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

      <SpanishRelatedTools currentPath="/ruleta-para-sorteos" englishHref="/lucky-draw-wheel" />
    </div>
  );
}
