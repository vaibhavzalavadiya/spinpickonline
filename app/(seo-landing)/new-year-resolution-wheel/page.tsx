import { Metadata } from "next";
import Link from "next/link";
import NewYearResolutionWheel from "@/components/NewYearResolutionWheel";
import { CallToAction } from "@/components/CallToAction";
import {
  generateMetadata as genMeta,
  generateFAQSchema,
  generateWebApplicationSchema,
  generateHowToSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import { NEW_YEAR_RESOLUTIONS, TARGET_RESOLUTION_YEAR } from "@/lib/seasonal-data";
import {
  IoSparklesOutline,
  IoCheckmarkDoneOutline,
  IoFitnessOutline,
  IoBriefcaseOutline,
  IoBookOutline,
  IoCalendarOutline,
} from "react-icons/io5";

export const metadata: Metadata = genMeta({
  title: `New Year Resolution Wheel – 60+ ${TARGET_RESOLUTION_YEAR} Goal & Habit Ideas`,
  description: `Spin 60 practical New Year resolutions for ${TARGET_RESOLUTION_YEAR} across Health, Career, Learning & Creativity. Includes 7-day/30-day plans & local progress tracking!`,
  canonical: "/new-year-resolution-wheel",
});

const FAQS = [
  {
    question: `How many ${TARGET_RESOLUTION_YEAR} resolution ideas are included on the wheel?`,
    answer: `The wheel includes ${NEW_YEAR_RESOLUTIONS.length} realistic resolutions split evenly across 6 life areas: Health, Career & Finance, Learning, Relationships, Creativity, and Lifestyle—with Easy, Medium, and Ambitious goal levels.`,
  },
  {
    question: "How do the 7-day and 30-day resolution challenges help?",
    answer:
      "Most resolutions fail because 'get fit' or 'save money' is too vague. Every goal on this wheel includes a concrete 15-minute Day-1 first step plus toggleable 7-day quick wins and 30-day momentum milestones.",
  },
  {
    question: "Can I save multiple resolutions and track my completion locally?",
    answer:
      "Yes! Click Save My Goal to build a private habit checklist saved automatically inside your browser's localStorage. Check off resolutions as you complete them or delete goals anytime—zero login required.",
  },
  {
    question: "Can friends spin or view the exact resolution I rolled?",
    answer:
      "Yes! Click Share, WhatsApp, or Save Image to send a link pre-loaded with your exact resolution and 7-day or 30-day plan, inviting friends to spin their own goal.",
  },
];

export default function NewYearResolutionWheelPage() {
  const webAppSchema = generateWebApplicationSchema({
    name: `New Year Resolution Wheel & ${TARGET_RESOLUTION_YEAR} Goal Generator`,
    url: `${SITE_CONFIG.url}/new-year-resolution-wheel`,
    description: `Spin ${NEW_YEAR_RESOLUTIONS.length} practical New Year resolution ideas across Health, Career, Learning, Relationships, Creativity, and Lifestyle with Day-1 first steps, 7-day/30-day plans, and local progress saving.`,
    featureList:
      "60 practical resolutions, 6 life categories, Easy Medium Ambitious levels, Actionable Day-1 first step, 7-day & 30-day challenge toggles, Local browser completion tracker, Shareable resolution URL & PNG card",
  });

  const faqSchema = generateFAQSchema(FAQS);

  const howToSchema = generateHowToSchema({
    name: `How to Pick & Keep a ${TARGET_RESOLUTION_YEAR} New Year Resolution`,
    description:
      "Filter by category and effort, spin a realistic goal, and save your first-step plan.",
    steps: [
      {
        position: 1,
        name: "Pick Category & Effort Level",
        text: "Filter by Health, Career, Learning, Relationships, Creativity, or Lifestyle and select Easy, Medium, or Ambitious difficulty.",
      },
      {
        position: 2,
        name: "Spin & Choose 7-Day or 30-Day Mode",
        text: "Spin the wheel, read the 15-minute Day-1 first step, and toggle between your 7-day starter sprint or 30-day habit milestone.",
      },
      {
        position: 3,
        name: "Save Locally & Challenge Friends",
        text: "Bookmark favorite goals into your browser tracker to check off progress, or share your resolution card with friends.",
      },
    ],
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Shareable Wheels", item: `${SITE_CONFIG.url}/shareable-wheels` },
    {
      name: "New Year Resolution Wheel",
      item: `${SITE_CONFIG.url}/new-year-resolution-wheel`,
    },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-indigo-50/15 to-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="pb-6 lg:pb-12 pt-2.5 sm:pt-6 lg:pt-7 bg-[#F7F8FC]">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="mb-3 sm:mb-5">
            <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
              New Year Resolution Wheel – {TARGET_RESOLUTION_YEAR} Goals &amp; Habit Generator
            </h1>
            <p className="text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
              Spin <strong>{NEW_YEAR_RESOLUTIONS.length} goal ideas</strong> with Day-1 steps and 7-day or 30-day plans.
            </p>
          </div>

          <NewYearResolutionWheel />
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: <IoCalendarOutline className="w-6 h-6 text-indigo-600" />,
                title: "7-Day & 30-Day Challenges",
                desc: "Break intimidating annual resolutions into winnable one-week and one-month action plans you can actually finish.",
              },
              {
                icon: <IoCheckmarkDoneOutline className="w-6 h-6 text-emerald-600" />,
                title: "Local Progress Checklist",
                desc: "Save your favorite rolled goals in browser storage, mark completed habits, and track your streak without accounts.",
              },
              {
                icon: <IoFitnessOutline className="w-6 h-6 text-teal-600" />,
                title: "Easy, Medium & Ambitious Levels",
                desc: "Start with 10-minute morning wins before leveling up to a 5K run, side project launch, or digital sabbath.",
              },
              {
                icon: <IoBriefcaseOutline className="w-6 h-6 text-blue-600" />,
                title: "Career, Learning & Money",
                desc: "Curated practical goals from automated payday savings and Friday Inbox Zero to learning 5 dinners from memory.",
              },
              {
                icon: <IoBookOutline className="w-6 h-6 text-purple-600" />,
                title: "Concrete Day-1 Action",
                desc: "Every spin spells out the exact 15-minute move you can complete tonight so momentum begins immediately.",
              },
              {
                icon: <IoSparklesOutline className="w-6 h-6 text-amber-600" />,
                title: "Shareable Resolution Cards",
                desc: "Post your downloaded goal image card or copy your resolution link to hold yourself accountable with friends.",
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
            New Year Resolution Wheel FAQs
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
            Seasonal &amp; Personal Choice Spinners
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              { href: "/christmas-gift-exchange-wheel", title: "Gift Exchange Wheel", desc: "White Elephant & party swaps" },
              { href: "/secret-santa-name-picker", title: "Secret Santa Picker", desc: "Private local match generator" },
              { href: "/christmas-party-challenge-wheel", title: "Christmas Party Wheel", desc: "64+ holiday trivia & dares" },
              { href: "/lucky-draw-wheel", title: "Lucky Draw Wheel", desc: "Prize & event randomizer" },
              { href: "/raffle-wheel", title: "Raffle Wheel", desc: "Ticket raffle winner picker" },
              { href: "/prize-wheel", title: "Prize Wheel", desc: "Weighted prize & giveaway wheel" },
              { href: "/name-picker", title: "Name Picker", desc: "Spin any list of names" },
              { href: "/shareable-wheels", title: "Shareable Wheels", desc: "Create custom wheels to share" },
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
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
            <span className="text-gray-500 font-medium">Holiday Guides:</span>
            <Link href="/blog/new-years-eve-party-games" className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100 transition-colors">30 New Year&apos;s Eve Party Games</Link>
            <Link href="/blog/christmas-party-games" className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100 transition-colors">25 Christmas Party Games</Link>
            <Link href="/blog/secret-santa-vs-white-elephant" className="px-3 py-1 rounded-full bg-red-50 text-red-700 font-semibold hover:bg-red-100 transition-colors">White Elephant vs Secret Santa Rules</Link>
          </div>
        </div>
      </section>

      <CallToAction />
    </div>
  );
}
