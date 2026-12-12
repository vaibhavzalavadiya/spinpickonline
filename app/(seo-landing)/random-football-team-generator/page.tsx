import { Metadata } from "next";
import Link from "next/link";
import TeamPickerWheel from "@/components/TeamPickerWheel";
import { CallToAction } from "@/components/CallToAction";
import {
  generateMetadata as genMeta,
  generateFAQSchema,
  generateWebApplicationSchema,
  generateHowToSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import {
  IoFootballOutline,
  IoPeopleOutline,
  IoShieldCheckmarkOutline,
  IoFlashOutline,
  IoSwapHorizontalOutline,
  IoTrophyOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Random Football Team Generator – 5v5, 7v7 & 11v11 Soccer Squad Splitter",
  description:
    "Split any list of players into balanced football teams in seconds. Supports 5-a-side, 7-a-side, 11-a-side, CSV import, optional captains & exact shared squad links. Free!",
  canonical: "/random-football-team-generator",
});

const FAQS = [
  {
    question: "How is this different from picking Premier League or World clubs?",
    answer:
      "This Random Football Team Generator splits your own list of real player names into balanced 5-a-side, 7-a-side, or 11-a-side pickup squads. If you want to spin a wheel of pro football clubs like Real Madrid or Arsenal, use our Football Club Picker or Premier League Team Wheel.",
  },
  {
    question: "How does it handle odd numbers of players or incomplete rosters?",
    answer:
      "Players are distributed evenly round-robin after a cryptographically secure shuffle. For example, 11 players split into two teams become 6 vs 5 instead of 8 vs 3, and the tool clearly displays an incomplete-roster notice so organizers know right away.",
  },
  {
    question: "Can I import a roster from WhatsApp, Excel, or CSV?",
    answer:
      "Yes! Use Bulk Add to paste player names directly from a WhatsApp group chat, or click Import CSV to upload a .csv or .txt spreadsheet column of names.",
  },
  {
    question: "How does sharing preserve our exact generated teams?",
    answer:
      "Clicking Share Link copies a URL encoded with your generated squads and captains. Anyone opening that link on mobile or desktop sees the exact same teams immediately without reshuffling.",
  },
  {
    question: "Can I assign random team captains automatically?",
    answer:
      "Yes. Enable Assign Team Captains before generating teams and the randomizer designates one captain badge per squad.",
  },
  {
    question: "Is the football squad randomizer free on mobile?",
    answer:
      "100% free with zero signup, lightweight responsive controls for 320px+ phones, and local saving so your regular Tuesday night football roster stays ready.",
  },
];

export default function RandomFootballTeamGeneratorPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Random Football Team Generator – 5v5, 7v7 & 11v11 Soccer Squad Splitter",
    url: `${SITE_CONFIG.url}/random-football-team-generator`,
    description:
      "Generate balanced football and soccer teams from a player list with 5-a-side, 7-a-side, and 11-a-side formats, CSV import, captains, and shareable team links.",
    featureList:
      "Random football team generator, 5-a-side team generator, 7-a-side soccer team splitter, 11-a-side squad builder, CSV roster import, Random team captains, Exact shared team results",
  });

  const faqSchema = generateFAQSchema(FAQS);

  const howToSchema = generateHowToSchema({
    name: "How to Split Players into Random Football Teams",
    description:
      "Create fair 5v5, 7v7, or 11v11 football teams from any player list.",
    steps: [
      {
        position: 1,
        name: "Pick Format & Add Players",
        text: "Select 5-a-Side, 7-a-Side, 11-a-Side, or Custom Squads, then paste names from chat or import a CSV roster.",
      },
      {
        position: 2,
        name: "Configure Teams & Captains",
        text: "Choose 2 to 8 teams and optionally enable automatic captain selection.",
      },
      {
        position: 3,
        name: "Generate & Share Exact Teams",
        text: "Click Generate Teams! to balance squads and share the exact result link on WhatsApp or copy to your group chat.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    {
      name: "Random Football Team Generator",
      item: `${SITE_CONFIG.url}/random-football-team-generator`,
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

      <section className="pb-6 sm:pb-10 lg:pb-14 lg:pt-10 pt-4 sm:pt-7 bg-gradient-to-b from-emerald-50/70 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <div className="text-center lg:mb-8 sm:mb-6 mb-3">
            <h1 className="text-lg sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1.5 sm:mb-3">
              Random Football Team Generator – Pickup &amp; Matchday Splitter
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Split player lists into balanced <strong>5-a-side</strong>,{" "}
              <strong>7-a-side</strong>, or <strong>11-a-side</strong> football teams with optional
              captains and shareable exact lineups.
            </p>
          </div>

          <TeamPickerWheel
            shareTargetPath="/random-football-team-generator"
            toolType="random_football_team_generator"
            storageKey="randomFootballTeamGenV1"
            showFootballFormats
            defaultFormat="5-a-side"
            showCsvImport
            csvFileName="football-matchday-teams.csv"
            showRichShareBar
          />
        </div>
      </section>

      <section className="py-10 lg:py-16 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Built for Pickup Football, Sunday League &amp; PE Coaching
            </h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
              Every match starts faster when squads are drawn transparently on one screen before
              kickoff.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <IoFootballOutline className="w-6 h-6 text-emerald-600" />,
                title: "5v5, 7v7 & 11v11 Presets",
                desc: "Load typical pitch sizes in one click or customize 2 to 8 balanced squads for round-robin tournaments.",
              },
              {
                icon: <IoPeopleOutline className="w-6 h-6 text-blue-600" />,
                title: "Odd-Number & CSV Support",
                desc: "Drop in uneven attendance lists (like 11 or 13 players) and balance team counts automatically with optional CSV import.",
              },
              {
                icon: <IoSwapHorizontalOutline className="w-6 h-6 text-purple-600" />,
                title: "Exact Shared Lineups",
                desc: "Share your generated bibs and captains to WhatsApp or iMessage so everyone sees the identical teams.",
              },
              {
                icon: <IoTrophyOutline className="w-6 h-6 text-amber-600" />,
                title: "Automatic Team Captains",
                desc: "Pick unbiased captains automatically so nobody argues over who calls coin tosses or sets formations.",
              },
              {
                icon: <IoShieldCheckmarkOutline className="w-6 h-6 text-teal-600" />,
                title: "Cryptographic Randomness",
                desc: "Shuffles rosters using Web Crypto CSPRNG entropy so every teammate combination stays genuinely fair.",
              },
              {
                icon: <IoFlashOutline className="w-6 h-6 text-rose-600" />,
                title: "Club Picker vs Player Splitter",
                desc: "Need to pick pro clubs instead of players? Hop over to our Football Club Picker or Premier League Wheel anytime.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="p-5 rounded-xl border border-gray-200 bg-gray-50/70 hover:bg-white hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-lg bg-white border border-gray-200 flex items-center justify-center mb-3">
                  {card.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-1.5 text-base">{card.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-7 sm:py-10 lg:py-14 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-lg sm:text-2xl md:text-3xl font-bold text-gray-900 text-center mb-5 sm:mb-7">
            Frequently Asked Questions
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
            Explore Related Football &amp; Team Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                href: "/football-club-picker",
                title: "Football Club Picker",
                desc: "Spin pro world clubs & leagues",
              },
              {
                href: "/premier-league-team-wheel",
                title: "Premier League Wheel",
                desc: "All 20 2026/27 EPL teams",
              },
              {
                href: "/random-football-player-picker",
                title: "Football Player Picker",
                desc: "Draw stars & build Starting XI",
              },
              {
                href: "/football-career-mode-challenge-wheel",
                title: "Career Mode Challenge",
                desc: "48+ manager save challenges",
              },
              {
                href: "/team-picker",
                title: "General Team Picker",
                desc: "Any sport or classroom group",
              },
              {
                href: "/tournament-draw-generator",
                title: "Tournament Draw",
                desc: "Knockout matchups & pots",
              },
              {
                href: "/random-sports-team-generator",
                title: "Sports Team Directory",
                desc: "NBA, NFL, Cricket & EPL hubs",
              },
              {
                href: "/cricket-team-picker",
                title: "Cricket Team Picker",
                desc: "International cricket randomizer",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="p-4 rounded-xl border border-gray-200 bg-gray-50 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all"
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
