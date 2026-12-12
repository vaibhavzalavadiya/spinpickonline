import { Metadata } from "next";
import Link from "next/link";
import FootballPlayerPicker from "@/components/FootballPlayerPicker";
import { CallToAction } from "@/components/CallToAction";
import {
  generateMetadata as genMeta,
  generateFAQSchema,
  generateWebApplicationSchema,
  generateHowToSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import { CURATED_FOOTBALL_PLAYERS } from "@/lib/football-data";
import {
  IoPeopleOutline,
  IoShieldCheckmarkOutline,
  IoTrophyOutline,
  IoSwapHorizontalOutline,
  IoSparklesOutline,
  IoFootballOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Random Football Player Picker – 116+ Stars, Legends & Starting XI",
  description:
    "Spin the random football player picker with 116+ current stars and legends. Filter by GK, DEF, MID, FWD, remove picks, or build a valid Starting XI!",
  canonical: "/random-football-player-picker",
});

const FAQS = [
  {
    question: "How many footballers are included in the Random Football Player Picker?",
    answer: `The picker includes ${CURATED_FOOTBALL_PLAYERS.length} curated, recognizable current players and football legends split across Goalkeepers (20), Defenders (32), Midfielders (32), and Forwards (32). You can also add custom names or remove players anytime.`,
  },
  {
    question: "Does the Starting XI generator follow real football formation positions?",
    answer:
      "Yes! Choose 4-3-3, 4-4-2, 3-5-2, or 4-2-3-1 and click Build Random Starting XI. The builder always drafts 1 Goalkeeper plus exact positional counts for Defenders, Midfielders, and Forwards (11 distinct players).",
  },
  {
    question: "Can I separate Current Stars from Classic Legends?",
    answer:
      "Yes! Use the pool buttons above the wheel to spin strictly Current Stars, strictly Football Legends (such as Pelé, Maradona, Zidane, Maldini, Marta, and Mia Hamm), or all players together.",
  },
  {
    question: "Can we draft unique squads with friends without drafting the same player twice?",
    answer:
      "Keep 'Remove player once drafted' checked so each picked player comes off the pool automatically until your draft or bingo challenge finishes.",
  },
  {
    question: "Can I share a Starting XI or drafted player link?",
    answer:
      "Yes! Use Share, WhatsApp, or Save Image below the wheel to export a graphic lineup card or send a direct URL preserving your drafted player or full 11-player formation.",
  },
];

export default function RandomFootballPlayerPickerPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Random Football Player Picker & Starting XI Generator",
    url: `${SITE_CONFIG.url}/random-football-player-picker`,
    description:
      "Pick random current footballers and legends filtered by GK, DEF, MID, and FWD, or generate a positionally valid 11-player Starting XI lineup.",
    featureList:
      "116+ curated current players and legends, Position filters GK DEF MID FWD, Valid 4-3-3 / 4-4-2 / 3-5-2 / 4-2-3-1 Starting XI builder, Editable custom roster, Remove drafted player mode, Shareable Starting XI URL",
  });

  const faqSchema = generateFAQSchema(FAQS);

  const howToSchema = generateHowToSchema({
    name: "How to Pick a Random Footballer or Build a Starting XI",
    description: "Draft random soccer stars or generate a full 11-man lineup.",
    steps: [
      {
        position: 1,
        name: "Filter by Position or Era",
        text: "Select All Positions, GK, DEF, MID, or FWD and toggle between Current Stars, Legends, or All players.",
      },
      {
        position: 2,
        name: "Spin for 1 Player or Build Starting XI",
        text: "Click Spin on the wheel to draft an individual player, or pick a formation like 4-3-3 and press Build Random Starting XI.",
      },
      {
        position: 3,
        name: "Copy or Share Lineup Card",
        text: "Send your drafted XI to WhatsApp or download a clean PNG lineup graphic card.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Football Club Picker", item: `${SITE_CONFIG.url}/football-club-picker` },
    {
      name: "Random Football Player Picker",
      item: `${SITE_CONFIG.url}/random-football-player-picker`,
    },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <section className="pb-6 sm:pb-10 lg:pb-14 lg:pt-10 pt-4 sm:pt-7 bg-gradient-to-b from-emerald-50/60 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <div className="text-center lg:mb-8 sm:mb-6 mb-3">
            <h1 className="text-lg sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1.5 sm:mb-3">
              Random Football Player Picker &amp; Starting XI Builder
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Spin <strong>{CURATED_FOOTBALL_PLAYERS.length} stars &amp; legends</strong> filtered by{" "}
              <strong>GK, DEF, MID, FWD</strong>—or draft a valid <strong>Starting XI</strong>.
            </p>
          </div>

          <FootballPlayerPicker />
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <IoFootballOutline className="w-6 h-6 text-emerald-600" />,
                title: "116+ Verified Stars & Legends",
                desc: "Covers men's & women's modern superstars alongside all-time World Cup icons with accurate primary positions.",
              },
              {
                icon: <IoPeopleOutline className="w-6 h-6 text-blue-600" />,
                title: "Valid Positional Starting XI",
                desc: "Automatically enforces 1 GK plus exact 4-3-3, 4-4-2, 3-5-2, or 4-2-3-1 defender/midfielder/forward slots.",
              },
              {
                icon: <IoSwapHorizontalOutline className="w-6 h-6 text-purple-600" />,
                title: "Editable Custom Player List",
                desc: "Add your Sunday League mates or custom Wonderkids with positions assigned directly inside your pool.",
              },
              {
                icon: <IoTrophyOutline className="w-6 h-6 text-amber-600" />,
                title: "Draft Nights & Creator Challenges",
                desc: "Perfect for FIFA/EA FC player drafts, football quizzes, Blind Ranking TikToks, and creator pack battles.",
              },
              {
                icon: <IoShieldCheckmarkOutline className="w-6 h-6 text-teal-600" />,
                title: "Zero Duplicate Picks Mode",
                desc: "Enable removal mode so once Mbappé, Zidane, or Alisson is drafted, nobody else can spin them twice.",
              },
              {
                icon: <IoSparklesOutline className="w-6 h-6 text-rose-600" />,
                title: "One-Click Lineup Card Export",
                desc: "Save your full Starting XI PNG image or send a shareable challenge URL to friends.",
              },
            ].map((item) => (
              <div key={item.title} className="p-5 rounded-xl border border-gray-200 bg-gray-50/70">
                <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center mb-3">
                  {item.icon}
                </div>
                <h2 className="font-bold text-gray-900 mb-1.5 text-base">{item.title}</h2>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-7 sm:py-10 lg:py-14 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-lg sm:text-2xl font-bold text-gray-900 text-center mb-5 sm:mb-7">
            Football Player Picker FAQs
          </h2>
          <div className="space-y-2.5 sm:space-y-3">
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
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-lg sm:text-2xl font-bold text-gray-900 text-center mb-6">
            Related Football Spinners &amp; Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { href: "/football-club-picker", title: "Football Club Picker", desc: "Real Madrid, PSG, Bayern & more" },
              { href: "/premier-league-team-wheel", title: "Premier League Wheel", desc: "All 20 2026/27 EPL teams" },
              { href: "/football-career-mode-challenge-wheel", title: "Career Mode Challenge", desc: "48+ manager save rules" },
              { href: "/random-football-team-generator", title: "Pickup Team Splitter", desc: "Balance 5v5, 7v7, 11v11" },
              { href: "/team-picker", title: "Team Picker", desc: "Custom group team randomizer" },
              { href: "/cricket-team-picker", title: "Cricket Team Picker", desc: "ICC cricket squads wheel" },
              { href: "/ipl-team-wheel", title: "IPL Team Wheel", desc: "Random IPL franchise wheel" },
              { href: "/tournament-draw-generator", title: "Tournament Draw", desc: "Knockout matchups & pots" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="p-4 rounded-xl border border-gray-200 bg-gray-50 hover:border-emerald-400 transition-all"
              >
                <span className="font-bold text-gray-900 text-sm block mb-0.5">{item.title}</span>
                <span className="text-xs text-gray-600">{item.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CallToAction />
    </div>
  );
}
