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
import { PT_PRESETS } from "@/lib/international-data";
import {
  IoSparklesOutline,
  IoShieldCheckmarkOutline,
  IoPhonePortraitOutline,
  IoShareSocialOutline,
  IoGlobeOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Roleta Online Grátis – Roda da Sorte e Sorteador de Nomes",
  description:
    "Crie sua roleta personalizada grátis, adicione nomes ou opções e gire a roda da sorte na hora. Sem cadastro, ideal para celular, aulas e sorteios.",
  canonical: "/roda-da-sorte",
  languages: HOMEPAGE_HREFLANG,
  locale: "pt_BR",
});

const DEFAULT_PT_ENTRIES = PT_PRESETS[0].entries;

const FAQS = [
  {
    question: "Como funciona a roleta online e a roda da sorte?",
    answer:
      "Nossa roleta aleatória utiliza a Web Crypto API do navegador para escolher um resultado imparcial. Quando todas as opções mantêm peso padrão (1x), cada fatia tem exatamente a mesma probabilidade; ao aumentar o peso (2x, 3x ou 5x), a chance acompanha o peso definido.",
  },
  {
    question: "O sorteador de nomes e roleta grátis exige cadastro?",
    answer:
      "Não. A roleta online é 100% gratuita, funciona sem login e permite adicionar nomes em massa, editar cores e girar quantas vezes você precisar.",
  },
  {
    question: "Posso remover o nome sorteado para não repetir vencedor?",
    answer:
      "Sim! Depois de girar a roda da sorte, clique no botão de remover participante no modal de resultado para continuar o sorteio apenas com quem ainda não ganhou.",
  },
  {
    question: "Como compartilhar a roleta personalizada no WhatsApp?",
    answer:
      "Clique em «Compartilhar Roleta» para copiar seu link exclusivo em /roda-da-sorte ou enviar diretamente pelo WhatsApp mantendo todas as opções configuradas.",
  },
  {
    question: "Funciona bem no celular Android e iPhone?",
    answer:
      "Sim. A interface foi pensada para uso rápido no celular, com botões grandes, suporte a tela cheia e resposta suave ao toque.",
  },
];

export default function RodaDaSortePage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Roleta Online Grátis – Roda da Sorte e Sorteador de Nomes",
    url: `${SITE_CONFIG.url}/roda-da-sorte`,
    description:
      "Roleta online gratuita em português do Brasil para sortear nomes, criar times, decidir sim ou não e fazer sorteios transparentes.",
    featureList:
      "Roleta online grátis, Roda da sorte, Sorteador de nomes, Modelos prontos, Remover vencedor, Compartilhar por WhatsApp",
    inLanguage: "pt-BR",
  });

  const faqSchema = generateFAQSchema(FAQS, "pt-BR");

  const howToSchema = generateHowToSchema({
    name: "Como girar a Roleta Online e Roda da Sorte",
    description: "Monte sua lista e realize um sorteio justo em segundos.",
    inLanguage: "pt-BR",
    steps: [
      {
        position: 1,
        name: "Escolha um modelo ou cole sua lista",
        text: "Selecione Nomes, Sim ou Não, Números, Sorteio, Times, Comida ou Desafios, ou cole sua lista completa de participantes.",
      },
      {
        position: 2,
        name: "Gire a roda da sorte",
        text: "Toque em «Girar a Roda!» para escolher um item ao acaso com aleatoriedade criptográfica.",
      },
      {
        position: 3,
        name: "Remova ganhadores ou compartilhe",
        text: "Retire nomes já sorteados para novos giros ou compartilhe o link da sua roleta pelo WhatsApp.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Início", item: `${SITE_CONFIG.url}/roda-da-sorte` },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white" lang="pt-BR">
      <DocumentLangSync lang="pt-BR" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-8 lg:pb-14 lg:pt-8 pt-5 bg-gradient-to-b from-emerald-50/70 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <div className="text-center lg:mb-8 sm:mb-6 mb-4">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-3">
              Roleta Online – Crie e Gire sua Roda da Sorte
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Use nosso <strong>sorteador de nomes</strong> e <strong>roleta aleatória grátis</strong>{" "}
              para sortear amigos, definir sim ou não, dividir times e compartilhar no WhatsApp.
            </p>
          </div>

          <HomeWheel
            defaultEntries={DEFAULT_PT_ENTRIES}
            storageKey="rodaDaSorteState"
            shareTargetPath="/roda-da-sorte"
            locale="pt"
            presetModes={PT_PRESETS}
          />
        </div>
      </section>

      <section className="py-8 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Por que escolher esta Roleta Online Grátis?
            </h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
              Feita para sorteios no Instagram, aulas escolares, amigo secreto e decisões rápidas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: <IoShieldCheckmarkOutline className="text-xl text-emerald-600" />,
                bg: "from-emerald-50 to-green-50",
                border: "border-emerald-200",
                title: "Sorteio justo sem viés",
                desc: "Gerado com Web Crypto API do navegador. Pesos iguais garantem chances idênticas em cada giro da roda da sorte.",
              },
              {
                icon: <IoSparklesOutline className="text-xl text-blue-600" />,
                bg: "from-blue-50 to-indigo-50",
                border: "border-blue-200",
                title: "7 Modelos em Português",
                desc: "Troque em um toque entre Nomes, Sim ou Não, Números, Sorteio, Times, Comida e Desafios.",
              },
              {
                icon: <IoPhonePortraitOutline className="text-xl text-amber-600" />,
                bg: "from-amber-50 to-yellow-50",
                border: "border-amber-200",
                title: "Rápida no celular",
                desc: "Sem instalar aplicativo: cole listas do WhatsApp, gire na tela inteira e acompanhe o histórico de vencedores.",
              },
              {
                icon: <IoShareSocialOutline className="text-xl text-purple-600" />,
                bg: "from-purple-50 to-violet-50",
                border: "border-purple-200",
                title: "Compartilhe sua roleta",
                desc: "Gere um link compartilhável direto para /roda-da-sorte ou envie direto para seu grupo.",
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
            Dúvidas Frequentes sobre a Roda da Sorte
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
