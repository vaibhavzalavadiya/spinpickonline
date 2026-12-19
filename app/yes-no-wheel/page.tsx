import { Metadata } from "next";
import {
  generateMetadata,
  generateWebApplicationSchema,
  generateFAQSchema,
  generateBreadcrumbSchema,
  generateHowToSchema,
  TOOL_HREFLANG,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import {
  FiZap,
  FiShield,
  FiSliders,
  FiSmartphone,
  FiArrowUp,
  FiArrowRight,
  FiChevronDown,
} from "react-icons/fi";
import Link from "next/link";
import YesNoWheel from "@/components/YesNoWheel";
import WheelThumbnailSvg from "@/components/wheel/WheelThumbnailSvg";
import { CallToAction } from "@/components/CallToAction";

export const metadata: Metadata = generateMetadata({
  title: "Yes or No Wheel – Free Decision Spinner | Instant Answer",
  description:
    "Can't decide? Spin the yes or no wheel for an instant answer. Free, fair, and fun decision maker. No signup. Works on mobile and desktop instantly.",
  canonical: "/yes-no-wheel",
  languages: TOOL_HREFLANG.yesNo,
});

const YES_NO_FAQS = [
  {
    question: "Is the yes or no wheel truly random and fair?",
    answer:
      "Yes! Our yes or no wheel uses a cryptographically secure random number generator (RNG), ensuring a perfect 50/50 probability. Unlike basic spinner wheels, our decision wheel provides truly unbiased random results.",
  },
  {
    question: "How is this different from a coin flip?",
    answer:
      "While both provide 50/50 odds, our yes no wheel is more engaging with visual spinning motion. It's perfect for streaming, group decisions, and adding excitement. Plus, you can customize it with different options beyond just yes and no!",
  },
  {
    question: "Can I add more options beyond yes and no?",
    answer:
      'Absolutely! While we default to yes and no for the decision wheel, you can add any options you want. Try "maybe", "ask later", or any custom choices. Our spin wheel is fully customizable for any decision you need to make.',
  },
  {
    question: "Does the yes no spinner work on mobile?",
    answer:
      "Yes! Our yes or no wheel is fully optimized for mobile devices with touch-friendly controls. The spinner wheel works smoothly on phones, tablets, and desktops. No app download required - just open and spin!",
  },
];

export default function YesNoWheelPage() {
  const applicationSchema = generateWebApplicationSchema();
  const faqSchema = generateFAQSchema(YES_NO_FAQS);

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Yes or No Wheel", item: `${SITE_CONFIG.url}/yes-no-wheel` },
  ]);

  const howToSchema = generateHowToSchema({
    name: "How to Use the Yes or No Wheel",
    description:
      "Get an instant yes or no answer using our free decision spinner.",
    steps: [
      {
        name: "Open the Yes/No Wheel",
        text: "Visit the yes or no wheel page — no signup needed.",
        position: 1,
      },
      {
        name: "Customize Options",
        text: "The wheel defaults to Yes and No. Add Maybe or other options if desired.",
        position: 2,
      },
      {
        name: "Spin for Your Answer",
        text: "Click Spin and the wheel randomly selects Yes or No for you.",
        position: 3,
      },
    ],
  });

  return (
    <div className="min-h-screen bg-[#F7F8FC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(applicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />

      {/* Interactive Yes/No Wheel Workspace */}
      <section
        id="try-wheel"
        className="pb-6 lg:pb-12 pt-2.5 sm:pt-6 lg:pt-7 bg-[#F7F8FC]"
      >
        <div className="container mx-auto px-3 sm:px-4">
          <YesNoWheel
            titleSlot={
              <div>
                <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
                  Yes or No Wheel – Spin the Decision Maker Online Free
                </h1>
                <p className="speakable-summary text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
                  Spin for an instant 50/50 answer—switch to Maybe or Best of 3/5 anytime.
                </p>
              </div>
            }
          />
        </div>
      </section>

      {/* Back to Wheel + Try Another Wheel */}
      <section className="bg-white border-y border-[#E4E8F2] py-6 sm:py-8">
        <div className="container mx-auto px-4 !max-w-4xl">
          <div className="flex justify-center mb-5 sm:mb-6">
            <a
              href="#try-wheel"
              className="min-h-[40px] px-5 py-2 rounded-full border border-[#245BFF]/30 bg-white hover:bg-[#245BFF]/5 text-xs sm:text-sm font-semibold text-[#245BFF] inline-flex items-center justify-center gap-2 shadow-2xs transition-colors"
            >
              <span>Back to wheel</span>
              <FiArrowUp className="w-4 h-4 shrink-0" />
            </a>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-[#10132E] mb-4">
            Try another tool
          </h2>
          <div className="grid grid-cols-3 gap-3 sm:gap-5">
            <Link
              href="/decision-wheel"
              className="group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 hover:bg-white hover:border-[#245BFF]/50 transition-all"
            >
              <WheelThumbnailSvg
                colors={["#245BFF", "#8B2CFF", "#10B981", "#F59E0B", "#EF4444"]}
                size={48}
                className="group-hover:scale-105 transition-transform"
              />
              <span className="mt-2 text-xs sm:text-sm font-semibold text-[#10132E] group-hover:text-[#245BFF]">
                Decision wheel
              </span>
            </Link>
            <Link
              href="/name-picker"
              className="group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 hover:bg-white hover:border-[#245BFF]/50 transition-all"
            >
              <WheelThumbnailSvg
                colors={["#8B2CFF", "#245BFF", "#059669", "#F59E0B"]}
                size={48}
                className="group-hover:scale-105 transition-transform"
              />
              <span className="mt-2 text-xs sm:text-sm font-semibold text-[#10132E] group-hover:text-[#245BFF]">
                Name picker
              </span>
            </Link>
            <Link
              href="/flip-a-coin"
              className="group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 hover:bg-white hover:border-[#245BFF]/50 transition-all"
            >
              <WheelThumbnailSvg
                colors={["#F59E0B", "#245BFF", "#F59E0B", "#245BFF"]}
                size={48}
                className="group-hover:scale-105 transition-transform"
              />
              <span className="mt-2 text-xs sm:text-sm font-semibold text-[#10132E] group-hover:text-[#245BFF]">
                Flip a coin
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* How to Use (matches HowTo schema) */}
      <section className="py-10 lg:py-14 bg-[#F7F8FC]">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-3xl font-bold text-[#10132E] mb-2">
              How to Use the Yes or No Wheel
            </h2>
            <p className="text-xs sm:text-base text-[#59627B] max-w-2xl mx-auto">
              Get an instant yes or no answer using our free decision spinner.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            <div className="sp-card p-5 flex md:flex-col items-start md:items-center md:text-center gap-3.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#245BFF] text-white font-bold text-sm flex items-center justify-center shrink-0">
                1
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#10132E] mb-1">
                  Open the Yes/No Wheel
                </h3>
                <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                  Visit the yes or no wheel page — no signup needed. Add an optional question if you want to display or share it.
                </p>
              </div>
            </div>

            <div className="sp-card p-5 flex md:flex-col items-start md:items-center md:text-center gap-3.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#8B2CFF] text-white font-bold text-sm flex items-center justify-center shrink-0">
                2
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#10132E] mb-1">
                  Customize Options
                </h3>
                <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                  The wheel defaults to Yes and No. Switch to Yes / No / Maybe, pick Best of 3 or Best of 5, or adjust the wheel segments.
                </p>
              </div>
            </div>

            <div className="sp-card p-5 flex md:flex-col items-start md:items-center md:text-center gap-3.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#059669] text-white font-bold text-sm flex items-center justify-center shrink-0">
                3
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#10132E] mb-1">
                  Spin for Your Answer
                </h3>
                <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                  Tap Spin (or press Space) and the wheel randomly selects Yes or No for you, tracking your results automatically.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What Is + Key Features & Use Cases (Consolidated, zero repetition) */}
      <section className="py-10 lg:py-14 bg-white border-y border-[#E4E8F2]">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="max-w-3xl mb-8">
            <h2 className="text-xl sm:text-3xl font-bold text-[#10132E] mb-3">
              What is a Yes or No Wheel?
            </h2>
            <p className="text-sm sm:text-base text-[#59627B] leading-relaxed mb-3">
              A yes or no wheel (also called a yes no spinner, decision wheel, or choice maker) is a simple random picker that lands on &ldquo;Yes&rdquo; or &ldquo;No&rdquo; with fair 50/50 odds. Use it as a visual coin flip alternative when you are split between two choices and want to move past overthinking.
            </p>
            <p className="text-sm sm:text-base text-[#59627B] leading-relaxed">
              Every spin uses the Web Crypto API random number generator directly in your browser—free, instant, mobile-friendly, and with no signup required.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-4 sm:p-5">
              <div className="w-10 h-10 rounded-xl bg-[#245BFF]/10 text-[#245BFF] flex items-center justify-center mb-3">
                <FiShield className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10132E] mb-1">
                True 50/50 Fairness
              </h3>
              <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                Cryptographically secure RNG ensures every spin is unbiased with balanced slice counts.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-4 sm:p-5">
              <div className="w-10 h-10 rounded-xl bg-[#8B2CFF]/10 text-[#8B2CFF] flex items-center justify-center mb-3">
                <FiSliders className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10132E] mb-1">
                Maybe &amp; Best-of Modes
              </h3>
              <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                Add &ldquo;Maybe&rdquo;, multiply segments up to 5x, or play Best of 3 and Best of 5 series.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-4 sm:p-5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center mb-3">
                <FiZap className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10132E] mb-1">
                Instant Tie-Breaker
              </h3>
              <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                Settle everyday choices—dinner plans, purchases, party games, or who goes first—in seconds.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-4 sm:p-5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                <FiSmartphone className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10132E] mb-1">
                Built for Mobile &amp; Live
              </h3>
              <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                Smooth touch controls, sound toggle, fullscreen mode, and shareable links for friends or streams.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Explore More Decision Tools & Guides (Preserves ALL existing internal links) */}
      <section className="py-10 lg:py-14 bg-[#F7F8FC]">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="mb-6">
            <h2 className="text-xl sm:text-3xl font-bold text-[#10132E] mb-1.5">
              More Decision Tools &amp; Guides
            </h2>
            <p className="text-xs sm:text-base text-[#59627B]">
              Explore alternative randomizers and practical guides for fast, fair decisions.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              {
                href: "/decision-wheel",
                label: "Decision Wheel",
                desc: "Multi-option choices",
              },
              {
                href: "/random-choice-picker",
                label: "Choice Picker",
                desc: "Pick from any list",
              },
              {
                href: "/name-picker",
                label: "Name Picker",
                desc: "Raffles & classrooms",
              },
              {
                href: "/picker-wheel",
                label: "Picker Wheel",
                desc: "Universal spinner",
              },
              {
                href: "/wheel-spinner",
                label: "Wheel Spinner",
                desc: "Custom colors & weights",
              },
              {
                href: "/flip-a-coin",
                label: "Flip a Coin",
                desc: "3D heads or tails",
              },
              {
                href: "/dice-roller",
                label: "Dice Roller",
                desc: "D6, D20 & custom dice",
              },
              {
                href: "/guides/how-to-use-random-picker-wheel",
                label: "How-To Guide",
                desc: "Step-by-step setup",
              },
              {
                href: "/blog/decision-making-tips",
                label: "Decision Tips",
                desc: "Beat decision fatigue",
              },
              {
                href: "/blog/overcoming-choice-paralysis",
                label: "Choice Paralysis",
                desc: "Stop overthinking",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group bg-white p-3.5 rounded-xl border border-[#E4E8F2] hover:border-[#245BFF]/50 transition-all"
              >
                <span className="font-semibold text-sm text-[#10132E] group-hover:text-[#245BFF] block mb-0.5 transition-colors">
                  {item.label}
                </span>
                <span className="text-xs text-[#59627B] block leading-snug">
                  {item.desc}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/ruleta-si-o-no"
              hrefLang="es"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E4E8F2] hover:border-[#245BFF]/40 text-xs font-semibold text-[#10132E] hover:text-[#245BFF] transition-colors"
            >
              <span>Versión en español: Ruleta Sí o No</span>
              <FiArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section (100% parity with FAQPage schema) */}
      <section className="py-10 lg:py-14 bg-white border-t border-[#E4E8F2]">
        <div className="container mx-auto px-4 !max-w-4xl">
          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-3xl font-bold text-[#10132E] mb-2">
              Yes or No Wheel FAQ
            </h2>
            <p className="text-xs sm:text-base text-[#59627B]">
              Common questions about our free yes or no spinner
            </p>
          </div>

          <div className="space-y-2.5">
            {YES_NO_FAQS.map((faq, index) => (
              <details
                key={index}
                className="group bg-white rounded-2xl border border-[#E4E8F2] open:border-[#245BFF]/40 overflow-hidden transition-colors"
              >
                <summary className="min-h-[52px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 cursor-pointer list-none font-bold text-sm sm:text-base text-[#10132E]">
                  <span className="leading-snug">{faq.question}</span>
                  <FiChevronDown className="w-4 h-4 text-[#59627B] shrink-0 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="px-4 sm:px-5 pb-4 pt-0 text-xs sm:text-sm text-[#59627B] leading-relaxed">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CallToAction />
    </div>
  );
}
