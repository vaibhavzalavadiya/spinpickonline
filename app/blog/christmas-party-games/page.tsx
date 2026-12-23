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

const POST_PATH = "/blog/christmas-party-games";
const HERO_IMAGE = "/images/blog/christmas-party-games-hero.jpg";

export const metadata: Metadata = genMeta({
    title: "25 Best Christmas Party Games for Families, Adults & Office",
    description:
        "25 fun Christmas party games for families, kids, adults, and office teams. Includes quick no-prep holiday games, trivia, charades, and gift swap ideas.",
    canonical: POST_PATH,
    ogType: "article",
    ogImage: `${SITE_CONFIG.url}${HERO_IMAGE}`,
});

const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "25 Best Christmas Party Games for Families, Adults & Office",
    description:
        "25 fun Christmas party games for families, kids, adults, and office teams, organized by group type with no-prep ideas and spinner setups.",
    image: `${SITE_CONFIG.url}${HERO_IMAGE}`,
    datePublished: "2026-12-23",
    dateModified: "2026-12-23",
    author: { "@type": "Organization", name: SITE_CONFIG.name, url: SITE_CONFIG.url },
    publisher: { "@type": "Organization", name: SITE_CONFIG.name, url: SITE_CONFIG.url },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_CONFIG.url}${POST_PATH}` },
};

const FAQS = [
    {
        question: "What are the best no-prep Christmas party games for a mixed-age group?",
        answer:
            "Holiday charades, Christmas trivia, Two Truths and a Holiday Lie, and Pass-the-Story require zero shopping or printing. Put players or prompts on a spin wheel on a phone or TV so kids, parents, and grandparents can join immediately.",
    },
    {
        question: "How many Christmas party games should you plan for a 2-hour gathering?",
        answer:
            "Plan three to four short games totaling 35–50 minutes of structured play. Leave open time for food, gift exchanges, and conversation so the party feels relaxed rather than rushed.",
    },
    {
        question: "What Christmas party games work well for office and remote teams?",
        answer:
            "Holiday trivia teams, Ugly Sweater voting, Desk/Background Show-and-Tell, and randomized Secret Santa or White Elephant turn orders work smoothly both in person and over video calls using screen share.",
    },
    {
        question: "How do you pick turns fairly without repeating the same players?",
        answer:
            "Add every guest name to a spin wheel and remove each winner after their turn (or sit them out for the round). Everyone watches the spin happen live, eliminating awkward volunteering.",
    },
    {
        question: "What is the easiest game to combine with a holiday gift exchange?",
        answer:
            "Pair a quick White Elephant steal-rule spinner with numbered wrapped gifts. Each time a guest steps up, they spin to see whether they unwrap a new gift, swap with a neighbor, or freeze an item for the rest of the round.",
    },
];

const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Blog", item: `${SITE_CONFIG.url}/blog` },
    { name: "25 Best Christmas Party Games", item: `${SITE_CONFIG.url}${POST_PATH}` },
]);

const faqSchema = generateFAQSchema(FAQS);

interface GameItem {
    num: number;
    title: string;
    meta: string;
    desc: string;
}

const FAMILY_GAMES: GameItem[] = [
    {
        num: 1,
        title: "Christmas Charades Relay",
        meta: "4+ players · 0 prep · All ages",
        desc: "Split into two teams and act out holiday movies, carols, or winter chores without speaking. Use a 60-second timer and pick prompts randomly so every round stays brisk.",
    },
    {
        num: 2,
        title: "Pin the Nose on Rudolph (Blindfold Remix)",
        meta: "3+ players · Tape + paper",
        desc: "Tape a quick snowman or reindeer sketch on the wall. Give each player a sticky red dot, spin them once safely, and award bonus points to the closest blindfolded placement.",
    },
    {
        num: 3,
        title: "Holiday Song Freeze Dance",
        meta: "Kids & families · Music only",
        desc: "Play upbeat Christmas classics and pause randomly. Anyone caught moving after the pause takes a funny pose challenge before rejoining the next round.",
    },
    {
        num: 4,
        title: "Snowman Stacking Cup Tower",
        meta: "Minute-to-Win-It · Paper cups",
        desc: "Players race to stack white cups into a pyramid and knock it down using only a rubber band launcher or puffed breath before 60 seconds run out.",
    },
    {
        num: 5,
        title: "Candy Cane Hook Relay",
        meta: "4+ players · Candy canes",
        desc: "Transfer wrapped candy canes from one bowl to another using only another candy cane held in your hand (or mouth for older teens and adults willing to get silly).",
    },
    {
        num: 6,
        title: "Mystery Stocking Touch Test",
        meta: "3+ players · 1 stocking + household items",
        desc: "Hide safe everyday items like a pinecone, cookie cutter, bell, walnut, or ribbon spool inside a thick stocking. Guests reach in for 10 seconds without peeking and guess what they felt.",
    },
    {
        num: 7,
        title: "Christmas Movie Emoji Quiz",
        meta: "Any group size · Zero supplies",
        desc: "Read or text 3–4 emojis representing a holiday classic (for example, boy + house + paint can for Home Alone). First team to shout the movie title wins a point.",
    },
];

const ADULT_GAMES: GameItem[] = [
    {
        num: 8,
        title: "Christmas Trivia Showdown",
        meta: "4–20 players · 15–20 min",
        desc: "Mix pop-culture holiday movies, global traditions, music lyrics, and winter food trivia. Spin for categories or let a random name picker call out the next contestant.",
    },
    {
        num: 9,
        title: "White Elephant Twist Wheel",
        meta: "5+ players · Wrapped gifts",
        desc: "Play classic White Elephant, but add a bonus action wheel before each turn: open a new gift, trade left, steal any unlocked gift, or shield your present from steals for one round.",
    },
    {
        num: 10,
        title: "Holiday Would You Rather",
        meta: "Any size · No prep",
        desc: "Read festive dilemmas—such as wearing an itchy Santa beard all month versus listening to one song on repeat—and let guests pick sides. Great between dinner and dessert.",
    },
    {
        num: 11,
        title: "Two Truths and a Holiday Lie",
        meta: "4–12 players · No prep",
        desc: "Each guest shares three Christmas memories from past years (two true, one invented). Everyone votes on the lie before the storyteller reveals the truth.",
    },
    {
        num: 12,
        title: "Ugly Sweater Runway Superlatives",
        meta: "Any size · Group voting",
        desc: "Create lighthearted awards—Most Festive, Most Likely to Blind Santa, Best DIY Effort, and Coziest Knit—then spin to call each model onto the living-room runway.",
    },
    {
        num: 13,
        title: "Name That Holiday Tune in 3 Seconds",
        meta: "4+ players · Streaming playlist",
        desc: "Play just the opening 3 seconds of a winter song (include remixes and movie soundtracks for harder rounds). First player to name the song and artist scores two points.",
    },
    {
        num: 14,
        title: "Christmas Truth or Dare (Party-Safe Edition)",
        meta: "4–12 players · Phone wheel",
        desc: "Keep dares friendly and laugh-out-loud—like delivering a dramatic weather forecast for the North Pole or singing the chorus of Jingle Bells in slow motion.",
    },
];

const OFFICE_GAMES: GameItem[] = [
    {
        num: 15,
        title: "Secret Santa Live Reveal or Turn Picker",
        meta: "5–40 coworkers · Private matches",
        desc: "Generate private Secret Santa matches ahead of time with couple or manager exclusions, then run a guess-who twist at the party after everyone opens their gift.",
    },
    {
        num: 16,
        title: "Cross-Team Holiday Trivia Bracket",
        meta: "8–50 coworkers · Random teams",
        desc: "Use a random team generator to mix departments so interns and directors team up. Three rapid 5-question rounds keep hybrid calls energetic without dragging on.",
    },
    {
        num: 17,
        title: "Co-Worker Baby or Holiday Photo Match",
        meta: "6+ coworkers · Slideshow",
        desc: "Collect one anonymous childhood holiday photo per volunteer beforehand. Put images on screen and award points to whoever matches the most photos to coworkers.",
    },
    {
        num: 18,
        title: "Year-End Spotlights & Lighthearted Awards",
        meta: "Any team · 10 min",
        desc: "Celebrate real team wins alongside playful titles like Fastest Slack Reaction or Best Mug Collection. Spin names randomly for rapid shoutouts so nobody gets missed.",
    },
    {
        num: 19,
        title: "5-Minute Gingerbread Architecture Sprint",
        meta: "Teams of 2–4 · Kit per table",
        desc: "Hand each group crackers, icing, and gumdrops with a surprise constraint spun on a wheel—such as tallest tower, tiny cabin, or zero roof collapses.",
    },
    {
        num: 20,
        title: "Virtual Background Holiday Scavenger",
        meta: "Remote teams · Video call",
        desc: "Call out winter prompts (something red, your favorite mug, a cozy blanket). The first three people back on camera with the item earn a raffle ticket.",
    },
];

const QUICK_GAMES: GameItem[] = [
    {
        num: 21,
        title: "Unwrap the Saran Wrap Ball",
        meta: "4–12 players · Plastic wrap + small treats",
        desc: "Wrap mini chocolates, stickers, or gift cards inside a giant ball of plastic wrap. One player unwraps while the person beside them rolls dice until they hit doubles.",
    },
    {
        num: 22,
        title: "Pass-the-Gift Story (Left / Right)",
        meta: "6+ players · 1 wrapped prize each",
        desc: "Read a short winter story loaded with the words left and right. Guests pass gifts in the spoken direction every time they hear the word and keep whatever lands in their hands.",
    },
    {
        num: 23,
        title: "A–Z Christmas Alphabet Race",
        meta: "Any size · Zero supplies",
        desc: "Go around the circle naming holiday words from A to Z without pausing longer than five seconds. If someone freezes, skip them or spin a lighthearted tiebreaker challenge.",
    },
    {
        num: 24,
        title: "Guess the Ornament Count",
        meta: "Any size · Tree or jar",
        desc: "Fill a clear jar with mini baubles or peppermints. Everyone writes a guess on a sticky note before dessert, and the closest estimate wins the jar.",
    },
    {
        num: 25,
        title: "One-Word Holiday Story",
        meta: "3+ players · Zero supplies",
        desc: "Build a ridiculous Christmas tale one word at a time around the circle (or pick the next speaker randomly). Record the funniest 60 seconds as a party keepsake.",
    },
];

export default function ChristmasPartyGamesPost() {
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
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gradient-to-r from-red-600 to-emerald-600 text-white">
                            Holidays
                        </span>
                        <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 mt-4 mb-4">
                            25 Best Christmas Party Games for Families, Adults &amp; Office
                        </h1>
                        <p className="text-gray-500 text-sm">
                            Published December 23, 2026 · 11 min read · By SpinPickOnline Team
                        </p>
                    </div>

                    <div className="mb-8 rounded-xl overflow-hidden border border-gray-200">
                        <Image
                            src={HERO_IMAGE}
                            alt="Friends and family enjoying Christmas party games with wrapped presents and a spinning wheel on a tablet"
                            width={800}
                            height={450}
                            sizes="(max-width: 768px) 100vw, 800px"
                            className="w-full h-auto"
                            priority
                        />
                    </div>

                    <div className="prose prose-gray max-w-none space-y-6">
                        <p className="md:text-lg text-base text-gray-700 leading-relaxed">
                            The best <strong>Christmas party games</strong> get everyone laughing within
                            minutes—without forcing shy guests onto a stage or sending the host scrambling
                            for printouts at the last second. Whether you are hosting kids and
                            grandparents, friends in ugly sweaters, or a hybrid office party, these 25
                            holiday activities are grouped so you can pick three winners in under two
                            minutes.
                        </p>

                        <nav
                            aria-label="Jump to game categories"
                            className="bg-red-50/70 border border-red-200 rounded-xl p-4 sm:p-5"
                        >
                            <p className="text-xs font-bold uppercase tracking-wider text-red-700 mb-2">
                                Jump to a category
                            </p>
                            <div className="flex flex-wrap gap-2 text-xs sm:text-sm font-semibold">
                                <a href="#family-games" className="px-3 py-1.5 rounded-full bg-white border border-red-200 text-gray-800 hover:border-red-400">
                                    Family &amp; Kids (1–7)
                                </a>
                                <a href="#adult-games" className="px-3 py-1.5 rounded-full bg-white border border-red-200 text-gray-800 hover:border-red-400">
                                    Adults &amp; Friends (8–14)
                                </a>
                                <a href="#office-games" className="px-3 py-1.5 rounded-full bg-white border border-red-200 text-gray-800 hover:border-red-400">
                                    Office &amp; Remote (15–20)
                                </a>
                                <a href="#quick-games" className="px-3 py-1.5 rounded-full bg-white border border-red-200 text-gray-800 hover:border-red-400">
                                    Quick &amp; No-Prep (21–25)
                                </a>
                            </div>
                        </nav>

                        <section id="family-games" className="scroll-mt-20">
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-4">
                                Family &amp; Kids Christmas Party Games (1–7)
                            </h2>
                            <div className="space-y-3">
                                {FAMILY_GAMES.map((game) => (
                                    <div key={game.num} className="p-4 rounded-xl border border-gray-200 bg-white">
                                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                                            <h3 className="text-base font-bold text-gray-900">
                                                {game.num}. {game.title}
                                            </h3>
                                            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                                {game.meta}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700 leading-relaxed">{game.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section id="adult-games" className="scroll-mt-20">
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-4">
                                Adult &amp; Friends Holiday Games (8–14)
                            </h2>
                            <div className="space-y-3">
                                {ADULT_GAMES.map((game) => (
                                    <div key={game.num} className="p-4 rounded-xl border border-gray-200 bg-white">
                                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                                            <h3 className="text-base font-bold text-gray-900">
                                                {game.num}. {game.title}
                                            </h3>
                                            <span className="text-xs font-medium text-red-700 bg-red-50 px-2 py-0.5 rounded-full">
                                                {game.meta}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700 leading-relaxed">{game.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <div className="my-8 p-5 sm:p-6 bg-gradient-to-br from-emerald-50 to-red-50 rounded-xl border border-emerald-200">
                            <h3 className="font-bold text-gray-900 mb-2">
                                Ready-Made Christmas Challenge Spinner (Zero Prep)
                            </h3>
                            <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                                Skip writing slips of paper. Spin pre-loaded holiday trivia (with
                                answer reveal), charades, funny dares, and icebreakers filtered for
                                Family, Friends, Office, or Kids.
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                                <Link
                                    href="/christmas-party-challenge-wheel"
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-full text-sm font-semibold hover:bg-emerald-700 transition-colors inline-flex items-center gap-1"
                                >
                                    Open Christmas Party Wheel <FiArrowRight className="text-xs" />
                                </Link>
                                <Link
                                    href="/christmas-gift-exchange-wheel"
                                    className="px-4 py-2 bg-white text-gray-800 border border-gray-200 rounded-full text-sm font-semibold hover:border-red-300 transition-colors inline-flex items-center gap-1"
                                >
                                    Gift Exchange Spinner <FiArrowRight className="text-xs" />
                                </Link>
                            </div>
                        </div>

                        <section id="office-games" className="scroll-mt-20">
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-4">
                                Office &amp; Hybrid Christmas Party Games (15–20)
                            </h2>
                            <div className="space-y-3">
                                {OFFICE_GAMES.map((game) => (
                                    <div key={game.num} className="p-4 rounded-xl border border-gray-200 bg-white">
                                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                                            <h3 className="text-base font-bold text-gray-900">
                                                {game.num}. {game.title}
                                            </h3>
                                            <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                                                {game.meta}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700 leading-relaxed">{game.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section id="quick-games" className="scroll-mt-20">
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-4">
                                Quick 5-Minute &amp; Zero-Prep Games (21–25)
                            </h2>
                            <div className="space-y-3">
                                {QUICK_GAMES.map((game) => (
                                    <div key={game.num} className="p-4 rounded-xl border border-gray-200 bg-white">
                                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                                            <h3 className="text-base font-bold text-gray-900">
                                                {game.num}. {game.title}
                                            </h3>
                                            <span className="text-xs font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full">
                                                {game.meta}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700 leading-relaxed">{game.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-3">
                                How to Pace a Stress-Free Holiday Game Night
                            </h2>
                            <ul className="space-y-2 text-sm text-gray-700 list-disc pl-5">
                                <li>
                                    <strong>Let guests settle in first:</strong> Wait 20–30 minutes after
                                    arrivals so people grab a drink and catch up before round one starts.
                                </li>
                                <li>
                                    <strong>Mix one active game with one seated game:</strong> Follow a
                                    noisy relay with trivia or Emoji Quiz so everyone catches their breath.
                                </li>
                                <li>
                                    <strong>Always allow a graceful &quot;pass&quot;:</strong> Make dares
                                    and singing optional so introverts stay comfortable and laugh along.
                                </li>
                                <li>
                                    <strong>Use visible randomization:</strong> Display turn order on a
                                    shared phone, laptop, or TV using our{" "}
                                    <Link href="/team-picker" className="text-blue-600 font-semibold hover:underline">
                                        Team Picker
                                    </Link>{" "}
                                    or{" "}
                                    <Link href="/name-picker" className="text-blue-600 font-semibold hover:underline">
                                        Name Picker
                                    </Link>{" "}
                                    so every turn feels fair.
                                </li>
                            </ul>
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
                                Related Holiday Guides &amp; Tools
                            </h2>
                            <div className="grid sm:grid-cols-2 gap-3 my-4">
                                <Link
                                    href="/blog/secret-santa-vs-white-elephant"
                                    className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow group"
                                >
                                    <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">
                                        White Elephant vs Secret Santa Rules
                                    </h3>
                                    <p className="text-xs text-gray-600">
                                        Side-by-side comparison, steal limits, and budget gift ideas
                                    </p>
                                </Link>
                                <Link
                                    href="/blog/new-years-eve-party-games"
                                    className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow group"
                                >
                                    <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">
                                        30 New Year&apos;s Eve Party Games (Dec 31)
                                    </h3>
                                    <p className="text-xs text-gray-600">
                                        Countdown timeline, family games, and 2027 resolution ideas
                                    </p>
                                </Link>
                                <Link
                                    href="/secret-santa-name-picker"
                                    className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow group"
                                >
                                    <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">
                                        Private Secret Santa Name Picker
                                    </h3>
                                    <p className="text-xs text-gray-600">
                                        Couple exclusions &amp; pass-the-device reveals with zero signup
                                    </p>
                                </Link>
                                <Link
                                    href="/blog/office-party-game-ideas"
                                    className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow group"
                                >
                                    <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">
                                        15 Office Party Game Ideas
                                    </h3>
                                    <p className="text-xs text-gray-600">
                                        Year-round workplace games and raffle ideas using a spinner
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
