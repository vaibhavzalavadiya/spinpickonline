import { Metadata } from "next";
import Link from "next/link";
import SecretSantaPicker from "@/components/SecretSantaPicker";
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
  IoShieldCheckmarkOutline,
  IoLockClosedOutline,
  IoBanOutline,
  IoPeopleOutline,
  IoGiftOutline,
  IoCalendarOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Secret Santa Name Picker – Free Private Generator With Exclusions",
  description:
    "Free local Secret Santa generator with couple/family exclusions, duplicate checks & individual private pass-the-device reveals. No signup & 100% browser-private!",
  canonical: "/secret-santa-name-picker",
});

const FAQS = [
  {
    question: "How does your Secret Santa Name Picker keep matches private without login?",
    answer:
      "All Secret Santa assignments stay strictly inside your device's browser memory—nothing is stored on an external backend or embedded in shareable URLs. Players tap only their own card one by one using our Pass-the-Device privacy lock screen, copy their single giftee, and hide the match before passing the screen.",
  },
  {
    question: "Can we prevent couples, siblings, or spouses from drawing each other?",
    answer:
      "Yes! Use Step 2 (Optional Exclusions) to pick any two participants who should not match. The solver validates every constraint before generating a 1-to-1 draw where nobody pulls themselves or an excluded partner.",
  },
  {
    question: "What happens if too many exclusions make a draw impossible?",
    answer:
      "Our matching engine checks graph feasibility before displaying results. If someone is blocked from giving or receiving from anyone, or combined pairs leave no valid cycle, it explains clearly which rule to relax.",
  },
  {
    question: "How are duplicate participant names handled?",
    answer:
      "If two guests share a first name (such as two Alexes), the tool flags the duplicate immediately before drawing and gives you a one-click Auto-Number Duplicates button so matches stay unambiguous.",
  },
  {
    question: "Why does Secret Santa require at least 3 participants?",
    answer:
      "With only 2 people, A must draw B and B must draw A—eliminating all secrecy. Requiring 3 or more players ensures genuine surprise.",
  },
];

export default function SecretSantaNamePickerPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Secret Santa Name Picker & Private Exclusion Generator",
    url: `${SITE_CONFIG.url}/secret-santa-name-picker`,
    description:
      "Free browser-only Secret Santa generator supporting couple/family exclusions, impossible constraint checks, duplicate detection, and private pass-the-device reveals.",
    featureList:
      "Local private Secret Santa matching, Couples & family exclusions, Impossible constraint diagnostics, Duplicate name protection, Gift budget & exchange date, Zero server data storage",
  });

  const faqSchema = generateFAQSchema(FAQS);

  const howToSchema = generateHowToSchema({
    name: "How to Organize a Private Secret Santa Draw",
    description: "Run an unbiased local Secret Santa generator with exclusion rules.",
    steps: [
      {
        position: 1,
        name: "Add Group Names & Check Duplicates",
        text: "Enter at least 3 participant names manually or paste a bulk list. Auto-number duplicates if two people share the same first name.",
      },
      {
        position: 2,
        name: "Add Couple or Family Exclusions",
        text: "Select any pairs who cannot draw each other plus optional gift budget and exchange date.",
      },
      {
        position: 3,
        name: "Draw & Reveal One Person at a Time",
        text: "Generate the draw, then let each participant unlock strictly their own Secret Santa card privately and hide the screen again.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Name Picker", item: `${SITE_CONFIG.url}/name-picker` },
    {
      name: "Secret Santa Name Picker",
      item: `${SITE_CONFIG.url}/secret-santa-name-picker`,
    },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-emerald-50/20 to-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-6 lg:pb-12 pt-2.5 sm:pt-6 lg:pt-7 bg-[#F7F8FC]">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="mb-3 sm:mb-5">
            <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
              Secret Santa Name Picker – Private Exclusion Generator
            </h1>
            <p className="text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
              Draw guaranteed 1-to-1 pairs with <strong>exclusions</strong> and local private reveals—no leaked URLs.
            </p>
          </div>

          <SecretSantaPicker />
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <IoLockClosedOutline className="w-6 h-6 text-emerald-700" />,
                title: "Pass-the-Device Privacy Lock",
                desc: "Every draw starts hidden behind a confirmation prompt so no organizer or friend accidentally sees anyone else's match.",
              },
              {
                icon: <IoBanOutline className="w-6 h-6 text-red-600" />,
                title: "Couples & Siblings Exclusions",
                desc: "Block partners, spouses, or roommates from matching while our constraint solver guarantees everyone gives and receives once.",
              },
              {
                icon: <IoShieldCheckmarkOutline className="w-6 h-6 text-blue-600" />,
                title: "Impossible Constraint Checks",
                desc: "Detects over-constrained groups automatically and explains which exclusion pair blocks a complete Secret Santa cycle.",
              },
              {
                icon: <IoPeopleOutline className="w-6 h-6 text-purple-600" />,
                title: "Safe Duplicate Detection",
                desc: "Prevents silent two-Sarah or two-Alex confusion by highlighting duplicate names before drawing.",
              },
              {
                icon: <IoCalendarOutline className="w-6 h-6 text-amber-600" />,
                title: "Budget & Exchange Date Notes",
                desc: "Embed your party spending cap and gift-swap date right onto every personal reveal card when participants copy their match.",
              },
              {
                icon: <IoGiftOutline className="w-6 h-6 text-rose-600" />,
                title: "Live Party? Try White Elephant",
                desc: "Swapping wrapped gifts live in the living room instead? Switch to our Christmas Gift Exchange Wheel in one tap.",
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
            Secret Santa Picker FAQs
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
            Holiday &amp; Party Randomizers
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { href: "/christmas-gift-exchange-wheel", title: "Gift Exchange Wheel", desc: "White Elephant & swap turns" },
              { href: "/christmas-party-challenge-wheel", title: "Christmas Party Wheel", desc: "64+ holiday trivia & dares" },
              { href: "/new-year-resolution-wheel", title: "Resolution Wheel", desc: "2027 goals & challenge tracker" },
              { href: "/name-picker", title: "Random Name Picker", desc: "Classroom & party winner picker" },
              { href: "/lucky-draw-wheel", title: "Lucky Draw Wheel", desc: "Holiday prize draw wheel" },
              { href: "/raffle-wheel", title: "Raffle Wheel", desc: "Fair ticket draw spinner" },
              { href: "/prize-wheel", title: "Prize Wheel", desc: "Custom weighted prize wheel" },
              { href: "/shareable-wheels", title: "Shareable Wheels", desc: "Build & share custom wheels" },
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
            <Link href="/blog/secret-santa-vs-white-elephant" className="px-3 py-1 rounded-full bg-red-50 text-red-700 font-semibold hover:bg-red-100 transition-colors">White Elephant vs Secret Santa Rules</Link>
            <Link href="/blog/christmas-party-games" className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100 transition-colors">25 Christmas Party Games</Link>
            <Link href="/blog/new-years-eve-party-games" className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100 transition-colors">30 New Year&apos;s Eve Games</Link>
          </div>
        </div>
      </section>

      <CallToAction />
    </div>
  );
}
