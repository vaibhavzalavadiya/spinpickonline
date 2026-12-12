import { Metadata } from "next";
import Link from "next/link";
import CareerModeChallengeWheel from "@/components/CareerModeChallengeWheel";
import { CallToAction } from "@/components/CallToAction";
import {
  generateMetadata as genMeta,
  generateFAQSchema,
  generateWebApplicationSchema,
  generateHowToSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import { CAREER_CHALLENGES } from "@/lib/football-data";
import {
  IoTrophyOutline,
  IoShieldCheckmarkOutline,
  IoGameControllerOutline,
  IoSwapHorizontalOutline,
  IoTrendingUpOutline,
  IoPeopleOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Football Career Mode Challenge Wheel – Randomizer & Save Ideas",
  description:
    "Spin 48+ original Football Career Mode challenges by Easy, Medium, or Hard difficulty. Combines random club, board objective & non-conflicting transfer/academy rules!",
  canonical: "/football-career-mode-challenge-wheel",
});

const FAQS = [
  {
    question: "How many Career Mode challenges are included on this wheel?",
    answer: `Our generator features ${CAREER_CHALLENGES.length} original challenges spanning Transfer restrictions, Youth Academy builds, Financial/Budget rules, Tactical systems, and Club Rebuilds, plus 30 clubs and tier-matched season objectives.`,
  },
  {
    question: "How does it avoid contradictory Career Mode rules?",
    answer:
      "Every rule carries incompatibility tags (for example, 'Complete Transfer Embargo' never pairs with 'Free Agents Only' or 'One Marquee Signing Cap', and 'Academy Only' never pairs with 'Veteran Last Dance XI'). Whenever you generate a complete challenge, conflicting rules and unrealistic club/objective pairs are filtered out automatically.",
  },
  {
    question: "Can I pick challenges for EA Sports FC 26 / FC 25 or Football Manager?",
    answer:
      "Yes! Transfer embargoes, release-clause-only recruitment, Moneyball 78 OVR caps, back-three tactical pacts, and youth academy pipelines work seamlessly in both EA Sports FC Career Mode and Football Manager saves.",
  },
  {
    question: "How do I challenge a friend with my exact save?",
    answer:
      "Use the Challenge a Friend or Share button to send a custom URL encoding your exact Club, Season Objective, and Rules, or save the graphic result card to post in TikTok, YouTube Shorts, Reddit, or Discord servers.",
  },
  {
    question: "Can I filter strictly for Hard rebuilds or Youth Academy saves?",
    answer:
      "Yes! Toggle Easy, Medium, or Hard and filter by Transfers, Academy, Budget, Tactical, or Rebuild above the wheel before spinning or generating.",
  },
];

export default function FootballCareerModeChallengeWheelPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Football Career Mode Challenge Wheel & Randomizer",
    url: `${SITE_CONFIG.url}/football-career-mode-challenge-wheel`,
    description:
      "Generate non-contradictory Football Career Mode challenges combining a random club, objective, transfer/budget/academy restrictions, and friend challenge sharing.",
    featureList:
      "48+ original Career Mode challenges, Easy Medium Hard difficulty filters, Conflict-free rule generator, Random club & objective pairing, Challenge a friend exact URL, PNG save card download",
  });

  const faqSchema = generateFAQSchema(FAQS);

  const howToSchema = generateHowToSchema({
    name: "How to Generate a Football Career Mode Challenge",
    description:
      "Spin or generate a non-conflicting Career Mode save challenge with club, objective, and rules.",
    steps: [
      {
        position: 1,
        name: "Select Difficulty & Category",
        text: "Filter by Easy, Medium, or Hard and narrow to Transfers, Academy, Budget, Tactical, or Rebuild—or keep All.",
      },
      {
        position: 2,
        name: "Spin Wheel or Click Generate",
        text: "Spin the wheel to draw a rule or click Generate Complete Challenge to combine a random club, objective, and two compatible restrictions.",
      },
      {
        position: 3,
        name: "Challenge a Friend",
        text: "Copy the exact challenge URL or download your save graphic card to compare results with friends.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Football Club Picker", item: `${SITE_CONFIG.url}/football-club-picker` },
    {
      name: "Football Career Mode Challenge Wheel",
      item: `${SITE_CONFIG.url}/football-career-mode-challenge-wheel`,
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

      <section className="pb-6 sm:pb-10 lg:pb-14 lg:pt-10 pt-4 sm:pt-7 bg-gradient-to-b from-indigo-50/70 to-white">
        <div className="container mx-auto px-3 sm:px-4 max-w-7xl">
          <div className="text-center lg:mb-8 sm:mb-6 mb-3">
            <h1 className="text-lg sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1.5 sm:mb-3">
              Football Career Mode Challenge Wheel &amp; Randomizer
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              Spin <strong>{CAREER_CHALLENGES.length} challenges</strong> or roll a complete{" "}
              <strong>conflict-free Career Mode save</strong> and challenge a friend.
            </p>
          </div>

          <CareerModeChallengeWheel />
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <IoShieldCheckmarkOutline className="w-6 h-6 text-indigo-600" />,
                title: "Zero Contradictory Combinations",
                desc: "Smart compatibility logic ensures you never roll 'No Transfers' alongside 'Sign 3 U-21 Stars' or an Academy embargo alongside a Veteran XI.",
              },
              {
                icon: <IoGameControllerOutline className="w-6 h-6 text-blue-600" />,
                title: "Built for FC 25/26 & FM Creators",
                desc: "Download a bold 960x560 save card image or share a 1-click link tailored for Discord, Reddit, and Shorts communities.",
              },
              {
                icon: <IoTrophyOutline className="w-6 h-6 text-amber-600" />,
                title: "Tier-Matched Objectives",
                desc: "Underdog promotion sides receive underdog board targets, while European giants face Title or Treble pressure.",
              },
              {
                icon: <IoTrendingUpOutline className="w-6 h-6 text-emerald-600" />,
                title: "Easy, Medium & Hard Tiers",
                desc: "Warm up with manageable tactical experiments or test your patience with full transfer embargoes and 78 OVR caps.",
              },
              {
                icon: <IoPeopleOutline className="w-6 h-6 text-purple-600" />,
                title: "Head-to-Head Friend Saves",
                desc: "Send your exact rolled Club + Restrictions URL so two managers run identical rules over one season and compare trophies.",
              },
              {
                icon: <IoSwapHorizontalOutline className="w-6 h-6 text-rose-600" />,
                title: "Lock Any Club & Re-Roll",
                desc: "Already starting with Coventry City, Man United, or Wrexham? Pick your specific team in the Club Pool dropdown first.",
              },
            ].map((card) => (
              <div key={card.title} className="p-5 rounded-xl border border-gray-200 bg-gray-50/70">
                <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center mb-3">
                  {card.icon}
                </div>
                <h2 className="font-bold text-gray-900 mb-1.5 text-base">{card.title}</h2>
                <p className="text-sm text-gray-600 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-7 sm:py-10 lg:py-14 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-lg sm:text-2xl font-bold text-gray-900 text-center mb-5 sm:mb-7">
            Career Mode Challenge FAQs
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
            Explore More Football Randomizers
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { href: "/football-club-picker", title: "Football Club Picker", desc: "Real Madrid, Bayern, MLS & more" },
              { href: "/premier-league-team-wheel", title: "Premier League Wheel", desc: "All 20 2026/27 EPL teams" },
              { href: "/random-football-player-picker", title: "Football Player Picker", desc: "116+ players & Starting XI" },
              { href: "/random-football-team-generator", title: "Pickup Squad Generator", desc: "Balanced 5v5, 7v7, 11v11" },
              { href: "/team-picker", title: "General Team Picker", desc: "Split any group cleanly" },
              { href: "/cricket-team-picker", title: "Cricket Team Picker", desc: "ICC teams randomizer" },
              { href: "/ipl-team-wheel", title: "IPL Team Wheel", desc: "All 10 IPL franchises" },
              { href: "/tournament-draw-generator", title: "Tournament Draw", desc: "Knockout fixture brackets" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="p-4 rounded-xl border border-gray-200 bg-gray-50 hover:border-indigo-400 transition-all"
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
