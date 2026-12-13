import Link from "next/link";
import { FiArrowRight, FiGlobe } from "react-icons/fi";

export interface SpanishToolLink {
  href: string;
  label: string;
  desc: string;
}

export const SPANISH_TOOLS_LINKS: SpanishToolLink[] = [
  {
    href: "/ruleta-aleatoria",
    label: "Ruleta Aleatoria",
    desc: "Ruleta online gratis para todo tipo de decisiones",
  },
  {
    href: "/ruleta-de-nombres",
    label: "Ruleta de Nombres",
    desc: "Elige un nombre al azar sin repetir ganadores",
  },
  {
    href: "/ruleta-para-sorteos",
    label: "Ruleta para Sorteos",
    desc: "Sorteos de premios, Instagram y múltiples ganadores",
  },
  {
    href: "/ruleta-si-o-no",
    label: "Ruleta Sí o No",
    desc: "Decide al azar en segundos con historial y conteo",
  },
  {
    href: "/generador-de-equipos",
    label: "Generador de Equipos",
    desc: "Forma grupos equilibrados y capitanes al azar",
  },
  {
    href: "/ruleta-para-compartir",
    label: "Ruleta para Compartir",
    desc: "Crea tu ruleta y envíala por WhatsApp o enlace",
  },
  {
    href: "/ruleta-de-futbol",
    label: "Ruleta de Fútbol",
    desc: "Clubes internacionales, ligas, leyendas y retos",
  },
  {
    href: "/ruleta-de-numeros",
    label: "Ruleta de Números",
    desc: "Rangos 1–10, 1–100 y rangos personalizados",
  },
];

interface SpanishRelatedToolsProps {
  currentPath: string;
  englishHref?: string;
  englishLabel?: string;
}

export default function SpanishRelatedTools({
  currentPath,
  englishHref = "/",
  englishLabel = "English Version",
}: SpanishRelatedToolsProps) {
  const others = SPANISH_TOOLS_LINKS.filter((item) => item.href !== currentPath);

  return (
    <section className="py-10 lg:py-12 bg-gray-50 border-t border-gray-200">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              Más Herramientas en Español
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Explora nuestras ruletas especializadas gratuitas y sin registro
            </p>
          </div>
          <Link
            href={englishHref}
            hrefLang="en"
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-full bg-white border border-gray-200 hover:border-blue-400 text-xs font-semibold text-gray-700 hover:text-blue-700 transition-colors"
          >
            <FiGlobe className="w-3.5 h-3.5" />
            <span>{englishLabel}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {others.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="group p-4 rounded-xl bg-white border border-gray-200 hover:border-red-300 hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                <span className="font-bold text-gray-900 group-hover:text-red-700 text-sm block mb-1 transition-colors">
                  {tool.label}
                </span>
                <span className="text-xs text-gray-600 leading-relaxed block">
                  {tool.desc}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 mt-2.5">
                Abrir <FiArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
