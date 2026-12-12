import { Metadata } from "next";
import Link from "next/link";
import PremierLeagueWheel from "@/components/PremierLeagueWheel";
import { CallToAction } from "@/components/CallToAction";
import {
  generateMetadata as genMeta,
  generateFAQSchema,
  generateWebApplicationSchema,
  generateHowToSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import { PREMIER_LEAGUE_2026_27_CLUBS } from "@/lib/football-data";
import {
  IoTrophyOutline,
  IoShieldCheckmarkOutline,
  IoPeopleOutline,
  IoSwapHorizontalOutline,
  IoFlashOutline,
  IoColorPaletteOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Premier League Team Wheel – 2026/27 Random EPL Club Generator",
  description:
    "Spin the 2026/27 Premier League team wheel with all 20 verified EPL clubs. Includes 2-club matchup draws, exclusions, club colors & shareable links.",
  canonical: "/premier-league-team-wheel",
});

const FAQS = [
  {
    question: "Which 20 clubs are on the 2026/27 Premier League wheel?",
    answer:
      "All 20 verified 2026/27 Premier League teams are included: Arsenal, Aston Villa, AFC Bournemouth, Brentford, Brighton & Hove Albion, Chelsea, Coventry City, Crystal Palace, Everton, Fulham, Hull City, Ipswich Town, Leeds United, Liverpool, Manchester City, Manchester United, Newcastle United, Nottingham Forest, Sunderland, and Tottenham Hotspur.",
  },
  {
    question: "Which newly promoted clubs joined the 2026/27 Premier League?",
    answer:
      "Coventry City, Ipswich Town, and Hull City earned promotion for the 2026/27 Premier League campaign and are marked with a 26/27 badge in the interactive club checklist.",
  },
  {
    question: "How do I spin a random 2-club Premier League matchup?",
    answer:
      "Click the 2-Club Matchup button above the wheel to instantly pair one Home club and one Away club from your active teams using unbiased cryptographic shuffling.",
  },
  {
    question: "Can I exclude Big Six teams or remove drawn teams after each spin?",
    answer:
      "Yes! Uncheck any club in the right-hand checklist to exclude it before spinning, and keep 'Remove picked club after spin' enabled for unique tournament or FIFA group drafts without duplicates.",
  },
  {
    question: "What makes this different from the general Football Club Picker?",
    answer:
      "The Football Club Picker features global clubs across La Liga, Serie A, MLS, and Bundesliga alongside challenge presets. This page focuses specifically on all 20 Premier League clubs with kit colors, promoted badges, 2-club matchup generation, and one-tap club exclusions.",
  },
];

export default function PremierLeagueTeamWheelPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Premier League Team Wheel – 2026/27 EPL Club Picker",
    url: `${SITE_CONFIG.url}/premier-league-team-wheel`,
    description:
      "Spin the random 2026/27 Premier League team wheel featuring all 20 verified EPL clubs, club colors, 2-club matchup mode, exclusions, and draw history.",
    featureList:
      "2026/27 Premier League clubs, Club kit color swatches, Random 2-club matchup generator, Exclude/include team checklist, Remove selected team unique draw, Shareable URL and embed",
  });

  const faqSchema = generateFAQSchema(FAQS);

  const howToSchema = generateHowToSchema({
    name: "How to Spin a Random 2026/27 Premier League Team",
    description: "Select a random EPL club or 2-club Kick-Off matchup cleanly.",
    steps: [
      {
        position: 1,
        name: "Customize Active EPL Clubs",
        text: "Start with all 20 verified 2026/27 Premier League teams or toggle off clubs you want excluded.",
      },
      {
        position: 2,
        name: "Spin Once or Draw a Matchup",
        text: "Click Spin for a single club or press 2-Club Matchup for an instant Home vs Away head-to-head fixture.",
      },
      {
        position: 3,
        name: "Track History & Share",
        text: "Remove drawn teams automatically for multi-player drafts and copy or share your wheel result link.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Football Club Picker", item: `${SITE_CONFIG.url}/football-club-picker` },
    {
      name: "Premier League Team Wheel",
      item: `${SITE_CONFIG.url}/premier-league-team-wheel`,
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

      <section className="pb-6 sm:pb-10 lg:pb-14 lg:pt-10 pt-4 sm:pt-7 bg-gradient-to-b from-purple-50/70 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <div className="text-center lg:mb-8 sm:mb-6 mb-3">
            <h1 className="text-lg sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1.5 sm:mb-3">
              Premier League Team Wheel (2026/27 Season)
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Spin all <strong>20 official 2026/27 EPL clubs</strong> with kit colors, exclusions,
              unique draws, and instant <strong>2-club matchups</strong>.
            </p>
          </div>

          <PremierLeagueWheel />
        </div>
      </section>

      {/* Official 2026/27 EPL 20 Club Directory Grid (server rendered for SEO clarity) */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 text-center mb-3">
            Verified 2026/27 Premier League Clubs on the Wheel
          </h2>
          <p className="text-sm sm:text-base text-gray-600 text-center max-w-2xl mx-auto mb-7">
            Updated for the 2026/27 season including newly promoted Coventry City, Ipswich Town, and
            Hull City alongside every returning top-flight side.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {PREMIER_LEAGUE_2026_27_CLUBS.map((club) => (
              <div
                key={club.id}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-200 bg-gray-50"
              >
                <span
                  className="w-4 h-4 rounded-full border border-gray-300 flex-shrink-0"
                  style={{ backgroundColor: club.primaryColor }}
                />
                <div className="min-w-0">
                  <span className="text-xs sm:text-sm font-bold text-gray-900 block truncate">
                    {club.shortName}
                  </span>
                  <span className="text-[10px] text-gray-500">
                    {club.promoted2026 ? `${club.code} • Promoted 26/27` : club.code}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-gray-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <IoColorPaletteOutline className="w-6 h-6 text-purple-700" />,
                title: "Authentic Club Color Palettes",
                desc: "Every slice and matchup card displays primary and secondary Premier League colors for quick visual recognition.",
              },
              {
                icon: <IoSwapHorizontalOutline className="w-6 h-6 text-indigo-600" />,
                title: "Instant 2-Club Matchups",
                desc: "Skip spinning twice when setting up 1v1 couch co-op or online Kick-Off games—draw Home vs Away simultaneously.",
              },
              {
                icon: <IoTrophyOutline className="w-6 h-6 text-amber-600" />,
                title: "Unique League Drafts",
                desc: "Auto-exclude each drawn club after spinning so 2 to 20 friends each receive a distinct Premier League team.",
              },
              {
                icon: <IoPeopleOutline className="w-6 h-6 text-emerald-600" />,
                title: "Custom Pools & Exclusions",
                desc: "Filter out overpowered top-six sides, add custom Championship wildcards, or test underdog-only spins.",
              },
              {
                icon: <IoShieldCheckmarkOutline className="w-6 h-6 text-blue-600" />,
                title: "Cryptographic Fair Spins",
                desc: "Powered by Web Crypto API entropy for provably fair 1-in-20 probability on every turn.",
              },
              {
                icon: <IoFlashOutline className="w-6 h-6 text-rose-600" />,
                title: "Zero-Login Stream Overlay",
                desc: "Built-in Share Link, Notion/blog iframe embed, and clean OBS Studio transparent overlay URL.",
              },
            ].map((item) => (
              <div key={item.title} className="bg-white p-5 rounded-xl border border-gray-200">
                <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center mb-3">
                  {item.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-1.5 text-base">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-7 sm:py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-lg sm:text-2xl md:text-3xl font-bold text-gray-900 text-center mb-5 sm:mb-7">
            Premier League Wheel FAQs
          </h2>
          <div className="space-y-2.5 sm:space-y-3">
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
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-gray-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-lg sm:text-2xl font-bold text-gray-900 text-center mb-6">
            More Football &amp; Sports Team Spinners
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { href: "/football-club-picker", title: "World Football Club Picker", desc: "Real Madrid, Bayern, MLS & more" },
              { href: "/football-career-mode-challenge-wheel", title: "Career Mode Challenge", desc: "Club + objective + restrictions" },
              { href: "/random-football-player-picker", title: "Football Player Picker", desc: "116+ stars & valid Starting XI" },
              { href: "/random-football-team-generator", title: "Pickup Squad Generator", desc: "Split players 5v5, 7v7, 11v11" },
              { href: "/ipl-team-wheel", title: "IPL Team Wheel", desc: "All 10 IPL cricket franchises" },
              { href: "/cricket-team-picker", title: "Cricket Team Picker", desc: "ICC cricket squads wheel" },
              { href: "/tournament-draw-generator", title: "Tournament Draw Tool", desc: "Knockout fixture brackets" },
              { href: "/random-sports-team-generator", title: "Sports Wheels Hub", desc: "NBA, NFL, EPL & cricket tools" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="p-4 rounded-xl border border-gray-200 bg-white hover:border-purple-400 hover:bg-purple-50/30 transition-all"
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
