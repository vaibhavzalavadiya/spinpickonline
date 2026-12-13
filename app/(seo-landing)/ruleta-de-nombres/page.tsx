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
import { ES_NAME_PICKER_ENTRIES, ES_NAME_PICKER_PRESETS } from "@/lib/international-data";
import {
  IoSchoolOutline,
  IoGiftOutline,
  IoPeopleOutline,
  IoCheckmarkCircleOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Ruleta de Nombres Online – Sortea Nombres Gratis",
  description:
    "Elige un nombre al azar con nuestra ruleta de nombres online gratis. Pega tu lista de alumnos, amigos o participantes, elimina ganadores y comparte al instante.",
  canonical: "/ruleta-de-nombres",
  languages: TOOL_HREFLANG.namePicker,
  locale: "es_ES",
});

const FAQS = [
  {
    question: "¿Cómo sortear nombres sin que se repita ningún ganador?",
    answer:
      "Después de girar la ruleta de nombres, pulsa «Eliminar» en la ventana del resultado para sacar a esa persona de la rueda al instante. Así el siguiente giro elegirá solo entre los nombres restantes.",
  },
  {
    question: "¿Puedo pegar una lista larga de alumnos o invitados de golpe?",
    answer:
      "Sí. Haz clic en «Añadir Varios» o cambia a la pestaña de pegar texto para introducir decenas o cientos de nombres uno por línea en segundos.",
  },
  {
    question: "¿Los nombres que escribo se suben a algún servidor?",
    answer:
      "No. La lista de nombres se procesa directamente en tu navegador y se guarda de forma local (localStorage) para que no pierdas tu clase o sorteo si recargas la página.",
  },
  {
    question: "¿Puedo compartir la ruleta de nombres por WhatsApp?",
    answer:
      "Sí. Con el botón «Compartir Ruleta» generas un enlace con los nombres cargados y puedes enviarlo directamente por WhatsApp o copiarlo para tu grupo.",
  },
];

export default function RuletaDeNombresPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Ruleta de Nombres Online",
    url: `${SITE_CONFIG.url}/ruleta-de-nombres`,
    description:
      "Selector aleatorio de nombres online gratis para profesores, clases, dinámicas en grupo, amigo invisible y sorteos rápidos.",
    featureList:
      "Pegar lista masiva de nombres, Eliminar ganador tras cada giro, Pantalla completa para pizarra digital, Historial de ganadores, Enlace compartible",
    inLanguage: "es",
  });

  const faqSchema = generateFAQSchema(FAQS, "es");

  const howToSchema = generateHowToSchema({
    name: "Cómo usar la ruleta de nombres online",
    description: "Elige un nombre al azar de forma justa en tres pasos.",
    inLanguage: "es",
    steps: [
      {
        position: 1,
        name: "Añade los nombres",
        text: "Escribe participantes uno a uno, usa «Añadir Varios» para pegar una lista completa o elige una plantilla rápida.",
      },
      {
        position: 2,
        name: "Gira la rueda de nombres",
        text: "Pulsa «¡Girar la Ruleta!» o haz clic en el centro de la ruleta para elegir a una persona al azar.",
      },
      {
        position: 3,
        name: "Retira ganadores si lo deseas",
        text: "Elimina al ganador tras el giro para sortear turnos o premios sin repeticiones.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Ruleta Aleatoria", item: `${SITE_CONFIG.url}/ruleta-aleatoria` },
    { name: "Ruleta de Nombres", item: `${SITE_CONFIG.url}/ruleta-de-nombres` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-blue-50/30 to-white" lang="es">
      <DocumentLangSync lang="es" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-8 lg:pb-14 lg:pt-8 pt-5 bg-gradient-to-b from-blue-50/70 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <nav aria-label="Breadcrumb" className="mb-3 flex justify-center text-xs text-gray-500">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/ruleta-aleatoria" className="hover:text-blue-600 transition-colors">
                  Ruleta Aleatoria
                </Link>
              </li>
              <li>/</li>
              <li className="text-gray-800 font-semibold">Ruleta de Nombres</li>
            </ol>
          </nav>

          <div className="text-center lg:mb-8 sm:mb-6 mb-4">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
              Ruleta de Nombres
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Pega tu lista, gira la <strong>ruleta de nombres online</strong> y elige a una persona al azar
              en segundos. Ideal para clases, sorteos y reuniones.
            </p>
          </div>

          <HomeWheel
            defaultEntries={ES_NAME_PICKER_ENTRIES}
            storageKey="ruletaDeNombresState"
            shareTargetPath="/ruleta-de-nombres"
            fullEditorHref="/ruleta-para-compartir"
            locale="es"
            presetModes={ES_NAME_PICKER_PRESETS}
            showClearAll
          />
        </div>
      </section>

      <section className="py-8 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8">
            Ejemplos prácticos de la Ruleta de Nombres
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: <IoSchoolOutline className="text-2xl text-blue-600" />,
                title: "Clases y profesores",
                desc: "Elige quién lee en voz alta, resuelve un ejercicio en la pizarra o expone primero, proyectándolo en pantalla completa.",
              },
              {
                icon: <IoGiftOutline className="text-2xl text-purple-600" />,
                title: "Sorteos entre amigos",
                desc: "Sortea turnos de juegos, orden de regalos o quién paga la próxima ronda sin discusiones.",
              },
              {
                icon: <IoPeopleOutline className="text-2xl text-emerald-600" />,
                title: "Reuniones y familia",
                desc: "Asigna tareas semanales en casa, turnos de cocina o moderador de una reunión diaria en equipo.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-gray-200 bg-gray-50 p-5">
                <div className="mb-2.5">{item.icon}</div>
                <h3 className="font-bold text-gray-900 mb-1.5">{item.title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/60 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-blue-900">
            <IoCheckmarkCircleOutline className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <span>
              ¿Necesitas repartir los nombres en varios grupos equilibrados en vez de elegir uno solo? Prueba el{" "}
              <Link href="/generador-de-equipos" className="font-bold underline">
                Generador de Equipos Aleatorios
              </Link>
              .
            </span>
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

      <SpanishRelatedTools currentPath="/ruleta-de-nombres" englishHref="/name-picker" />
    </div>
  );
}
