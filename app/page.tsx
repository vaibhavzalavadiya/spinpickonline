import type { Metadata } from "next";
import Link from "next/link";
import { CallToAction } from "@/components/CallToAction";
import {
  generateMetadata as genMeta,
  HOMEPAGE_HREFLANG,
  generateWebApplicationSchema,
  generateBreadcrumbSchema,
  generateHowToSchema,
  generateItemListSchema,
  getSpeakableProperty,
  generateFAQSchema,
} from "@/lib/seo";
import SchemaScript from "@/components/SchemaScript";
import { FAQS, SITE_CONFIG } from "@/lib/constants";
import HomeWheel from "@/components/HomeWheel";
import WheelThumbnailSvg from "@/components/wheel/WheelThumbnailSvg";
import {
  FiUsers,
  FiShield,
  FiSmartphone,
  FiShare2,
  FiChevronRight,
  FiChevronDown,
  FiArrowRight,
  FiArrowUp,
} from "react-icons/fi";
import { IoFastFoodOutline, IoSchoolOutline, IoGiftOutline } from "react-icons/io5";
import { HiOutlineUserGroup } from "react-icons/hi";

export const metadata: Metadata = genMeta({
  title: "Free Spin Wheel – Custom Random Picker & Wheel of Names",
  description:
    "Create a free custom spin wheel for names, teams, giveaways & decisions. Paste your list, spin instantly, and share. 100% free and fair.",
  canonical: "/",
  languages: HOMEPAGE_HREFLANG,
});

