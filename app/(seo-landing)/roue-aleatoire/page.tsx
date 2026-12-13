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
import { FR_PRESETS } from "@/lib/international-data";
import {
  IoSparklesOutline,
  IoShieldCheckmarkOutline,
  IoPhonePortraitOutline,
  IoShareSocialOutline,
  IoGlobeOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Roue Aléatoire Gratuite – Tirage au Sort en Ligne",
  description:
    "Créez votre roue aléatoire gratuite, ajoutez des prénoms ou des options et lancez le tirage au sort en ligne instantanément, sans inscription.",
  canonical: "/roue-aleatoire",
  languages: HOMEPAGE_HREFLANG,
  locale: "fr_FR",
});

const DEFAULT_FR_ENTRIES = FR_PRESETS[0].entries;

const FAQS = [
  {
    question: "Comment fonctionne cette roue aléatoire pour un tirage au sort ?",
    answer:
      "Notre roue aléatoire utilise la Web Crypto API de votre navigateur pour un tirage impartial. Lorsque tous les choix ont le même poids (1x), chaque option a exactement la même probabilité ; si vous augmentez un poids (2x, 3x ou 5x), la probabilité suit le poids choisi.",
  },
  {
    question: "La roue des prénoms en ligne est-elle vraiment gratuite ?",
    answer:
      "Oui, l'outil est 100 % gratuit et ne demande ni inscription ni compte. Ajoutez vos prénoms ou lots en masse, modifiez les couleurs et lancez la roue autant de fois que souhaité.",
  },
  {
    question: "Peut-on retirer un gagnant pour éviter les doublons ?",
    answer:
      "Oui. Après chaque tirage au sort, cliquez sur le bouton permettant de retirer le gagnant afin de continuer uniquement avec les participants restants.",
  },
  {
    question: "Comment partager ma roue personnalisée avec des amis ?",
    answer:
      "Cliquez sur « Partager la Roue » pour copier votre lien direct /roue-aleatoire ou l'envoyer par WhatsApp en conservant exactement vos choix et couleurs.",
  },
  {
    question: "La roue fonctionne-t-elle sur mobile et tableau interactif ?",
    answer:
      "Oui, l'interface tactile s'adapte à tous les smartphones, tablettes et écrans d'ordinateur, avec un mode plein écran idéal en classe ou en direct.",
  },
];

export default function RoueAleatoirePage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Roue Aléatoire Gratuite – Tirage au Sort en Ligne",
    url: `${SITE_CONFIG.url}/roue-aleatoire`,
    description:
      "Roue aléatoire en ligne gratuite pour tirer au sort des prénoms, décider oui ou non, répartir des équipes et animer vos concours.",
    featureList:
      "Roue aléatoire gratuite, Roue des prénoms, Tirage au sort en ligne, Modèles prêts à l'emploi, Partage WhatsApp",
    inLanguage: "fr",
  });

  const faqSchema = generateFAQSchema(FAQS, "fr");

  const howToSchema = generateHowToSchema({
    name: "Comment lancer un tirage au sort avec la roue aléatoire",
    description: "Configurez votre roue et obtenez un résultat aléatoire en 3 étapes.",
    inLanguage: "fr",
    steps: [
      {
        position: 1,
        name: "Choisissez un modèle ou ajoutez vos choix",
        text: "Sélectionnez Prénoms, Oui ou Non, Nombres, Tirage au sort, Équipes, Repas ou Défis, ou collez votre propre liste.",
      },
      {
        position: 2,
        name: "Faites tourner la roue",
        text: "Cliquez sur « Tourner la Roue ! » pour désigner un gagnant aléatoire via Web Crypto API.",
      },
      {
        position: 3,
        name: "Partagez ou retirez le gagnant",
        text: "Retirez le résultat sélectionné si besoin ou envoyez votre roue personnalisée par lien ou WhatsApp.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Accueil", item: `${SITE_CONFIG.url}/roue-aleatoire` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white" lang="fr">
      <DocumentLangSync lang="fr" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-8 lg:pb-14 lg:pt-8 pt-5 bg-gradient-to-b from-blue-50/60 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <div className="text-center lg:mb-8 sm:mb-6 mb-4">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
              Roue Aléatoire – Choisissez un Nom ou une Option
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Créez votre <strong>roue aléatoire gratuite</strong>, lancez un{" "}
              <strong>tirage au sort en ligne</strong> parmi vos prénoms ou options et partagez le
              lien en un clic sans inscription.
            </p>
          </div>

          <HomeWheel
            defaultEntries={DEFAULT_FR_ENTRIES}
            storageKey="roueAleaState"
            shareTargetPath="/roue-aleatoire"
            locale="fr"
            presetModes={FR_PRESETS}
          />
        </div>
      </section>

      <section className="py-8 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Pourquoi utiliser notre Roue de la Chance en ligne ?
            </h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
              Rapide et transparente pour les classes, les jeux-concours et les choix en groupe.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: <IoShieldCheckmarkOutline className="text-xl text-blue-600" />,
                bg: "from-blue-50 to-indigo-50",
                border: "border-blue-200",
                title: "Tirage au sort équitable",
                desc: "Propulsé par la Web Crypto API : probabilité identique à poids égal et proportionnelle si vous activez les poids.",
              },
              {
                icon: <IoSparklesOutline className="text-xl text-red-600" />,
                bg: "from-red-50 to-pink-50",
                border: "border-red-200",
                title: "7 Modèles Français",
                desc: "Passez instantanément de Prénoms à Oui ou Non, Nombres, Tirage au sort, Équipes, Repas ou Défis.",
              },
              {
                icon: <IoPhonePortraitOutline className="text-xl text-green-600" />,
                bg: "from-green-50 to-emerald-50",
                border: "border-green-200",
                title: "Parfaite sur mobile",
                desc: "Sans téléchargement, compatible iOS et Android, avec plein écran et effets sonores désactivables.",
              },
              {
                icon: <IoShareSocialOutline className="text-xl text-purple-600" />,
                bg: "from-purple-50 to-violet-50",
                border: "border-purple-200",
                title: "Partage direct",
                desc: "Conservez l'URL /roue-aleatoire lors du partage par lien, code embed ou WhatsApp.",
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
            Questions fréquentes sur la Roue Aléatoire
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
          </div>
        </div>
      </section>
    </div>
  );
}
