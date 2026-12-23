import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { CallToAction } from "@/components/CallToAction";
import SchemaScript from "@/components/SchemaScript";
import {
    generateMetadata as genMeta,
    generateFAQSchema,
    generateBreadcrumbSchema,
} from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";

const POST_PATH = "/blog/new-years-eve-party-games";
const HERO_IMAGE = "/images/blog/new-years-eve-party-games-hero.jpg";

export const metadata: Metadata = genMeta({
    title: "30 New Year's Eve Party Games & Dec 31 Countdown Ideas",
    description:
        "Plan December 31 with 30 fun New Year's Eve party games for adults, families, and kids—plus an hour-by-hour countdown timeline and 2027 resolution ideas.",
    canonical: POST_PATH,
    ogType: "article",
    ogImage: `${SITE_CONFIG.url}${HERO_IMAGE}`,
});

const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "30 Fun New Year's Eve Party Games & December 31 Countdown Ideas",
    description:
        "30 New Year's Eve party games for December 31—including adult icebreakers, family-friendly Noon Year's Eve ideas, 2027 resolution games, and a midnight countdown schedule.",
    image: `${SITE_CONFIG.url}${HERO_IMAGE}`,
    datePublished: "2026-12-23",
    dateModified: "2026-12-23",
    author: { "@type": "Organization", name: SITE_CONFIG.name, url: SITE_CONFIG.url },
    publisher: { "@type": "Organization", name: SITE_CONFIG.name, url: SITE_CONFIG.url },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_CONFIG.url}${POST_PATH}` },
};

const FAQS = [
    {
        question: "What are the best New Year's Eve party games to play before midnight?",
        answer:
            "Keep energy building with fast 10-minute rounds: Guess the Resolution, 2026 Year-in-Review Trivia, NYE Would You Rather, Hourly Balloon Pop challenges, and Two Truths and a 2026 Highlight.",
    },
    {
        question: "What can kids do on December 31 if they cannot stay up until midnight?",
        answer:
            "Host a Noon Year's Eve countdown at 12:00 PM or a mock countdown at 8:00 PM using a live video countdown from an earlier time zone, juice-box toasts, balloon drops, and easy living-room games.",
    },
    {
        question: "How do you turn New Year's resolutions into a fun party game?",
        answer:
            "Have guests write one anonymous realistic goal for 2027 on a folded slip, read them aloud, and let the room guess who wrote each goal—or spin a resolution wheel to inspire lighthearted bonus challenges.",
    },
    {
        question: "What should you do during the last hour of New Year's Eve?",
        answer:
            "At 11:00 PM run one short trivia round, at 11:20 PM share favorite 2026 memories or a time-capsule note, at 11:45 PM pass out toast glasses and noisemakers, and at 11:58 PM queue the final countdown.",
    },
    {
        question: "Are there good December 31 games for a small quiet night at home?",
        answer:
            "Yes. Two to four people can play Rose-Bud-Thorn year reflections, Dice Roller story challenges, 2026 highlight slideshows from phone camera rolls, and custom 2027 bucket-list spinners.",
    },
];

const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Blog", item: `${SITE_CONFIG.url}/blog` },
    { name: "30 New Year's Eve Party Games", item: `${SITE_CONFIG.url}${POST_PATH}` },
]);

const faqSchema = generateFAQSchema(FAQS);

interface GameItem {
    num: number;
    title: string;
    desc: string;
}

const ADULT_GAMES: GameItem[] = [
    {
        num: 1,
        title: "2026 Year-in-Review Trivia",
        desc: "Ask 15 rapid questions covering biggest movies, songs, viral memes, sports champions, and funny group memories from the past 12 months. Split into random teams so friend groups mix.",
    },
    {
        num: 2,
        title: "Guess the Resolution",
        desc: "Everyone writes one anonymous 2027 resolution (serious or hilarious) on an index card. A host reads each card aloud and guests earn a point every time they match the goal to the right person.",
    },
    {
        num: 3,
        title: "Two Truths and a 2026 Lie",
        desc: "Each player shares three short stories from this past year—two real, one invented. Give everyone 15 seconds to debate before revealing the fake headline.",
    },
    {
        num: 4,
        title: "Phone Camera Roll Scavenger Hunt",
        desc: "Call out prompts like funniest screenshot, best sunset, food pic you forgot taking, or photo with someone in this room. Fastest player to hold up a matching photo from 2026 scores.",
    },
    {
        num: 5,
        title: "Midnight Truth or Dare",
        desc: "Swap standard dares for year-end twists: read your 10th-most-recent text aloud (safe ones only), share your worst impulse buy of 2026, or give a dramatic toast using three random words.",
    },
    {
        num: 6,
        title: "NYE Would You Rather",
        desc: "Debate lighthearted prompts—never check email in 2027 vs. never eat takeout in 2027, or redo one day from 2026 vs. preview one day in 2027. Zero setup and instant conversation.",
    },
    {
        num: 7,
        title: "Predicted Headline Betting",
        desc: "Write five bold, silly predictions for 2027 inside an envelope. Vote on the most likely prediction now, seal it up, and open it together next December 31.",
    },
    {
        num: 8,
        title: "Reverse Song Guessing (Throwback Edition)",
        desc: "Play the first two seconds of top hits from 2026—or classic countdown songs from the 2000s and 2010s. First team to buzz in with title and artist takes the round.",
    },
    {
        num: 9,
        title: "Spin the Bottle (Compliments & Questions)",
        desc: "Modern party remix: whoever the bottle or wheel lands on either receives a genuine 2026 shoutout from the room or answers a lighthearted question card.",
    },
    {
        num: 10,
        title: "60-Second Toast Battle",
        desc: "Give two volunteers a silly topic spun randomly (such as thanking the office microwave or celebrating mismatched socks) and let the crowd vote on the best New Year speech.",
    },
];

const FAMILY_GAMES: GameItem[] = [
    {
        num: 11,
        title: "Hourly Balloon Pop Countdown",
        desc: "Write mini activities on slips of paper, tuck one inside a balloon for each hour (7 PM, 8 PM, 9 PM, 10 PM, 11 PM), and pop one when the clock strikes the hour.",
    },
    {
        num: 12,
        title: "Noon Year's Eve Celebration",
        desc: "Perfect for younger kids: decorate party hats, dance to a kids' playlist, stream a live countdown from an earlier global time zone, and pop sparkling cider at noon or 8 PM.",
    },
    {
        num: 13,
        title: "Donut on a String (No Hands)",
        desc: "Tie glazed donuts or ring cookies along a ribbon suspended across a doorway. Players race to finish theirs without using hands—hilarious for photos and mixed ages.",
    },
    {
        num: 14,
        title: "Paper Plate Countdown Hats",
        desc: "Give kids five minutes with stickers, markers, pipe cleaners, and glitter tape to craft the loudest 2027 crown before voting on categories like Sparkliest and Tallest.",
    },
    {
        num: 15,
        title: "Marshmallow Chopstick Race",
        desc: "Set a 60-second timer and challenge pairs to move mini marshmallows from bowl A to bowl B using only chopsticks. Winner earns first pick at the dessert tray.",
    },
    {
        num: 16,
        title: "Family Glow-Stick Freeze Dance",
        desc: "Dim the living-room lamps, hand out glow bracelets, and pause upbeat music at surprise moments. Last dancer holding a funny statue pose wins a small prize.",
    },
    {
        num: 17,
        title: "Cup-Blow Midnight Clock",
        desc: "Line 12 numbered paper cups along a table edge representing hours 1–12. Players blow through a straw to push cotton balls past every cup before the timer hits zero.",
    },
    {
        num: 18,
        title: "Roll-a-Number NYE Dare",
        desc: "Assign six quick prompts to numbers 1–6 (do five jumping jacks, high-five the youngest guest, share your favorite meal of 2026) and roll virtual or foam dice each turn.",
    },
    {
        num: 19,
        title: "2026 Favorite Memory Charades",
        desc: "Everyone writes one unforgettable moment from their family's year on paper. Act out the moments without speaking until the rest of the room guesses which trip or milestone it was.",
    },
    {
        num: 20,
        title: "Guess the Kisses in the Countdown Jar",
        desc: "Fill a clear jar with gold-wrapped chocolates before guests arrive. Reveal the exact count right after midnight and hand the jar to the closest guess.",
    },
];

const RESOLUTION_GAMES: GameItem[] = [
    {
        num: 21,
        title: "Spin Your Bonus 2027 Resolution",
        desc: "Already have serious fitness or savings goals? Spin a lighthearted bonus habit—like cooking one new recipe monthly or writing five handwritten thank-you cards.",
    },
    {
        num: 22,
        title: "Rose, Thorn, and Bud (Year-End Edition)",
        desc: "Each person shares one highlight of 2026 (Rose), one tough lesson they are leaving behind (Thorn), and one thing they feel excited about in 2027 (Bud).",
    },
    {
        num: 23,
        title: "DIY 2027 Time Capsule Jar",
        desc: "Collect short postcards answering where you hope to travel, one skill to learn, and your current favorite song. Seal the jar with painters' tape labeled Open Dec 31, 2027.",
    },
    {
        num: 24,
        title: "Bingo Card for 2027 Goals",
        desc: "Help friends sketch a quick 3×3 goal bingo grid blending tiny wins (finish one book) with fun stretches (host a Sunday brunch). Snap a photo to check back next winter.",
    },
    {
        num: 25,
        title: "Keep, Toss, or Upgrade",
        desc: "Call out 2026 habits and trends—midnight doomscrolling, iced lattes, waking up early, group chats—and vote quickly as a room: Keep for 2027, Toss forever, or Upgrade.",
    },
    {
        num: 26,
        title: "Three-Word Year Summary",
        desc: "Challenge every guest to summarize their entire 2026 in exactly three words, then summarize what they want from 2027 in three words. Fast, memorable, and surprisingly heartfelt.",
    },
    {
        num: 27,
        title: "Accountability Buddy Match",
        desc: "Pair everyone randomly so each person gets one encouraging friend to check in on a shared 30-day January habit—lightweight and way easier than going solo.",
    },
    {
        num: 28,
        title: "One-Minute Gratitude Lightning Round",
        desc: "At 11:40 PM, pass a coin or marker around the circle. Each speaker has 20 seconds to shout out one unexpected good thing that happened this year.",
    },
    {
        num: 29,
        title: "2027 First-Thing Decision Flip",
        desc: "Toss a coin or spin a Yes/No wheel on playful New Year's Day choices—pancakes or waffles, morning hike or movie marathon, clean house or lazy couch morning.",
    },
    {
        num: 30,
        title: "A–Z Things to Try in 2027",
        desc: "Go around the table naming fresh micro-adventures for the alphabet (Astronomy night, Bake sourdough, Canoe trip). Take a quick phone photo of the list before heading home.",
    },
];

export default function NewYearsEvePartyGamesPost() {
    return (
        <div className="min-h-screen bg-white">
            <SchemaScript schema={articleSchema} />
            <SchemaScript schema={breadcrumbSchema} />
            <SchemaScript schema={faqSchema} />

            <article className="container mx-auto px-4 py-8 lg:py-12">
                <div className="max-w-3xl mx-auto">
                    <Link
                        href="/blog"
                        className="text-sm text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 mb-6"
                    >
                        <FiArrowLeft className="text-xs" /> Back to Blog
                    </Link>

                    <div className="mb-8">
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                            Holidays
                        </span>
                        <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mt-4 mb-4">
                            30 Fun New Year&apos;s Eve Party Games &amp; December 31 Countdown Ideas
                        </h1>
                        <p className="text-gray-500 text-sm">
                            Published December 23, 2026 · 12 min read · By SpinPickOnline Team
                        </p>
                    </div>

                    <div className="mb-8 rounded-xl overflow-hidden border border-gray-200">
                        <Image
                            src={HERO_IMAGE}
                            alt="Friends toasting under balloons, confetti, and a clock nearing midnight with a spinning wheel on a laptop"
                            width={800}
                            height={450}
                            sizes="(max-width: 768px) 100vw, 800px"
                            className="w-full h-auto"
                            priority
                        />
                    </div>

                    <div className="prose prose-gray max-w-none space-y-6">
                        <p className="md:text-lg text-base text-gray-700 leading-relaxed">
                            The gap between dinner on <strong>December 31</strong> and the midnight
                            countdown is where great parties shine—or quietly fade into everyone
                            checking their phones. These <strong>30 New Year&apos;s Eve party games</strong>{" "}
                            keep adults, families, and kids laughing right up to 2027, whether you are
                            hosting a lively house party or keeping things cozy at home.
                        </p>

                        <nav
                            aria-label="Jump to New Year's Eve sections"
                            className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-4 sm:p-5"
                        >
                            <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">
                                Jump to a section
                            </p>
                            <div className="flex flex-wrap gap-2 text-xs sm:text-sm font-semibold">
                                <a href="#adult-nye" className="px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-gray-800 hover:border-indigo-400">
                                    Adults &amp; Friends (1–10)
                                </a>
                                <a href="#family-nye" className="px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-gray-800 hover:border-indigo-400">
                                    Family &amp; Kids (11–20)
                                </a>
                                <a href="#resolution-games" className="px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-gray-800 hover:border-indigo-400">
                                    2027 Resolutions (21–30)
                                </a>
                                <a href="#countdown-timeline" className="px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-gray-800 hover:border-indigo-400">
                                    Midnight Timeline
                                </a>
                            </div>
                        </nav>

                        <section id="adult-nye" className="scroll-mt-20">
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-4">
                                New Year&apos;s Eve Games for Adults &amp; Friends (1–10)
                            </h2>
                            <div className="space-y-3">
                                {ADULT_GAMES.map((game) => (
                                    <div key={game.num} className="p-4 rounded-xl border border-gray-200 bg-white">
                                        <h3 className="text-base font-bold text-gray-900 mb-1">
                                            {game.num}. {game.title}
                                        </h3>
                                        <p className="text-sm text-gray-700 leading-relaxed">{game.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <div className="my-8 p-5 sm:p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-200">
                            <h3 className="font-bold text-gray-900 mb-2">
                                Spin 60+ Realistic 2027 Resolutions &amp; Party Prompts
                            </h3>
                            <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                                Need quick inspiration before midnight? Spin our free 2027 Resolution
                                Wheel with Health, Career, Learning &amp; Lifestyle presets plus 7-day
                                and 30-day starter challenges.
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                                <Link
                                    href="/new-year-resolution-wheel"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-full text-sm font-semibold hover:bg-indigo-700 transition-colors inline-flex items-center gap-1"
                                >
                                    2027 Resolution Wheel <FiArrowRight className="text-xs" />
                                </Link>
                                <Link
                                    href="/truth-or-dare-wheel"
                                    className="px-4 py-2 bg-white text-gray-800 border border-gray-200 rounded-full text-sm font-semibold hover:border-purple-400 transition-colors inline-flex items-center gap-1"
                                >
                                    Truth or Dare Wheel <FiArrowRight className="text-xs" />
                                </Link>
                            </div>
                        </div>

                        <section id="family-nye" className="scroll-mt-20">
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-4">
                                Family-Friendly &amp; Noon Year&apos;s Eve Games (11–20)
                            </h2>
                            <div className="space-y-3">
                                {FAMILY_GAMES.map((game) => (
                                    <div key={game.num} className="p-4 rounded-xl border border-gray-200 bg-white">
                                        <h3 className="text-base font-bold text-gray-900 mb-1">
                                            {game.num}. {game.title}
                                        </h3>
                                        <p className="text-sm text-gray-700 leading-relaxed">{game.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section id="resolution-games" className="scroll-mt-20">
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-4">
                                2027 Resolution &amp; Year-in-Review Activities (21–30)
                            </h2>
                            <div className="space-y-3">
                                {RESOLUTION_GAMES.map((game) => (
                                    <div key={game.num} className="p-4 rounded-xl border border-gray-200 bg-white">
                                        <h3 className="text-base font-bold text-gray-900 mb-1">
                                            {game.num}. {game.title}
                                        </h3>
                                        <p className="text-sm text-gray-700 leading-relaxed">{game.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section id="countdown-timeline" className="scroll-mt-20">
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-3">
                                Easy Hour-by-Hour December 31 Countdown Timeline
                            </h2>
                            <p className="text-sm text-gray-700 leading-relaxed mb-3">
                                Use this loose schedule so the final hour feels exciting without
                                interrupting good conversations.
                            </p>
                            <div className="overflow-x-auto rounded-xl border border-gray-200">
                                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                    <thead className="bg-gray-50 border-b border-gray-200">
                                        <tr>
                                            <th className="p-3 font-bold text-gray-900 w-28">Time</th>
                                            <th className="p-3 font-bold text-gray-900">Activity</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        <tr>
                                            <td className="p-3 font-semibold text-indigo-700 whitespace-nowrap">8:00 PM</td>
                                            <td className="p-3 text-gray-700">Arrivals, snacks, playlist on, optional early mock countdown for young kids</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-indigo-700 whitespace-nowrap">9:00 PM</td>
                                            <td className="p-3 text-gray-700">Icebreaker round: Two Truths and a 2026 Lie or NYE Would You Rather</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-indigo-700 whitespace-nowrap">10:00 PM</td>
                                            <td className="p-3 text-gray-700">Main event: 2026 Year-in-Review Trivia in randomized teams</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-indigo-700 whitespace-nowrap">11:00 PM</td>
                                            <td className="p-3 text-gray-700">Guess the Resolution + seal the 2027 Time Capsule Jar</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-indigo-700 whitespace-nowrap">11:45 PM</td>
                                            <td className="p-3 text-gray-700">Pour sparkling drinks/mocktails, hand out noisemakers, open the gratitude round</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-indigo-700 whitespace-nowrap">11:58 PM</td>
                                            <td className="p-3 text-gray-700">Queue live midnight clock, group photo, 10-second countdown &amp; toast to 2027</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-3">
                                Quick Free Tools for Last-Minute NYE Hosts
                            </h2>
                            <div className="flex flex-wrap gap-2 text-xs sm:text-sm font-semibold">
                                <Link href="/would-you-rather-wheel" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-800 hover:bg-indigo-50 hover:text-indigo-700">
                                    Would You Rather
                                </Link>
                                <Link href="/spin-the-bottle" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-800 hover:bg-indigo-50 hover:text-indigo-700">
                                    Spin the Bottle
                                </Link>
                                <Link href="/dice-roller" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-800 hover:bg-indigo-50 hover:text-indigo-700">
                                    Dice Roller
                                </Link>
                                <Link href="/flip-a-coin" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-800 hover:bg-indigo-50 hover:text-indigo-700">
                                    Flip a Coin
                                </Link>
                                <Link href="/team-picker" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-800 hover:bg-indigo-50 hover:text-indigo-700">
                                    Team Picker
                                </Link>
                                <Link href="/yes-no-wheel" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-800 hover:bg-indigo-50 hover:text-indigo-700">
                                    Yes or No Wheel
                                </Link>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-4">
                                Frequently Asked Questions
                            </h2>
                            <div className="space-y-3">
                                {FAQS.map((faq) => (
                                    <details
                                        key={faq.question}
                                        className="group p-4 rounded-xl border border-gray-200 bg-gray-50"
                                    >
                                        <summary className="font-semibold text-sm text-gray-900 cursor-pointer list-none flex items-center justify-between gap-2">
                                            <span>{faq.question}</span>
                                            <span className="text-gray-400 group-open:rotate-45 transition-transform text-lg leading-none">
                                                +
                                            </span>
                                        </summary>
                                        <p className="text-sm text-gray-700 leading-relaxed mt-2.5">
                                            {faq.answer}
                                        </p>
                                    </details>
                                ))}
                            </div>
                        </section>

                        <section>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-3">
                                More Seasonal Guides
                            </h2>
                            <div className="grid sm:grid-cols-2 gap-3 my-4">
                                <Link
                                    href="/blog/christmas-party-games"
                                    className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow group"
                                >
                                    <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">
                                        25 Best Christmas Party Games
                                    </h3>
                                    <p className="text-xs text-gray-600">
                                        Family, kids, adult, and office holiday activities
                                    </p>
                                </Link>
                                <Link
                                    href="/blog/secret-santa-vs-white-elephant"
                                    className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow group"
                                >
                                    <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">
                                        White Elephant vs Secret Santa Rules
                                    </h3>
                                    <p className="text-xs text-gray-600">
                                        Complete steal limits, exclusions &amp; gift ideas under $25
                                    </p>
                                </Link>
                            </div>
                        </section>
                    </div>
                </div>
            </article>

            <CallToAction />
        </div>
    );
}