export default function Home() {
  const webAppSchema = {
    ...generateWebApplicationSchema(),
    speakable: getSpeakableProperty(["h1", ".speakable-summary"]),
  };
  const itemListSchema = generateItemListSchema([
    {
      name: "Random Picker Wheel",
      url: `${SITE_CONFIG.url}/random-picker-wheel`,
      description: "Universal random choice wheel for names, items, and giveaways",
    },
    {
      name: "Wheel of Names",
      url: `${SITE_CONFIG.url}/wheel-of-names`,
      description: "Online name wheel spinner with winner removal",
    },
    {
      name: "Yes or No Wheel",
      url: `${SITE_CONFIG.url}/yes-no-wheel`,
      description: "Instant binary decision-making spinner",
    },
    {
      name: "Team Picker",
      url: `${SITE_CONFIG.url}/team-picker`,
      description: "Balanced random team generator for sports and classrooms",
    },
    {
      name: "Spin Wheel for Giveaway",
      url: `${SITE_CONFIG.url}/spin-wheel-for-giveaway`,
      description: "Provably fair giveaway winner selector",
    },
    {
      name: "Flip a Coin",
      url: `${SITE_CONFIG.url}/flip-a-coin`,
      description: "3D physics-based coin toss simulator",
    },
    {
      name: "Dice Roller",
      url: `${SITE_CONFIG.url}/dice-roller`,
      description: "3D animated virtual dice roller with sum calculations",
    },
    {
      name: "Lucky Draw Wheel",
      url: `${SITE_CONFIG.url}/lucky-draw-wheel`,
      description: "Online lucky draw spinner for events and contests",
    },
  ]);
  const faqSchema = generateFAQSchema(FAQS.slice(0, 6));
  const breadcrumbSchema = generateBreadcrumbSchema([{ name: "Home", item: SITE_CONFIG.url }]);
  const howToSchema = generateHowToSchema({
    name: "How to Use the Random Picker Wheel",
    description: "Use our free random picker wheel to make fair, instant selections in 3 simple steps.",
    steps: [
      {
        name: "Add Your Entries",
        text: "Type or paste names, items, or options into the entry panel. Add as many as you need.",
        position: 1,
      },
      {
        name: "Customize the Wheel",
        text: "Optionally change colors, labels, or wheel size to match your needs.",
        position: 2,
      },
      {
        name: "Spin and Get Results",
        text: "Click the Spin button and the wheel will randomly select a winner. Share or spin again.",
        position: 3,
      },
    ],
  });

  return (
    <>
      <SchemaScript schema={webAppSchema} />
      <SchemaScript schema={faqSchema} />
      <SchemaScript schema={breadcrumbSchema} />
      <SchemaScript schema={howToSchema} />
      <SchemaScript schema={itemListSchema} />

      {/* Interactive Wheel Workspace */}
      <section id="try-wheel" className="bg-[#F7F8FC] pt-2.5 sm:pt-6 lg:pt-7 pb-6 lg:pb-12">
        <div className="container mx-auto px-3 sm:px-4">
          <HomeWheel
            titleSlot={
              <div>
                <h1 className="text-base sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
                  Free Random Spin Wheel
                </h1>
                <p className="speakable-summary text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug">
                  Paste your names or options, spin the wheel, and get a fair random result in seconds.
                </p>
              </div>
            }
          />
        </div>
      </section>

      {/* Quick Navigation Strip + Try Another Wheel */}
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

          <h2 className="text-base sm:text-lg font-bold text-[#10132E] mb-4">Try another wheel</h2>
          <div className="grid grid-cols-3 gap-3 sm:gap-5">
            <Link
              href="/name-picker"
              className="group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 hover:bg-white hover:border-[#245BFF]/50 transition-all"
            >
              <WheelThumbnailSvg
                colors={["#245BFF", "#8B2CFF", "#10B981", "#F59E0B", "#EF4444"]}
                size={52}
                className="group-hover:scale-105 transition-transform"
              />
              <span className="mt-2.5 text-xs sm:text-sm font-semibold text-[#10132E] group-hover:text-[#245BFF]">
                Name picker
              </span>
            </Link>

            <Link
              href="/yes-no-wheel"
              className="group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 hover:bg-white hover:border-[#245BFF]/50 transition-all"
            >
              <WheelThumbnailSvg
                colors={["#10B981", "#EF4444", "#10B981", "#EF4444"]}
                size={52}
                className="group-hover:scale-105 transition-transform"
              />
              <span className="mt-2.5 text-xs sm:text-sm font-semibold text-[#10132E] group-hover:text-[#245BFF]">
                Yes or No
              </span>
            </Link>

            <Link
              href="/team-picker"
              className="group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 hover:bg-white hover:border-[#245BFF]/50 transition-all"
            >
              <WheelThumbnailSvg
                colors={["#245BFF", "#059669", "#F59E0B", "#8B2CFF"]}
                size={52}
                className="group-hover:scale-105 transition-transform"
              />
              <span className="mt-2.5 text-xs sm:text-sm font-semibold text-[#10132E] group-hover:text-[#245BFF]">
                Teams
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-6 sm:mb-10">
            <h2 className="text-xl sm:text-3xl font-bold text-[#10132E] mb-2">
              How Our Random Picker Wheel Works
            </h2>
            <p className="text-xs sm:text-base text-[#59627B] max-w-3xl mx-auto">
              Spin our custom picker wheel in three easy steps! Ideal as a wheel of names, decision wheel, or randomizer wheel for any occasion.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="sp-card p-5 flex md:flex-col items-start md:items-center md:text-center gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#245BFF] text-white font-bold text-sm sm:text-base flex items-center justify-center shrink-0">
                1
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#10132E] mb-1">
                  Add Your Entries
                </h3>
                <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                  Type in your list of names, numbers, or choices. Perfect for creating a custom wheel spinner or random name picker with unlimited entries.
                </p>
              </div>
            </div>

            <div className="sp-card p-5 flex md:flex-col items-start md:items-center md:text-center gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#8B2CFF] text-white font-bold text-sm sm:text-base flex items-center justify-center shrink-0">
                2
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#10132E] mb-1">
                  Customize Your Spinner
                </h3>
                <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                  Choose vibrant colors for each segment with our random color generator. Make your spinning wheel unique for events or themed activities.
                </p>
              </div>
            </div>

            <div className="sp-card p-5 flex md:flex-col items-start md:items-center md:text-center gap-3.5">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#059669] text-white font-bold text-sm sm:text-base flex items-center justify-center shrink-0">
                3
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#10132E] mb-1">
                  Spin &amp; Get Results
                </h3>
                <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                  Click to spin a wheel and watch our RNG randomizer select a winner! Fair, fast, and fun — perfect for giveaways or any random selection.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Perfect For */}
      <section className="bg-[#F7F8FC] py-10 lg:py-14 border-y border-[#E4E8F2]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-6 sm:mb-10">
            <h2 className="text-xl sm:text-3xl font-bold text-[#10132E] mb-2">
              Perfect Spin Wheel For Every Occasion
            </h2>
            <p className="text-xs sm:text-base text-[#59627B] max-w-3xl mx-auto">
              Whether you need a random team picker, name selector, yes or no wheel, or decision maker — our spinner wheel tool handles it all!
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <Link
              href="/team-picker"
              className="group sp-card p-5 hover:border-[#245BFF]/60 transition-all"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#245BFF]/10 text-[#245BFF] mb-3.5">
                <HiOutlineUserGroup className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#10132E] mb-1.5 group-hover:text-[#245BFF] transition-colors">
                Random Team Picker
              </h3>
              <p className="text-xs sm:text-sm text-[#59627B] mb-3 leading-relaxed">
                Use as a random group generator or team picker wheel for fair distribution in sports, classroom projects, and work teams.
              </p>
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#245BFF]">
                Learn more <FiChevronRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              href="/lunch-decisions"
              className="group sp-card p-5 hover:border-[#8B2CFF]/60 transition-all"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#8B2CFF]/10 text-[#8B2CFF] mb-3.5">
                <IoFastFoodOutline className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#10132E] mb-1.5 group-hover:text-[#8B2CFF] transition-colors">
                Decision Wheel
              </h3>
              <p className="text-xs sm:text-sm text-[#59627B] mb-3 leading-relaxed">
                Quick decision maker for lunch or any choice. Use as a yes or no wheel or add multiple options for fair decisions.
              </p>
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#8B2CFF]">
                Learn more <FiChevronRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              href="/classroom-activities"
              className="group sp-card p-5 hover:border-[#059669]/60 transition-all"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 text-[#059669] mb-3.5">
                <IoSchoolOutline className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#10132E] mb-1.5 group-hover:text-[#059669] transition-colors">
                Name Picker for Classrooms
              </h3>
              <p className="text-xs sm:text-sm text-[#59627B] mb-3 leading-relaxed">
                Perfect random name picker and name wheel for teachers. Fair participation spinner for classroom activities and questions.
              </p>
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#059669]">
                Learn more <FiChevronRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              href="/giveaway-winner"
              className="group sp-card p-5 hover:border-pink-400 transition-all"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-pink-50 text-pink-600 mb-3.5">
                <IoGiftOutline className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#10132E] mb-1.5 group-hover:text-pink-600 transition-colors">
                Giveaway Randomizer
              </h3>
              <p className="text-xs sm:text-sm text-[#59627B] mb-3 leading-relaxed">
                Transparent random picker and wheel spinner for Instagram giveaways, YouTube contests, and raffle drawings. Build trust with fair RNG!
              </p>
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-pink-600">
                Learn more <FiChevronRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-6 sm:mb-10">
            <h2 className="text-xl sm:text-3xl font-bold text-[#10132E] mb-2">
              Why Choose Our Random Picker Wheel?
            </h2>
            <p className="text-xs sm:text-base text-[#59627B] max-w-3xl mx-auto">
              Fast, privacy-first random selection with instant sharing and saved browser lists.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <div className="sp-card p-5">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#245BFF]/10 text-[#245BFF] mb-3">
                <FiUsers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#10132E] mb-1.5">100% Free Spinner</h3>
              <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                No signup, no credit card, unlimited spins forever on desktop and mobile.
              </p>
            </div>

            <div className="sp-card p-5">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#8B2CFF]/10 text-[#8B2CFF] mb-3">
                <FiShield className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#10132E] mb-1.5">Truly Fair RNG</h3>
              <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                Cryptographically secure Web Crypto randomization ensures unbiased outcomes.
              </p>
            </div>

            <div className="sp-card p-5">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-emerald-50 text-[#059669] mb-3">
                <FiSmartphone className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#10132E] mb-1.5">Mobile Spinner Wheel</h3>
              <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                Touch-friendly layout designed around phone ergonomics with quick inline editing.
              </p>
            </div>

            <div className="sp-card p-5">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-pink-50 text-pink-600 mb-3">
                <FiShare2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#10132E] mb-1.5">Shareable Wheels</h3>
              <p className="text-xs sm:text-sm text-[#59627B] leading-relaxed">
                Generate compact links, QR codes, iframe embeds, and OBS overlays in seconds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Explore More Tools Section — Internal Links */}
      <section className="py-10 lg:py-14 bg-[#F7F8FC] border-y border-[#E4E8F2]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-6 sm:mb-9">
            <h2 className="text-xl sm:text-3xl font-bold text-[#10132E] mb-2">
              Explore Our Wheel Tools
            </h2>
            <p className="text-xs sm:text-base text-[#59627B] max-w-3xl mx-auto">
              Discover specialized wheels for names, sports, holidays, raffles, and quick decisions.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { href: "/name-picker", label: "Name Picker", desc: "Random name selector" },
              { href: "/shareable-wheels", label: "Shareable Wheels", desc: "Permanent share & embed links" },
              { href: "/yes-no-wheel", label: "Yes/No Wheel", desc: "Quick & Best-of-3 decisions" },
              { href: "/random-picker-wheel", label: "Random Picker", desc: "Pick anything" },
              { href: "/spin-wheel-for-giveaway", label: "Giveaway Wheel", desc: "Contest winners" },
              { href: "/decision-wheel", label: "Decision Wheel", desc: "Can't decide?" },
              { href: "/picker-wheel", label: "Picker Wheel", desc: "Universal picker" },
              { href: "/wheel-spinner", label: "Wheel Spinner", desc: "Custom wheels" },
              { href: "/lucky-draw-wheel", label: "Lucky Draw", desc: "Event drawings" },
              { href: "/raffle-wheel", label: "Raffle Wheel", desc: "Prize drawings" },
              { href: "/random-letter-generator", label: "Letter Generator", desc: "A–Z alphabet wheel" },
              { href: "/random-number-wheel/1-100", label: "1–100 Number Wheel", desc: "Instant number draws" },
              { href: "/cricket-team-picker", label: "Cricket & IPL Picker", desc: "Sports team wheels" },
              { href: "/premier-league-team-wheel", label: "Premier League Wheel", desc: "All 20 2026/27 EPL teams" },
              { href: "/random-football-team-generator", label: "Football Squad Maker", desc: "Split 5v5, 7v7 & 11v11" },
              { href: "/random-football-player-picker", label: "Football Player Picker", desc: "116+ stars & Starting XI" },
              { href: "/football-career-mode-challenge-wheel", label: "Career Mode Wheel", desc: "Football manager challenges" },
              { href: "/secret-santa-name-picker", label: "Secret Santa Picker", desc: "Private local gift draw" },
              { href: "/christmas-gift-exchange-wheel", label: "Christmas Gift Swap", desc: "White Elephant & gift order" },
              { href: "/christmas-party-challenge-wheel", label: "Christmas Party Wheel", desc: "64+ holiday trivia & dares" },
              { href: "/new-year-resolution-wheel", label: "New Year Resolutions", desc: "2027 goals & habit plans" },
              { href: "/color-wheel-spinner", label: "Color Picker", desc: "Random HEX colors" },
              { href: "/dice-roller", label: "Dice Roller", desc: "Virtual D4–D100 dice" },
              { href: "/flip-a-coin", label: "Flip a Coin", desc: "Multi-coin 3D flip" },
              { href: "/features", label: "All Features", desc: "Weights, dark stage & OBS" },
              { href: "/guides/how-to-use-random-picker-wheel", label: "How to Guide", desc: "Step-by-step setup" },
              { href: "/blog/wheel-of-fortune-classroom", label: "Classroom Games", desc: "Teacher review activities" },
              { href: "/blog/random-name-picker-for-teachers", label: "Teacher Name Picker", desc: "Cold-calling strategies" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group bg-white hover:border-[#245BFF]/50 p-3.5 sm:p-4 rounded-xl border border-[#E4E8F2] transition-all hover:shadow-sm"
              >
                <span className="font-semibold text-[#10132E] group-hover:text-[#245BFF] text-sm block mb-0.5 transition-colors">
                  {link.label}
                </span>
                <span className="text-xs text-[#59627B]">{link.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="bg-white py-10 lg:py-14">
        <div className="container mx-auto px-4 !max-w-4xl">
          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-3xl font-bold text-[#10132E] mb-2">Spin Wheel FAQs</h2>
            <p className="text-xs sm:text-base text-[#59627B]">
              Everything you need to know about our spin the wheel, random picker, and wheel of names features
            </p>
          </div>

          <div className="space-y-2.5">
            {FAQS.slice(0, 6).map((faq, index) => (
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

          <div className="mt-6 sm:mt-8 text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-white border border-[#E4E8F2] hover:border-[#245BFF]/50 text-[#10132E] hover:text-[#245BFF] font-semibold text-sm rounded-xl transition-all group"
            >
              <span>View All FAQs</span>
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
