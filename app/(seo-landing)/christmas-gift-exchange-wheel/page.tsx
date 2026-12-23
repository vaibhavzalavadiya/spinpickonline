import { Metadata } from "next";
import Link from "next/link";
import ChristmasGiftExchangeWheel from "@/components/ChristmasGiftExchangeWheel";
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
  IoGiftOutline,
  IoSwapHorizontalOutline,
  IoShieldCheckmarkOutline,
  IoPeopleOutline,
  IoFlashOutline,
  IoSparklesOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: "Christmas Gift Exchange Wheel – White Elephant & Swap Spinner",
  description:
    "Spin the Christmas gift exchange wheel to randomize gift selection order, numbered boxes & White Elephant steal rules. Budget presets, zero duplicates, 100% free!",
  canonical: "/christmas-gift-exchange-wheel",
});

const FAQS = [
  {
    question: "How does a Christmas Gift Exchange Wheel work for White Elephant?",
    answer:
      "Add all party guests, keep 'Remove guest after draw' enabled so no name repeats, and spin to pick who opens or steals gifts in order. Switch anytime to the White Elephant Actions Wheel tab to spin fun swap rules like Steal Any Unlocked Gift or Snow Globe Shield.",
  },
  {
    question: "What is Numbered Gift Mode?",
    answer:
      "When guests drop anonymous wrapped presents under the tree numbered 1 through N, Numbered Gift Mode randomly pairs each player's turn with a specific wrapped box number so nobody accidentally opens their own gift order bias.",
  },
  {
    question: "What is the difference between a Gift Exchange Wheel and Secret Santa?",
    answer:
      "A Gift Exchange or White Elephant swap happens live at the party with shared group turns and gift stealing. A Secret Santa draw assigns every person one confidential recipient weeks ahead—try our private Secret Santa Name Picker for that.",
  },
  {
    question: "Can I track our gift budget and share the turn order?",
    answer:
      "Yes! Pick a budget preset ($15 & Under, $25 Classic Swap, $50 Premium Gift, or Homemade), draw the full order, and send the link or copy the list straight to your family group chat.",
  },
];

export default function ChristmasGiftExchangeWheelPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: "Christmas Gift Exchange & White Elephant Wheel",
    url: `${SITE_CONFIG.url}/christmas-gift-exchange-wheel`,
    description:
      "Randomize Christmas gift exchange turns, numbered gift assignments, budget rules, and White Elephant actions fairly with zero duplicate picks.",
    featureList:
      "Random gift selection turn order, Numbered Gift Mode, White Elephant Action Wheel, Duplicate pick prevention, Gift budget presets, Shareable draw results",
  });

  const faqSchema = generateFAQSchema(FAQS);

  const howToSchema = generateHowToSchema({
    name: "How to Run a Fair Christmas Gift Exchange Spinner",
    description: "Set budget rules, add guests, and draw non-repeating exchange turns.",
    steps: [
      {
        position: 1,
        name: "Set Gift Budget & Add Guests",
        text: "Select your gift budget ($15, $25, $50, or Homemade) and paste guest names manually or via Bulk Add.",
      },
      {
        position: 2,
        name: "Spin Turns or Draw Full Order",
        text: "Spin the wheel one guest at a time on your TV or tap Draw Full Order Now to pair every player with a turn and optional gift number.",
      },
      {
        position: 3,
        name: "Add White Elephant Action Spins",
        text: "Switch to the White Elephant Actions Wheel for surprise steals, swaps, and safe-gift shields.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Lucky Draw Wheel", item: `${SITE_CONFIG.url}/lucky-draw-wheel` },
    {
      name: "Christmas Gift Exchange Wheel",
      item: `${SITE_CONFIG.url}/christmas-gift-exchange-wheel`,
    },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-red-50/20 to-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-6 lg:pb-12 pt-2.5 sm:pt-6 lg:pt-7 bg-[#F7F8FC]">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="mb-3 sm:mb-5">
            <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
              Christmas Gift Exchange &amp; White Elephant Wheel
            </h1>
            <p className="text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
              Spin fairly for <strong>gift order</strong>, numbered gifts, and White Elephant swaps with budget rules.
            </p>
          </div>

          <ChristmasGiftExchangeWheel />
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <IoGiftOutline className="w-6 h-6 text-red-600" />,
                title: "Numbered Present Mode",
                desc: "Stick numbered tags 1–N onto wrapped gifts and let the randomizer match each guest turn with a wrapped number.",
              },
              {
                icon: <IoSwapHorizontalOutline className="w-6 h-6 text-emerald-700" />,
                title: "White Elephant Twist Wheel",
                desc: "Spice up Yankee Swap nights with an instant action spinner for Steals, Left Swaps, Mystery Box peeks, and Safe Shields.",
              },
              {
                icon: <IoShieldCheckmarkOutline className="w-6 h-6 text-amber-600" />,
                title: "Duplicate Prevention Built In",
                desc: "Guest removal prevents accidental repeat draws, and duplicate names are flagged automatically before spinning.",
              },
              {
                icon: <IoPeopleOutline className="w-6 h-6 text-blue-600" />,
                title: "Family, Office & Friends Ready",
                desc: "Choose preset spending caps from $15 up to $50 and paste office team rosters or family lists in seconds.",
              },
              {
                icon: <IoFlashOutline className="w-6 h-6 text-purple-600" />,
                title: "Save Card & Chat Export",
                desc: "Copy your full numbered turn order to WhatsApp or download a clean graphic card for party recaps.",
              },
              {
                icon: <IoSparklesOutline className="w-6 h-6 text-rose-600" />,
                title: "Pairs With Secret Santa",
                desc: "Hosting a confidential ahead-of-time gift draw instead? Jump right over to our local Private Secret Santa Name Picker.",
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
            Christmas Gift Exchange FAQs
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
            More Holiday, Giveaway &amp; Party Spinners
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { href: "/secret-santa-name-picker", title: "Secret Santa Picker", desc: "Private local match generator" },
              { href: "/christmas-party-challenge-wheel", title: "Christmas Party Wheel", desc: "64+ trivia, charades & dares" },
              { href: "/new-year-resolution-wheel", title: "New Year Resolution Wheel", desc: "2027 goals & 30-day plans" },
              { href: "/lucky-draw-wheel", title: "Lucky Draw Wheel", desc: "Holiday door prize draws" },
              { href: "/raffle-wheel", title: "Raffle Wheel", desc: "Ticket & charity raffle spinner" },
              { href: "/prize-wheel", title: "Prize Wheel", desc: "Weighted prize & discount wheel" },
              { href: "/name-picker", title: "Random Name Picker", desc: "Spin any guest or student list" },
              { href: "/shareable-wheels", title: "Shareable Wheels", desc: "Create & share custom wheels" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="p-4 rounded-xl border border-gray-200 bg-gray-50 hover:border-red-400 transition-all"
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
