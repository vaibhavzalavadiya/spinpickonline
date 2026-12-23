import { Metadata } from "next";
import Link from "next/link";
import ChristmasPartyWheel from "@/components/ChristmasPartyWheel";
import { CallToAction } from "@/components/CallToAction";
import {
  generateMetadata as genMeta,
  generateFAQSchema,
  generateWebApplicationSchema,
  generateHowToSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import { CHRISTMAS_PARTY_CHALLENGES } from "@/lib/seasonal-data";
import {
  IoSparklesOutline,
  IoTimeOutline,
  IoPeopleOutline,
  IoHappyOutline,
  IoHelpCircleOutline,
  IoShieldCheckmarkOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Christmas Party Challenge Wheel – 64+ Holiday Games, Trivia & Dares",
  description:
    "Spin 64+ family-friendly Christmas party challenges for Family, Friends, Office & Kids. Includes Trivia, Charades, Funny Dares, Icebreakers & built-in timer!",
  canonical: "/christmas-party-challenge-wheel",
});

const FAQS = [
  {
    question: "How many holiday games and challenges are pre-loaded?",
    answer: `There are ${CHRISTMAS_PARTY_CHALLENGES.length} original family-friendly prompts across four play styles—Christmas Trivia (with built-in answer reveal), Charades, Funny Party Dares, and Icebreakers—tagged for Family, Friends, Office, and Kids groups.`,
  },
  {
    question: "Are the challenges safe for kids and office holiday parties?",
    answer:
      "Yes! Every built-in prompt is completely PG and family-appropriate, and you can tap the Office or Kids filter button above the wheel so only matching activities appear.",
  },
  {
    question: "How does the built-in countdown timer work?",
    answer:
      "Select 30s, 60s, or 90s beside the challenge card and press Start for charades rounds or rapid trivia lightning turns. Set it to Off anytime for relaxed dinner conversation icebreakers.",
  },
  {
    question: "Can we avoid repeating finished dares and add our own family traditions?",
    answer:
      "Yes! Auto-remove played challenges keeps used prompts off the wheel until you click Restore, and you can add unlimited custom family dares or trivia questions manually or in bulk.",
  },
];

export default function ChristmasPartyChallengeWheelPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Christmas Party Challenge & Holiday Games Wheel",
    url: `${SITE_CONFIG.url}/christmas-party-challenge-wheel`,
    description:
      "Spin 64+ original Christmas party games including trivia with answers, charades, funny dares, and icebreakers filtered for family, friends, office, and kids.",
    featureList:
      "64+ original Christmas party prompts, Family/Friends/Office/Kids group filters, Trivia/Charades/Funny/Icebreaker modes, 30s/60s/90s countdown timer, Auto-remove completed challenges, Custom challenge entry & sharing",
  });

  const faqSchema = generateFAQSchema(FAQS);

  const howToSchema = generateHowToSchema({
    name: "How to Host a Christmas Party Wheel Game Night",
    description: "Filter group-appropriate prompts, set a countdown timer, and spin.",
    steps: [
      {
        position: 1,
        name: "Filter Your Crowd & Game Type",
        text: "Pick Family, Friends, Office, or Kids and narrow down to Trivia, Charades, Funny Dares, or Icebreakers.",
      },
      {
        position: 2,
        name: "Spin & Start Optional Timer",
        text: "Spin the wheel, reveal trivia answers if needed, or start the 30s/60s/90s party countdown.",
      },
      {
        position: 3,
        name: "Skip, Complete & Share",
        text: "Skip any prompt, check off completed rounds so nobody repeats a task, and send challenges to friends online.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Christmas Gift Exchange Wheel", item: `${SITE_CONFIG.url}/christmas-gift-exchange-wheel` },
    {
      name: "Christmas Party Challenge Wheel",
      item: `${SITE_CONFIG.url}/christmas-party-challenge-wheel`,
    },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-emerald-50/15 to-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-6 lg:pb-12 pt-2.5 sm:pt-6 lg:pt-7 bg-[#F7F8FC]">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="mb-3 sm:mb-5">
            <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
              Christmas Party Challenge Wheel – Games, Trivia &amp; Dares
            </h1>
            <p className="text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
              Spin <strong>{CHRISTMAS_PARTY_CHALLENGES.length} holiday prompts</strong> with Trivia, Charades, Dares &amp; a countdown timer.
            </p>
          </div>

          <ChristmasPartyWheel />
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <IoHelpCircleOutline className="w-6 h-6 text-red-600" />,
                title: "Trivia With Instant Answer Reveal",
                desc: "Includes 16 holiday trivia questions with hidden factual answers you can uncover right on the card after guests lock guesses.",
              },
              {
                icon: <IoHappyOutline className="w-6 h-6 text-emerald-700" />,
                title: "Charades & Funny Group Tasks",
                desc: "No awkward adult-only tasks—every prompt is joyful, energetic, and safe for grandparents, coworkers, and kids alike.",
              },
              {
                icon: <IoTimeOutline className="w-6 h-6 text-amber-600" />,
                title: "Built-In 30s / 60s / 90s Timer",
                desc: "Keep party pacing snappy during silent charades and fast lightning challenges without switching to a separate stopwatch app.",
              },
              {
                icon: <IoPeopleOutline className="w-6 h-6 text-blue-600" />,
                title: "Audience-Specific Modes",
                desc: "Separate Office icebreakers from Kids-friendly charades or combine all 64 cards for mixed family game nights.",
              },
              {
                icon: <IoShieldCheckmarkOutline className="w-6 h-6 text-purple-600" />,
                title: "Auto-Remove Played Prompts",
                desc: "Check off each spun challenge automatically so every guest gets a brand-new surprise.",
              },
              {
                icon: <IoSparklesOutline className="w-6 h-6 text-rose-600" />,
                title: "Challenge Friends Remotely",
                desc: "Share your exact spun challenge card onto WhatsApp or group chats so far-away friends can try the same prompt.",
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
        <div className="container mx-auto px-4 !max-w-4xl">
          <h2 className="text-lg sm:text-2xl font-bold text-gray-900 text-center mb-5 sm:mb-7">
            Christmas Party Challenge Wheel FAQs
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
            Explore All Seasonal &amp; Giveaway Wheels
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { href: "/christmas-gift-exchange-wheel", title: "Gift Exchange Wheel", desc: "White Elephant & swap turns" },
              { href: "/secret-santa-name-picker", title: "Secret Santa Picker", desc: "Private local match generator" },
              { href: "/new-year-resolution-wheel", title: "New Year Resolution Wheel", desc: "2027 goals & habit plans" },
              { href: "/lucky-draw-wheel", title: "Lucky Draw Wheel", desc: "Holiday prize draw wheel" },
              { href: "/raffle-wheel", title: "Raffle Wheel", desc: "Online raffle picker" },
              { href: "/prize-wheel", title: "Prize Wheel", desc: "Giveaway rewards wheel" },
              { href: "/name-picker", title: "Random Name Picker", desc: "Pick players for party turns" },
              { href: "/shareable-wheels", title: "Shareable Wheels", desc: "Create custom party wheels" },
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
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
            <span className="text-gray-500 font-medium">Holiday Guides:</span>
            <Link href="/blog/christmas-party-games" className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100 transition-colors">25 Christmas Party Games</Link>
            <Link href="/blog/secret-santa-vs-white-elephant" className="px-3 py-1 rounded-full bg-red-50 text-red-700 font-semibold hover:bg-red-100 transition-colors">White Elephant vs Secret Santa Rules</Link>
            <Link href="/blog/new-years-eve-party-games" className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100 transition-colors">30 New Year&apos;s Eve Games</Link>
          </div>
        </div>
      </section>

      <CallToAction />
    </div>
  );
}
