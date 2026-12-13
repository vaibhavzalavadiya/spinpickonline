import { Metadata } from "next";
import Link from "next/link";
import HomeWheel from "@/components/HomeWheel";
import DocumentLangSync from "@/components/DocumentLangSync";
import SpanishRelatedTools from "@/components/SpanishRelatedTools";
import {
  generateMetadata as genMeta,
  HOMEPAGE_HREFLANG,
  generateFAQSchema,
  generateWebApplicationSchema,
  generateHowToSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import { ES_HUB_PRESETS } from "@/lib/international-data";
import {
  IoSparklesOutline,
  IoShieldCheckmarkOutline,
  IoPhonePortraitOutline,
  IoShareSocialOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Ruleta Aleatoria Online Gratis – Gira la Ruleta",
  description:
    "Crea tu ruleta personalizada, añade nombres u opciones y gírala al instante. Gratis, sin registro y fácil de compartir con amigos.",
  canonical: "/ruleta-aleatoria",
  languages: HOMEPAGE_HREFLANG,
  locale: "es_ES",
});

const DEFAULT_ES_ENTRIES = ES_HUB_PRESETS[0].entries;

const FAQS = [
  {
    question: "¿Cómo funciona la ruleta aleatoria online y qué probabilidad tiene cada opción?",
    answer:
      "Nuestra ruleta aleatoria usa la Web Crypto API (crypto.getRandomValues) del navegador para generar selecciones aleatorias sin sesgos. Cuando todas las entradas tienen el mismo peso (1x), cada opción tiene exactamente la misma probabilidad; si asignas pesos mayores (2x, 3x o 5x), la probabilidad de cada segmento es proporcional a su peso.",
  },
  {
    question: "¿Es gratis esta ruleta online para sorteos y clases?",
    answer:
      "Sí, es 100 % gratuita y no requiere crear cuenta ni descargar aplicaciones. Puedes añadir tantos nombres o premios como quieras, girar en pantalla completa y eliminar ganadores automáticamente.",
  },
  {
    question: "¿Cómo puedo compartir mi ruleta personalizada por WhatsApp o enlace?",
    answer:
      "Pulsa «Compartir Ruleta» debajo de la lista de opciones para generar un enlace directo con tus opciones, colores y pesos incluidos, o envíalo directamente por WhatsApp sin que tus amigos tengan que registrarse.",
  },
  {
    question: "¿Funciona bien la ruleta aleatoria en celulares Android e iPhone?",
    answer:
      "Sí. La rueda se adapta automáticamente a pantallas móviles táctiles desde 320 px, con botones grandes y lectura clara tanto en vertical como en pantalla completa.",
  },
  {
    question: "¿Qué diferencia hay entre esta ruleta general y las herramientas especializadas?",
    answer:
      "Aquí puedes probar plantillas rápidas de nombres, sí o no, números o comida. Si necesitas funciones avanzadas como formar equipos equilibrados, elegir rangos del 1 al 100 o sorteos de fútbol, usa nuestras herramientas dedicadas en español justo debajo.",
  },
];

