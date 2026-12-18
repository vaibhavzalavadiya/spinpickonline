import { Metadata } from "next";
import HomeWheel from "@/components/HomeWheel";
import { CallToAction } from "@/components/CallToAction";
import Link from "next/link";
import { FiCheck, FiArrowRight, FiGift } from "react-icons/fi";
import { IoRibbonOutline, IoSparklesOutline, IoStarOutline, IoTrophyOutline } from "react-icons/io5";
import { generateFAQSchema, generateWebApplicationSchema, generateMetadata } from "@/lib/seo";

export const metadata: Metadata = generateMetadata({
    title: "Prize Wheel – Free Custom Prize Spinner | Spin to Win Online",
    description: "Create a free prize wheel for trade shows, retail promos, and events. Custom prizes, instant results, no signup. Spin to win with your own prize wheel now.",
    canonical: "/prize-wheel",
});


// Default prize entries
const PRIZE_ENTRIES = [
    { id: "1", label: "10% Off", color: "#3b82f6" },
    { id: "2", label: "Free Item", color: "#22c55e" },
    { id: "3", label: "Grand Prize", color: "#f59e0b" },
    { id: "4", label: "Try Again", color: "#6366f1" },
];

export default function PrizeWheelPage() {
    const webAppSchema = generateWebApplicationSchema();
    const faqSchema = generateFAQSchema([
        {
            question: "Can I customize the prizes on the wheel?",
            answer: "Yes! Our prize wheel is fully customizable. Add your own prizes like discounts, free items, upgrades, or grand prizes. Change colors to match your brand and create the perfect spin-to-win experience."
        },
        {
            question: "Is the prize wheel random and fair?",
            answer: "Absolutely! Our prize wheel uses cryptographic random number generation (RNG) for truly fair, unbiased results. Every spin is completely random - no manipulation possible!"
        },
        {
            question: "Can I use this for trade show giveaways?",
            answer: "Perfect for trade shows! Our prize wheel attracts booth traffic, creates engagement, and makes lead collection fun. Works great on tablets, laptops, and large displays. Fully free with no signup required!"
        }
    ]);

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
            {/* Hero Section with Wheel */}
            <section className="pb-6 lg:pb-12 pt-2.5 sm:pt-6 lg:pt-7 bg-[#F7F8FC]">
                <div className="container mx-auto px-3 sm:px-4">
                    <HomeWheel
                        defaultEntries={PRIZE_ENTRIES}
                        storageKey="prizeWheelState"
                        shareTargetPath="/prize-wheel"
                        toolType="prize_wheel"
                        titleSlot={
                            <div>
                                <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
                                    Prize Wheel – Free Spin to Win Spinner
                                </h1>
                                <p className="text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
                                    Add your prizes, customize colors, and spin to award rewards or giveaways.
                                </p>
                            </div>
                        }
                    />
                </div>
            </section>

            {/* Why Prize Wheel */}
            <section className="py-8 lg:py-16 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center md:mb-8 mb-6">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                            Why Use a Prize Wheel?
                        </h2>
                        <p className="md:text-base text-sm text-gray-600 max-w-2xl mx-auto">
                            Engage customers and create memorable experiences with instant win mechanics
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 md:gap-6 gap-4">
                        <div className="bg-gradient-to-br from-amber-50 to-yellow-50 md:p-5 p-4 md:rounded-xl rounded-lg border-2 border-amber-200">
                            <div className="bg-amber-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                                <IoSparklesOutline className="text-xl text-amber-600" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Instant Engagement</h3>
                            <p className="md:text-base text-sm text-gray-600">People love spinning wheels! Create instant excitement and engagement at your booth or store.</p>
                        </div>

                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 md:p-5 p-4 md:rounded-xl rounded-lg border-2 border-green-200">
                            <div className="bg-green-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                                <FiGift className="text-xl text-green-600" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Custom Prizes</h3>
                            <p className="md:text-base text-sm text-gray-600">Add your own prizes: discounts, free items, upgrades, or grand prizes. Full control over rewards.</p>
                        </div>

                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 md:p-5 p-4 md:rounded-xl rounded-lg border-2 border-blue-200">
                            <div className="bg-blue-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                                <IoStarOutline className="text-xl text-blue-600" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Everyone Wins</h3>
                            <p className="md:text-base text-sm text-gray-600">Configure your wheel so everyone wins something. Boost satisfaction and brand loyalty.</p>
                        </div>

                        <div className="bg-gradient-to-br from-purple-50 to-violet-50 md:p-5 p-4 md:rounded-xl rounded-lg border-2 border-purple-200">
                            <div className="bg-purple-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                                <IoTrophyOutline className="text-xl text-purple-600" />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">Memorable Experience</h3>
                            <p className="md:text-base text-sm text-gray-600">Create lasting impressions. The spinning wheel experience stays with customers long after they leave.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* How to Set Up */}
            <section className="py-10 lg:py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="text-center md:mb-8 mb-6">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                            How to Create Your Prize Wheel
                        </h2>
                    </div>

                    <div className="max-w-3xl mx-auto">
                        <div className="space-y-4">
                            {[
                                { step: "1", title: "Add Your Prizes", desc: "Enter prizes like '10% Off', 'Free Coffee', 'Grand Prize', or 'Try Again'" },
                                { step: "2", title: "Customize Colors", desc: "Match your brand colors or event theme for a professional look" },
                                { step: "3", title: "Set Up Display", desc: "Show the wheel on a tablet, laptop, or large screen at your event" },
                                { step: "4", title: "Let Visitors Spin", desc: "Invite customers to spin and claim their prizes!" },
                            ].map((item) => (
                                <div key={item.step} className="flex gap-4 items-start bg-white md:p-5 p-4 md:rounded-xl rounded-lg shadow-sm border border-gray-100">
                                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-full flex items-center justify-center font-bold">
                                        {item.step}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">{item.title}</h3>
                                        <p className="md:text-base text-sm text-gray-600">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Prize Wheel Ideas */}
            <section className="py-8 lg:py-16 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center md:mb-8 mb-6">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                            Prize Wheel Use Cases
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 md:gap-6 gap-4 max-w-4xl mx-auto">
                        <div className="bg-gray-50 md:p-5 p-4 md:rounded-xl rounded-lg">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <FiCheck className="text-green-500" /> Trade Show Booths
                            </h3>
                            <p className="md:text-base text-sm text-gray-600 mb-3">Attract traffic to your booth with a spin-to-win wheel. Collect leads while giving away branded prizes.</p>
                            <Link href="/lucky-draw-wheel" className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                                Lucky Draw Wheel <FiArrowRight className="text-xs" />
                            </Link>
                        </div>

                        <div className="bg-gray-50 md:p-5 p-4 md:rounded-xl rounded-lg">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <FiCheck className="text-green-500" /> Retail Promotions
                            </h3>
                            <p className="md:text-base text-sm text-gray-600 mb-3">Boost sales with in-store prize wheels. Customers spin for discounts, free items, or bonus rewards.</p>
                            <Link href="/spin-wheel-for-giveaway" className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                                Giveaway Spinner <FiArrowRight className="text-xs" />
                            </Link>
                        </div>

                        <div className="bg-gray-50 md:p-5 p-4 md:rounded-xl rounded-lg">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <FiCheck className="text-green-500" /> Restaurant Promos
                            </h3>
                            <p className="md:text-base text-sm text-gray-600 mb-3">Happy hour wheel spins, dessert giveaways, or loyalty rewards. Make dining fun and interactive.</p>
                            <Link href="/random-choice-picker" className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                                Choice Picker <FiArrowRight className="text-xs" />
                            </Link>
                        </div>

                        <div className="bg-gray-50 md:p-5 p-4 md:rounded-xl rounded-lg">
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <FiCheck className="text-green-500" /> Gaming & Streaming
                            </h3>
                            <p className="md:text-base text-sm text-gray-600 mb-3">Twitch streamers and YouTubers use prize wheels for viewer giveaways and challenge selection.</p>
                            <Link href="/wheel-spinner" className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                                Wheel Spinner <FiArrowRight className="text-xs" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Setting Up Prize Tiers */}
            <section className="py-8 lg:py-16 bg-white">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-6 text-center">
                            How to Set Up Prize Tiers on Your Wheel
                        </h2>
                        <p className="md:text-base text-sm text-gray-600 text-center mb-6 max-w-2xl mx-auto">
                            Create an exciting prize wheel by adding more entries for common prizes and fewer for rare ones. This creates natural probability tiers.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 md:gap-6 gap-4">
                            <div className="bg-gradient-to-br from-amber-50 to-yellow-50 md:p-6 p-4 md:rounded-xl rounded-lg border-2 border-yellow-300 text-center">
                                <span className="text-3xl block mb-2">🥇</span>
                                <h3 className="font-bold text-yellow-700 mb-2">Grand Prize</h3>
                                <p className="md:text-base text-sm text-gray-600 mb-2">Add 1 entry for the top prize. This gives ~5-10% odds depending on total segments.</p>
                                <p className="text-xs text-gray-500">Example: $100 gift card, electronics, premium items</p>
                            </div>
                            <div className="bg-gradient-to-br from-gray-50 to-slate-50 md:p-6 p-4 md:rounded-xl rounded-lg border-2 border-gray-300 text-center">
                                <span className="text-3xl block mb-2">🥈</span>
                                <h3 className="font-bold text-gray-700 mb-2">Mid-Tier Prizes</h3>
                                <p className="md:text-base text-sm text-gray-600 mb-2">Add 3-4 entries for moderate prizes. This gives ~30-40% combined odds.</p>
                                <p className="text-xs text-gray-500">Example: $25 gift cards, branded merchandise, discount codes</p>
                            </div>
                            <div className="bg-gradient-to-br from-orange-50 to-amber-50 md:p-6 p-4 md:rounded-xl rounded-lg border-2 border-orange-300 text-center">
                                <span className="text-3xl block mb-2">🥉</span>
                                <h3 className="font-bold text-orange-700 mb-2">Common Prizes</h3>
                                <p className="md:text-base text-sm text-gray-600 mb-2">Add 5-6 entries for participation prizes. This ensures most people win something.</p>
                                <p className="text-xs text-gray-500">Example: Stickers, small discounts, digital downloads, freebies</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Prize Wheel Event Ideas */}
            <section className="py-10 lg:py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-6 text-center">
                            Prize Wheel Event Ideas
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:gap-5 gap-3">
                            {[
                                { emoji: "🛍️", title: "Retail Store Promotions", desc: "Set up a prize wheel at your store entrance. Every customer gets a spin for discounts, freebies, or grand prizes" },
                                { emoji: "🎪", title: "Trade Show Booths", desc: "Attract visitors to your booth with a spin-to-win prize wheel. Collect business cards for entries" },
                                { emoji: "🎓", title: "School Fun Fairs", desc: "Kids love spinning wheels! Use it for game prizes, candy selection, or activity chooser at school events" },
                                { emoji: "🏢", title: "Team Meetings", desc: "Reward staff participation with a prize wheel at the end of meetings. Spin for gift cards or extra break time" },
                            ].map((idea, index) => (
                                <div key={index} className="bg-white md:p-4 p-3 md:rounded-xl rounded-lg shadow-sm border border-gray-100 flex gap-3 items-start">
                                    <span className="text-2xl flex-shrink-0">{idea.emoji}</span>
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-sm md:text-base">{idea.title}</h3>
                                        <p className="text-xs md:text-sm text-gray-600">{idea.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Internal Links */}
            <section className="py-10 lg:py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">
                            Related Wheel Tools
                        </h2>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                        {[
                            { href: "/lucky-draw-wheel", label: "Lucky Draw" },
                            { href: "/raffle-wheel", label: "Raffle Wheel" },
                            { href: "/christmas-gift-exchange-wheel", label: "Christmas Gift Exchange" },
                            { href: "/secret-santa-name-picker", label: "Secret Santa Picker" },
                            { href: "/christmas-party-challenge-wheel", label: "Christmas Party Wheel" },
                            { href: "/new-year-resolution-wheel", label: "New Year Resolution Wheel" },
                            { href: "/giveaway-winner", label: "Giveaway Winner" },
                            { href: "/random-picker-wheel", label: "Random Picker" },
                            { href: "/picker-wheel", label: "Picker Wheel" },
                            { href: "/wheel-spinner", label: "Wheel Spinner" },
                        ].map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-medium text-gray-700 hover:border-blue-300 hover:text-blue-600 transition-all"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <CallToAction />
        </div>
    );
}
