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

const POST_PATH = "/blog/secret-santa-vs-white-elephant";
const HERO_IMAGE = "/images/blog/secret-santa-white-elephant-hero.jpg";

export const metadata: Metadata = genMeta({
    title: "White Elephant vs Secret Santa: Rules, Gifts & How to Play",
    description:
        "Compare White Elephant vs Secret Santa rules, turn order, steal limits, and budget gift ideas under $25. Set up fair, private holiday swaps in minutes.",
    canonical: POST_PATH,
    ogType: "article",
    ogImage: `${SITE_CONFIG.url}${HERO_IMAGE}`,
});

const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "White Elephant vs Secret Santa: Rules, Gift Ideas & How to Play",
    description:
        "A practical comparison of White Elephant vs Secret Santa covering official rules, steal limits, exclusions, and budget gift ideas under $25.",
    image: `${SITE_CONFIG.url}${HERO_IMAGE}`,
    datePublished: "2026-12-23",
    dateModified: "2026-12-23",
    author: { "@type": "Organization", name: SITE_CONFIG.name, url: SITE_CONFIG.url },
    publisher: { "@type": "Organization", name: SITE_CONFIG.name, url: SITE_CONFIG.url },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_CONFIG.url}${POST_PATH}` },
};

const FAQS = [
    {
        question: "What is the main difference between White Elephant and Secret Santa?",
        answer:
            "In Secret Santa, you are privately matched to one specific person and buy a thoughtful gift tailored to them. In White Elephant, gifts are anonymous and unwrapped in turn order—guests can open a wrapped box or steal an already-opened gift from someone else.",
    },
    {
        question: "How many times can a gift be stolen in White Elephant?",
        answer:
            "Most groups use the 3-steal rule: once a gift has been stolen twice (its third owner), it is frozen for the rest of the game. Also, a player cannot immediately steal back the gift that was just taken from them on the same turn.",
    },
    {
        question: "Should Player #1 get a final swap in White Elephant?",
        answer:
            "Yes—that is the most popular fair house rule. Because Player #1 has no open gifts to steal on the first turn, they get one last opportunity at the end to swap their gift for any unlocked item.",
    },
    {
        question: "How do you prevent couples or family members from drawing each other in Secret Santa?",
        answer:
            "Use a Secret Santa generator with exclusion rules so spouses, siblings, or direct managers cannot match. You can also reveal assignments privately one by one using a pass-the-device screen so nobody sees anyone else's match.",
    },
    {
        question: "What is a fair budget for Secret Santa or White Elephant?",
        answer:
            "For casual friend or office swaps, $15 to $25 works best so everyone feels comfortable participating. For smaller family gatherings, $30 to $50 gives guests room for practical upgrades.",
    },
];

const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", item: SITE_CONFIG.url },
    { name: "Blog", item: `${SITE_CONFIG.url}/blog` },
    { name: "White Elephant vs Secret Santa", item: `${SITE_CONFIG.url}${POST_PATH}` },
]);

const faqSchema = generateFAQSchema(FAQS);

export default function SecretSantaVsWhiteElephantPost() {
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
                            White Elephant vs Secret Santa: Rules, Gift Ideas &amp; How to Play
                        </h1>
                        <p className="text-gray-500 text-sm">
                            Published December 23, 2026 · 10 min read · By SpinPickOnline Team
                        </p>
                    </div>

                    <div className="mb-8 rounded-xl overflow-hidden border border-gray-200">
                        <Image
                            src={HERO_IMAGE}
                            alt="Wrapped holiday gifts being exchanged across a table with a spinning wheel on a laptop"
                            width={800}
                            height={450}
                            sizes="(max-width: 768px) 100vw, 800px"
                            className="w-full h-auto"
                            priority
                        />
                    </div>

                    <div className="prose prose-gray max-w-none space-y-6">
                        <p className="md:text-lg text-base text-gray-700 leading-relaxed">
                            Debating <strong>White Elephant vs Secret Santa</strong> for this year&apos;s
                            holiday gathering? Both keep gift budgets under control and give every guest
                            something to unwrap, yet they create completely different party energy. Use
                            this guide to pick the right format, follow clean house rules that prevent
                            arguments, and choose gifts people genuinely want.
                        </p>

                        <section>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-3">
                                Quick Comparison: Secret Santa vs White Elephant
                            </h2>
                            <div className="overflow-x-auto rounded-xl border border-gray-200">
                                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                    <thead className="bg-gray-50 border-b border-gray-200">
                                        <tr>
                                            <th className="p-3 font-bold text-gray-900">Feature</th>
                                            <th className="p-3 font-bold text-emerald-800">Secret Santa</th>
                                            <th className="p-3 font-bold text-red-800">White Elephant</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        <tr>
                                            <td className="p-3 font-semibold text-gray-900">Best Vibe</td>
                                            <td className="p-3 text-gray-700">Thoughtful, warm, personal</td>
                                            <td className="p-3 text-gray-700">Playful, loud, competitive</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-gray-900">Know Your Recipient?</td>
                                            <td className="p-3 text-gray-700">Yes (1 matched person)</td>
                                            <td className="p-3 text-gray-700">No (anonymous gift pool)</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-gray-900">Stealing Allowed?</td>
                                            <td className="p-3 text-gray-700">No</td>
                                            <td className="p-3 text-gray-700">Yes (up to 3-steal limit)</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-gray-900">Prep Needed</td>
                                            <td className="p-3 text-gray-700">Draw names 1–2 weeks early</td>
                                            <td className="p-3 text-gray-700">Spin turn order at the party</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-gray-900">Typical Budget</td>
                                            <td className="p-3 text-gray-700">$20–$50</td>
                                            <td className="p-3 text-gray-700">$15–$25</td>
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-semibold text-gray-900">Ideal Group</td>
                                            <td className="p-3 text-gray-700">Small families, close teams</td>
                                            <td className="p-3 text-gray-700">Friends, mixed offices, large parties</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-3">
                                Complete White Elephant Rules (How to Play)
                            </h2>
                            <p className="text-sm text-gray-700 leading-relaxed mb-3">
                                Also known as Yankee Swap or Dirty Santa (when gag gifts take center
                                stage), White Elephant works best with 6 to 20 guests and a clear steal
                                cap written down before wrapping paper flies.
                            </p>
                            <ol className="space-y-2 text-sm text-gray-700 list-decimal pl-5">
                                <li>
                                    <strong>Agree on one strict budget</strong> (for example, $25) and
                                    state whether gifts should be funny, useful, or a mix of both.
                                </li>
                                <li>
                                    <strong>Stack wrapped gifts unlabeled</strong> in one pile. Nobody
                                    writes their name on the tag.
                                </li>
                                <li>
                                    <strong>Randomize turn order:</strong> Instead of tearing scraps of
                                    paper, use a live spin wheel so everyone watches Player #1, #2, #3 get
                                    picked fairly.
                                </li>
                                <li>
                                    <strong>Player #1 unwraps a mystery gift</strong> from the pile and
                                    holds it up so everyone sees what is in play.
                                </li>
                                <li>
                                    <strong>Each next player chooses one action:</strong> unwrap a brand-new
                                    gift from the pile <em>or</em> steal any unlocked opened gift.
                                </li>
                                <li>
                                    <strong>No immediate steal-backs:</strong> A person who just lost
                                    their gift must steal a <em>different</em> gift or unwrap a new one—not
                                    take back the same item right away.
                                </li>
                                <li>
                                    <strong>Freeze after 3 steals:</strong> Once a gift has changed hands
                                    three times (its third owner), it is locked for the rest of the round.
                                </li>
                                <li>
                                    <strong>Player #1 bonus turn:</strong> After the final mystery box is
                                    opened, Player #1 gets one final chance to trade with any unlocked gift.
                                </li>
                            </ol>
                        </section>

                        <div className="my-8 p-5 sm:p-6 bg-gradient-to-br from-red-50 to-amber-50 rounded-xl border border-red-200">
                            <h3 className="font-bold text-gray-900 mb-2">
                                Run Both Exchanges Fairly (100% Free &amp; Private)
                            </h3>
                            <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                                No accounts, no email spam, and no couples accidentally drawing each
                                other. Use our dedicated holiday tools right in your browser.
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                                <Link
                                    href="/secret-santa-name-picker"
                                    className="px-4 py-2 bg-red-600 text-white rounded-full text-sm font-semibold hover:bg-red-700 transition-colors inline-flex items-center gap-1"
                                >
                                    Secret Santa Picker <FiArrowRight className="text-xs" />
                                </Link>
                                <Link
                                    href="/christmas-gift-exchange-wheel"
                                    className="px-4 py-2 bg-white text-gray-800 border border-gray-200 rounded-full text-sm font-semibold hover:border-emerald-400 transition-colors inline-flex items-center gap-1"
                                >
                                    Gift Exchange Wheel <FiArrowRight className="text-xs" />
                                </Link>
                            </div>
                        </div>

                        <section>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-3">
                                Complete Secret Santa Rules (Plus Exclusions)
                            </h2>
                            <ol className="space-y-2 text-sm text-gray-700 list-decimal pl-5">
                                <li>
                                    <strong>Set the spend limit and exchange date</strong> at least 10 days
                                    before the party so nobody rushes for leftover shelves.
                                </li>
                                <li>
                                    <strong>Add a 3-item wishlist</strong> (favorite snack, mug style,
                                    scent preference, or hobbies) so acquaintances buy gifts that get used.
                                </li>
                                <li>
                                    <strong>Lock in exclusions first:</strong> Block partners, household
                                    members, or last year&apos;s duplicate pairings before drawing names.
                                </li>
                                <li>
                                    <strong>Keep matches completely secret:</strong> With our{" "}
                                    <Link href="/secret-santa-name-picker" className="text-blue-600 font-semibold hover:underline">
                                        pass-the-device Secret Santa picker
                                    </Link>
                                    , each person taps only their own card, views their match privately,
                                    and closes it before handing the screen over—all locally inside your
                                    browser.
                                </li>
                                <li>
                                    <strong>Wrap with the recipient&apos;s name only:</strong> Optional
                                    twist—let each guest try to guess who their Secret Santa was before
                                    the big reveal.
                                </li>
                            </ol>
                        </section>

                        <section>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-3">
                                Best Gift Ideas That People Actually Want
                            </h2>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                                    <h3 className="text-sm font-bold text-gray-900 mb-2">
                                        White Elephant Gifts Under $25
                                    </h3>
                                    <ul className="space-y-1.5 text-sm text-gray-700 list-disc pl-4">
                                        <li>Soft oversized throw blanket in a neutral color</li>
                                        <li>Mini tabletop waffle maker or electric milk frother</li>
                                        <li>Hot honey, gourmet popcorn, or specialty coffee sampler</li>
                                        <li>Funny novelty mug paired with a $10 coffee gift card</li>
                                        <li>Quick card game like Sushi Go or Taco Cat Goat Cheese Pizza</li>
                                    </ul>
                                </div>
                                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                                    <h3 className="text-sm font-bold text-gray-900 mb-2">
                                        Safe Secret Santa Gifts for Coworkers
                                    </h3>
                                    <ul className="space-y-1.5 text-sm text-gray-700 list-disc pl-4">
                                        <li>Insulated desk tumbler or ceramic mug warmer</li>
                                        <li>Quality notebook with smooth gel pens</li>
                                        <li>Rechargeable desk reading lamp or phone stand</li>
                                        <li>Artisanal loose-leaf tea tin or dark chocolate box</li>
                                        <li>Compact hand-cream and lip-balm winter care set</li>
                                    </ul>
                                </div>
                            </div>
                            <div className="mt-4 p-4 rounded-xl border border-amber-200 bg-amber-50">
                                <h3 className="text-sm font-bold text-amber-900 mb-1">
                                    Under-$15 Tip for Large Groups
                                </h3>
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    When budgets are tight, consumables always outperform cheap plastic
                                    gag gifts that end up in a drawer. Think fancy ramen packs, movie
                                    theater candy bundles, cozy fuzzy socks, or scratch-off lottery tickets.
                                </p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-8 mb-3">
                                Which One Should You Pick?
                            </h2>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                Pick <strong>Secret Santa</strong> if your group knows each other well,
                                values thoughtful gifts, or wants to avoid competitive stealing. Pick{" "}
                                <strong>White Elephant</strong> if you have a large mixed crowd, coworkers
                                from different teams, or last-minute guests joining the day of the party.
                                Still torn? Put both names on the{" "}
                                <Link href="/yes-no-wheel" className="text-blue-600 font-semibold hover:underline">
                                    decision spinner
                                </Link>{" "}
                                and let the wheel settle it in three seconds.
                            </p>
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
                                More Holiday Guides &amp; Spinners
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
                                        Family, adult, office, and no-prep holiday games
                                    </p>
                                </Link>
                                <Link
                                    href="/blog/new-years-eve-party-games"
                                    className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow group"
                                >
                                    <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">
                                        30 New Year&apos;s Eve Party Games
                                    </h3>
                                    <p className="text-xs text-gray-600">
                                        December 31 countdown timeline &amp; 2027 resolution games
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