export default function RuletaAleatoriaPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Ruleta Aleatoria Online Gratis",
    url: `${SITE_CONFIG.url}/ruleta-aleatoria`,
    description:
      "Ruleta aleatoria online gratis y personalizable para sorteos, nombres, decisiones sí o no, equipos y juegos sin registro.",
    featureList:
      "Ruleta aleatoria online, Ruleta de nombres, Pesos personalizables, Enlace compartible por WhatsApp, Pantalla completa y sonido",
    inLanguage: "es",
  });

  const faqSchema = generateFAQSchema(FAQS, "es");

  const howToSchema = generateHowToSchema({
    name: "Cómo girar la ruleta aleatoria online",
    description: "Crea tu ruleta al azar en tres pasos rápidos.",
    inLanguage: "es",
    steps: [
      {
        position: 1,
        name: "Elige una plantilla o escribe tus opciones",
        text: "Usa las plantillas superiores (Nombres, Sí o No, Sorteo, Equipos, Números, Comida, Retos o Fútbol) o pega tu propia lista.",
      },
      {
        position: 2,
        name: "Gira la ruleta",
        text: "Pulsa «¡Girar la Ruleta!» para obtener un ganador al azar generado mediante aleatoriedad criptográfica.",
      },
      {
        position: 3,
        name: "Comparte o elimina al ganador",
        text: "Retira al ganador para evitar repeticiones o comparte la ruleta con amigos mediante enlace o WhatsApp.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Inicio", item: `${SITE_CONFIG.url}/ruleta-aleatoria` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white" lang="es">
      <DocumentLangSync lang="es" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-8 lg:pb-14 lg:pt-8 pt-5 bg-gradient-to-b from-red-50/60 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <div className="text-center lg:mb-8 sm:mb-6 mb-4">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
              Ruleta Aleatoria Online
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Crea tu <strong>ruleta aleatoria gratis</strong>, añade nombres u opciones, elige una
              plantilla rápida y gira al instante sin registro.
            </p>
          </div>

          <HomeWheel
            defaultEntries={DEFAULT_ES_ENTRIES}
            storageKey="ruletaAleatoriaState"
            shareTargetPath="/ruleta-aleatoria"
            fullEditorHref="/ruleta-para-compartir"
            locale="es"
            presetModes={ES_HUB_PRESETS}
          />
        </div>
      </section>

      <section className="py-8 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              ¿Por qué usar esta Ruleta Aleatoria Online?
            </h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
              Diseñada para sorteos transparentes, dinámicas en clase, juegos con amigos y decisiones rápidas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: <IoShieldCheckmarkOutline className="text-xl text-red-600" />,
                bg: "from-red-50 to-orange-50",
                border: "border-red-200",
                title: "Aleatoriedad justa y clara",
                desc: "Usa Web Crypto API del navegador. Con peso 1x todas las opciones tienen idéntica probabilidad; con pesos personalizados es proporcional.",
              },
              {
                icon: <IoSparklesOutline className="text-xl text-blue-600" />,
                bg: "from-blue-50 to-indigo-50",
                border: "border-blue-200",
                title: "8 Plantillas Instantáneas",
                desc: "Alterna entre Nombres, Sí o No, Sorteo, Equipos, Números, Comida, Retos y Fútbol en un clic.",
              },
              {
                icon: <IoPhonePortraitOutline className="text-xl text-green-600" />,
                bg: "from-green-50 to-emerald-50",
                border: "border-green-200",
                title: "Rápida en cualquier móvil",
                desc: "Controles táctiles claros y modo oscuro o pantalla completa para proyector y pizarra digital.",
              },
              {
                icon: <IoShareSocialOutline className="text-xl text-purple-600" />,
                bg: "from-purple-50 to-violet-50",
                border: "border-purple-200",
                title: "Comparte por WhatsApp",
                desc: "Envía tu ruleta personalizada en español conservando tus opciones, colores y resultados.",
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

      <SpanishRelatedTools currentPath="/ruleta-aleatoria" englishHref="/" englishLabel="English Homepage" />

      <section className="py-8 lg:py-12 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 text-center mb-6">
            Preguntas Frecuentes sobre la Ruleta Online
          </h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group bg-gray-50 rounded-xl p-4 sm:p-5 border border-gray-200">
                <summary className="font-bold text-gray-900 text-sm sm:text-base cursor-pointer list-none flex items-center justify-between gap-2">
                  <span>{faq.question}</span>
                  <span className="text-gray-400 text-xs group-open:rotate-180 transition-transform flex-shrink-0">▼</span>
                </summary>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-2.5">{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/ruleta-para-compartir"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-md transition-colors"
            >
              Crear y Compartir una Ruleta Personalizada
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
