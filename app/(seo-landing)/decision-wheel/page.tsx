import { Metadata } from "next";
import HomeWheel from "@/components/HomeWheel";
import { CallToAction } from "@/components/CallToAction";
import Link from "next/link";
import { FiCheck, FiArrowRight, FiHelpCircle } from "react-icons/fi";
import { IoCompassOutline, IoFlashOutline, IoHeartOutline, IoRestaurantOutline } from "react-icons/io5";
import { generateFAQSchema, generateWebApplicationSchema, generateMetadata, generateBreadcrumbSchema, generateHowToSchema } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata: Metadata = generateMetadata({
    title: "Decision Wheel – Free Random Decision Maker Spinner | Decide Now",
    description: "Stop overthinking. Spin the decision wheel and get an instant answer. Free decision maker for lunch, choices, and life decisions. No signup, works instantly.",
    canonical: "/decision-wheel",
});

// Default decision entries (food choices)
const DECISION_ENTRIES = [
    { id: "1", label: "Pizza", color: "#ef4444" },
    { id: "2", label: "Sushi", color: "#f59e0b" },
    { id: "3", label: "Burgers", color: "#22c55e" },
    { id: "4", label: "Thai Food", color: "#8b5cf6" },
];

export default function DecisionWheelPage() {
    // Generate schemas for SEO
    const webAppSchema = generateWebApplicationSchema();
    const faqSchema = generateFAQSchema([
        {
            question: "What is a decision wheel and how does it work?",
            answer: "A decision wheel is a random picker tool that helps you make choices when you're stuck between options. Simply add your options to the wheel, spin it, and let randomness decide for you. Our decision maker uses cryptographic RNG for truly fair, unbiased results."
        },
        {
            question: "Is the decision wheel truly random?",
            answer: "Yes! Unlike basic randomizers, our spin the wheel uses Web Crypto API for cryptographically secure random number generation. Every option has exactly equal probability of being selected – no hidden bias or patterns."
        },
        {
            question: "Can I use the decision wheel for what to eat?",
            answer: "Absolutely! Our decision wheel is perfect for food choices. Add restaurants like pizza, sushi, Thai, or burgers, and spin to end the \"what should we eat?\" debate. It's the ultimate lunch decision randomizer!"
        },
        {
            question: "How is this different from flipping a coin?",
            answer: "Our decision wheel handles any number of options (not just two), provides visual excitement, and offers a more engaging experience than a coin flip. Plus, you can save your wheels and share them with friends for group decisions!"
        }
    ]);

    const breadcrumbSchema = generateBreadcrumbSchema([
        { name: "Home", item: SITE_CONFIG.url },
        { name: "Decision Wheel", item: `${SITE_CONFIG.url}/decision-wheel` },
    ]);
    const howToSchema = generateHowToSchema({
        name: "How to Use the Decision Wheel",
        description: "Make instant decisions using our free decision wheel spinner.",
        steps: [
            { name: "Add Your Options", text: "Enter the choices you're deciding between into the wheel.", position: 1 },
            { name: "Spin the Decision Wheel", text: "Click Spin and let the wheel randomly choose for you.", position: 2 },
            { name: "Accept the Result", text: "The wheel stops on your decision. Spin again or share with friends.", position: 3 },
        ],
    });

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
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
            />
            {/* Hero Section with Wheel */}
            <section className="pb-6 lg:pb-12 pt-2.5 sm:pt-6 lg:pt-7 bg-[#F7F8FC]">
                <div className="container mx-auto px-3 sm:px-4">
                    <HomeWheel
                        defaultEntries={DECISION_ENTRIES}
                        storageKey="decisionWheelState"
                        titleSlot={
                            <div>
                                <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
                                    Decision Wheel – Free Decision Maker
                                </h1>
                                <p className="text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
                                    Add your options, spin the decision wheel, and get an instant unbiased choice.
                                </p>
                            </div>
                        }
                    />
                </div>
            </section>

            {/* Why Decision Wheel */}
            <section className="py-8 lg:py-16 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center md:mb-8 mb-6">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                            Why Decision Wheels Work
                        </h2>
                        <p className="md:text-base text-sm text-gray-600 max-w-2xl mx-auto">
                            Sometimes the best decision is letting go of deciding
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 md:gap-6 gap-4">
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 md:p-5 p-4 md:rounded-xl rounded-lg border-2 border-blue-200 hover:shadow-lg transition-shadow">
                            <div className="bg-blue-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                                <IoFlashOutline className="text-xl text-blue-600" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">End Overthinking</h3>
                            <p className="md:text-base text-sm text-gray-600">Stop analyzing endlessly. If all options are acceptable, just pick one and move forward.</p>
                        </div>

                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 md:p-5 p-4 md:rounded-xl rounded-lg border-2 border-green-200 hover:shadow-lg transition-shadow">
                            <div className="bg-green-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                                <IoCompassOutline className="text-xl text-green-600" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Reveal True Preference</h3>
                            <p className="md:text-base text-sm text-gray-600">Disappointed with the result? That tells you what you really wanted. Spin or choose!</p>
                        </div>

                        <div className="bg-gradient-to-br from-purple-50 to-violet-50 md:p-5 p-4 md:rounded-xl rounded-lg border-2 border-purple-200 hover:shadow-lg transition-shadow">
                            <div className="bg-purple-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                                <IoHeartOutline className="text-xl text-purple-600" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Remove Conflict</h3>
                            <p className="md:text-base text-sm text-gray-600">Can't agree with others? Let the wheel be the neutral decision maker. No blame, no arguments.</p>
                        </div>

                        <div className="bg-gradient-to-br from-orange-50 to-amber-50 md:p-5 p-4 md:rounded-xl rounded-lg border-2 border-orange-200 hover:shadow-lg transition-shadow">
                            <div className="bg-orange-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                                <IoRestaurantOutline className="text-xl text-orange-600" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Add Excitement</h3>
                            <p className="md:text-base text-sm text-gray-600">Turn mundane decisions into mini-adventures. The anticipation makes any choice more fun!</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Decision Types */}
            <section className="py-10 lg:py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="text-center md:mb-8 mb-6">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                            Decisions the Wheel Can Make
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 md:gap-6 gap-4 max-w-5xl mx-auto">
                        <div className="bg-white md:p-5 p-4 md:rounded-xl rounded-lg shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">🍕 Where to Eat</h3>
                            <p className="md:text-base text-sm text-gray-600">Pizza, sushi, Thai, or burgers? Add the options and spin. No more "I don't know, you pick."</p>
                        </div>

                        <div className="bg-white md:p-5 p-4 md:rounded-xl rounded-lg shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">🎬 What to Watch</h3>
                            <p className="md:text-base text-sm text-gray-600">Movie night indecision solved. Add your watchlist and let the wheel choose tonight's film.</p>
                        </div>

                        <div className="bg-white md:p-5 p-4 md:rounded-xl rounded-lg shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">🏖️ Weekend Plans</h3>
                            <p className="md:text-base text-sm text-gray-600">Beach, hiking, shopping, or staying home? Add activities and see where the day takes you.</p>
                        </div>

                        <div className="bg-white md:p-5 p-4 md:rounded-xl rounded-lg shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">🎮 Game Selection</h3>
                            <p className="md:text-base text-sm text-gray-600">Which game to play next? Board games, video games, or party activities – let the wheel decide.</p>
                        </div>

                        <div className="bg-white md:p-5 p-4 md:rounded-xl rounded-lg shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">📚 Book Selection</h3>
                            <p className="md:text-base text-sm text-gray-600">Too many books on your reading list? Add them to the wheel and discover your next read.</p>
                        </div>

                        <div className="bg-white md:p-5 p-4 md:rounded-xl rounded-lg shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">🏃 Workout Type</h3>
                            <p className="md:text-base text-sm text-gray-600">Running, gym, yoga, or swimming? Add workout options and let random chance keep fitness interesting.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick vs Complex Decisions */}
            <section className="py-8 lg:py-16 bg-white">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center md:mb-8 mb-6">
                            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                                When to Use a Decision Wheel
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 md:gap-6 gap-4">
                            <div className="bg-green-50 md:p-6 p-4 md:rounded-xl rounded-lg border-2 border-green-200">
                                <h3 className="font-bold text-green-700 mb-4 flex items-center gap-2">
                                    <FiCheck className="text-green-500" /> Perfect For
                                </h3>
                                <ul className="space-y-2 md:text-base text-sm text-gray-700">
                                    <li>• Low-stakes decisions (food, entertainment)</li>
                                    <li>• When all options are roughly equal</li>
                                    <li>• Resolving group disagreements</li>
                                    <li>• Breaking out of indecision paralysis</li>
                                    <li>• Adding spontaneity to routine choices</li>
                                </ul>
                            </div>

                            <div className="bg-orange-50 md:p-6 p-4 md:rounded-xl rounded-lg border-2 border-orange-200">
                                <h3 className="font-bold text-orange-700 mb-4 flex items-center gap-2">
                                    <FiHelpCircle className="text-orange-500" /> Consider Carefully
                                </h3>
                                <ul className="space-y-2 md:text-base text-sm text-gray-700">
                                    <li>• Major life decisions (career, relationships)</li>
                                    <li>• Financial decisions with big consequences</li>
                                    <li>• When you strongly prefer one option</li>
                                    <li>• Decisions affecting others significantly</li>
                                    <li>• When you need more information first</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* The Psychology of Decision Making */}
            <section className="py-8 lg:py-16 bg-white">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-6 text-center">
                            The Psychology Behind Decision Fatigue
                        </h2>
                        <div className="prose max-w-none">
                            <div className="grid grid-cols-1 md:grid-cols-2 md:gap-8 gap-5">
                                <div className="bg-gradient-to-br from-indigo-50 to-blue-50 md:p-6 p-4 md:rounded-xl rounded-lg">
                                    <h3 className="font-bold text-gray-900 mb-3 text-lg">What is Decision Fatigue?</h3>
                                    <p className="md:text-base text-sm text-gray-700 leading-relaxed mb-3">
                                        Research shows the average adult makes over <strong>35,000 decisions per day</strong>. Each decision depletes mental energy, a phenomenon psychologists call &quot;decision fatigue.&quot; By the end of the day, even simple choices like what to eat feel overwhelming.
                                    </p>
                                    <p className="md:text-base text-sm text-gray-700 leading-relaxed">
                                        A decision wheel removes the cognitive load of low-stakes choices, preserving your mental energy for decisions that truly matter. This is why successful leaders like Steve Jobs and Mark Zuckerberg famously wore the same outfit daily – to eliminate trivial decisions.
                                    </p>
                                </div>
                                <div className="bg-gradient-to-br from-purple-50 to-violet-50 md:p-6 p-4 md:rounded-xl rounded-lg">
                                    <h3 className="font-bold text-gray-900 mb-3 text-lg">The Paradox of Choice</h3>
                                    <p className="md:text-base text-sm text-gray-700 leading-relaxed mb-3">
                                        Psychologist Barry Schwartz demonstrated that <strong>more options often lead to less satisfaction</strong>. When faced with too many choices, people experience anxiety, regret, and paralysis. This is the &quot;paradox of choice.&quot;
                                    </p>
                                    <p className="md:text-base text-sm text-gray-700 leading-relaxed">
                                        Using a decision wheel breaks this cycle. By delegating the choice to randomness, you eliminate the fear of making the &quot;wrong&quot; choice. And here&apos;s a bonus: research shows that people often discover their true preference when they feel disappointed by the wheel&apos;s result – revealing what they really wanted all along.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Decision Wheel vs Other Methods */}
            <section className="py-10 lg:py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-6 text-center">
                            Decision Wheel vs Other Decision Methods
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="w-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <thead>
                                    <tr className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white">
                                        <th className="px-4 py-3 text-left text-sm font-semibold">Method</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold">Handles 2+ Options</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold">Visual & Fun</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold">Group Friendly</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold">Removes Bias</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    <tr className="bg-blue-50/50">
                                        <td className="px-4 py-3 font-semibold text-sm text-blue-700">Decision Wheel</td>
                                        <td className="px-4 py-3 text-sm">✅ Unlimited</td>
                                        <td className="px-4 py-3 text-sm">✅ Animated</td>
                                        <td className="px-4 py-3 text-sm">✅ Shareable</td>
                                        <td className="px-4 py-3 text-sm">✅ Crypto RNG</td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3 font-semibold text-sm text-gray-700">Coin Flip</td>
                                        <td className="px-4 py-3 text-sm">❌ Only 2</td>
                                        <td className="px-4 py-3 text-sm">⚠️ Basic</td>
                                        <td className="px-4 py-3 text-sm">✅ Simple</td>
                                        <td className="px-4 py-3 text-sm">✅ Random</td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3 font-semibold text-sm text-gray-700">Pro/Con List</td>
                                        <td className="px-4 py-3 text-sm">⚠️ 2 best</td>
                                        <td className="px-4 py-3 text-sm">❌ Tedious</td>
                                        <td className="px-4 py-3 text-sm">❌ Individual</td>
                                        <td className="px-4 py-3 text-sm">❌ Subjective</td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3 font-semibold text-sm text-gray-700">Voting</td>
                                        <td className="px-4 py-3 text-sm">✅ Multiple</td>
                                        <td className="px-4 py-3 text-sm">❌ Slow</td>
                                        <td className="px-4 py-3 text-sm">✅ Democratic</td>
                                        <td className="px-4 py-3 text-sm">❌ Social pressure</td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3 font-semibold text-sm text-gray-700">Ask a Friend</td>
                                        <td className="px-4 py-3 text-sm">✅ Multiple</td>
                                        <td className="px-4 py-3 text-sm">❌ No</td>
                                        <td className="px-4 py-3 text-sm">❌ One person</td>
                                        <td className="px-4 py-3 text-sm">❌ Their bias</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* Related Pages */}
            <section className="py-10 lg:py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="text-center md:mb-8 mb-6">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                            More Decision Tools
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 md:gap-6 gap-4 max-w-4xl mx-auto">
                        <div className="bg-white md:p-5 p-4 md:rounded-xl rounded-lg border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <FiCheck className="text-green-500" /> Yes/No Wheel
                            </h3>
                            <p className="md:text-base text-sm text-gray-600 mb-3">For simple binary decisions. Should I or shouldn't I? Let fate decide.</p>
                            <Link href="/yes-no-wheel" className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                                Yes/No Wheel <FiArrowRight className="text-xs" />
                            </Link>
                        </div>

                        <div className="bg-white md:p-5 p-4 md:rounded-xl rounded-lg border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <FiCheck className="text-green-500" /> Random Choice Picker
                            </h3>
                            <p className="md:text-base text-sm text-gray-600 mb-3">Similar to decision wheel, perfect for quick picks from any list of options.</p>
                            <Link href="/random-choice-picker" className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                                Choice Picker <FiArrowRight className="text-xs" />
                            </Link>
                        </div>

                        <div className="bg-white md:p-5 p-4 md:rounded-xl rounded-lg border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <FiCheck className="text-green-500" /> Picker Wheel
                            </h3>
                            <p className="md:text-base text-sm text-gray-600 mb-3">General purpose picker for selecting from any type of list.</p>
                            <Link href="/picker-wheel" className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                                Picker Wheel <FiArrowRight className="text-xs" />
                            </Link>
                        </div>

                        <div className="bg-white md:p-5 p-4 md:rounded-xl rounded-lg border border-gray-200">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <FiCheck className="text-green-500" /> Wheel Spinner
                            </h3>
                            <p className="md:text-base text-sm text-gray-600 mb-3">Our most versatile wheel tool for any spinning wheel need.</p>
                            <Link href="/wheel-spinner" className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                                Wheel Spinner <FiArrowRight className="text-xs" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Internal Links */}
            <section className="py-8 lg:py-16 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">
                            Explore More Wheels
                        </h2>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                        {[
                            { href: "/random-picker-wheel", label: "Random Picker" },
                            { href: "/random-number-wheel", label: "Number Wheel" },
                            { href: "/prize-wheel", label: "Prize Wheel" },
                            { href: "/lucky-draw-wheel", label: "Lucky Draw" },
                            { href: "/name-picker", label: "Name Picker" },
                            { href: "/spin-wheel-for-giveaway", label: "Giveaway Wheel" },
                        ].map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-sm font-medium text-gray-700 hover:border-blue-300 hover:text-blue-600 transition-all"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-10 lg:py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-6 text-center">Decision Wheel FAQ</h2>
                        <div className="space-y-4">
                            <details className="group bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-200 hover:shadow-md transition-all">
                                <summary className="flex items-center gap-3 cursor-pointer list-none">
                                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center">Q</span>
                                    <span className="text-sm md:text-base font-bold text-gray-900 flex-1">What is a decision wheel and how does it work?</span>
                                </summary>
                                <p className="text-sm md:text-base text-gray-600 mt-3 ml-9 leading-relaxed">
                                    A decision wheel is a random picker tool that helps you make choices when you're stuck between options. Simply add your options to the wheel, spin it, and let randomness decide for you. Our decision maker uses cryptographic RNG for truly fair, unbiased results.
                                </p>
                            </details>
                            <details className="group bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-200 hover:shadow-md transition-all">
                                <summary className="flex items-center gap-3 cursor-pointer list-none">
                                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500 text-white text-xs font-bold flex items-center justify-center">Q</span>
                                    <span className="text-sm md:text-base font-bold text-gray-900 flex-1">Is the decision wheel truly random?</span>
                                </summary>
                                <p className="text-sm md:text-base text-gray-600 mt-3 ml-9 leading-relaxed">
                                    Yes! Unlike basic randomizers, our spin the wheel uses Web Crypto API for cryptographically secure random number generation. Every option has exactly equal probability of being selected – no hidden bias or patterns.
                                </p>
                            </details>
                            <details className="group bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-200 hover:shadow-md transition-all">
                                <summary className="flex items-center gap-3 cursor-pointer list-none">
                                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500 text-white text-xs font-bold flex items-center justify-center">Q</span>
                                    <span className="text-sm md:text-base font-bold text-gray-900 flex-1">Can I use the decision wheel for what to eat?</span>
                                </summary>
                                <p className="text-sm md:text-base text-gray-600 mt-3 ml-9 leading-relaxed">
                                    Absolutely! Our decision wheel is perfect for food choices. Add restaurants like pizza, sushi, Thai, or burgers, and spin to end the "what should we eat?" debate. It's the ultimate lunch decision randomizer!
                                </p>
                            </details>
                            <details className="group bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-200 hover:shadow-md transition-all">
                                <summary className="flex items-center gap-3 cursor-pointer list-none">
                                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">Q</span>
                                    <span className="text-sm md:text-base font-bold text-gray-900 flex-1">How is this different from flipping a coin?</span>
                                </summary>
                                <p className="text-sm md:text-base text-gray-600 mt-3 ml-9 leading-relaxed">
                                    Our decision wheel handles any number of options (not just two), provides visual excitement, and offers a more engaging experience than a coin flip. Plus, you can save your wheels and share them with friends for group decisions!
                                </p>
                            </details>
                        </div>
                    </div>
                </div>
            </section>

            <CallToAction />
        </div>
    );
}
