import { Metadata } from "next";
import { WheelPageTemplate } from "@/components/WheelPageTemplate";
import { WheelPresetMode } from "@/components/HomeWheel";
import { CallToAction } from "@/components/CallToAction";

const SHAREABLE_PRESET_MODES: WheelPresetMode[] = [
    {
        id: "classroom",
        label: "🎓 Classroom Names",
        entries: [
            { id: "cl1", label: "Alex M.", color: "#3b82f6" },
            { id: "cl2", label: "Priya S.", color: "#ef4444" },
            { id: "cl3", label: "Jordan T.", color: "#10b981" },
            { id: "cl4", label: "Sofia R.", color: "#f59e0b" },
            { id: "cl5", label: "Liam K.", color: "#8b5cf6" },
            { id: "cl6", label: "Maya P.", color: "#ec4899" },
        ],
    },
    {
        id: "giveaway",
        label: "🎁 Giveaway Prizes",
        entries: [
            { id: "gw1", label: "Grand Prize", color: "#f59e0b", weight: 1 },
            { id: "gw2", label: "$25 Gift Card", color: "#3b82f6", weight: 2 },
            { id: "gw3", label: "Sticker Pack", color: "#10b981", weight: 3 },
            { id: "gw4", label: "VIP Role", color: "#8b5cf6", weight: 2 },
            { id: "gw5", label: "Bonus Spin", color: "#ec4899", weight: 2 },
        ],
    },
    {
        id: "icebreakers",
        label: "🧊 Team Icebreakers",
        entries: [
            { id: "ib1", label: "Favorite Movie?", color: "#3b82f6" },
            { id: "ib2", label: "First Concert?", color: "#ef4444" },
            { id: "ib3", label: "Dream Travel Spot", color: "#10b981" },
            { id: "ib4", label: "Morning Coffee/Tea?", color: "#f59e0b" },
            { id: "ib5", label: "Hidden Talent?", color: "#8b5cf6" },
            { id: "ib6", label: "2 Truths 1 Lie", color: "#ec4899" },
        ],
    },
    {
        id: "dinner",
        label: "🍕 Dinner Picker",
        entries: [
            { id: "dn1", label: "Pizza", color: "#ef4444" },
            { id: "dn2", label: "Tacos", color: "#f59e0b" },
            { id: "dn3", label: "Sushi", color: "#3b82f6" },
            { id: "dn4", label: "Burgers", color: "#10b981" },
            { id: "dn5", label: "Pasta", color: "#8b5cf6" },
            { id: "dn6", label: "Thai Curry", color: "#ec4899" },
        ],
    },
];
import { generateMetadata as genMeta, TOOL_HREFLANG } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import { generateFAQSchema, generateWebApplicationSchema, generateBreadcrumbSchema } from "@/lib/seo";
import Link from "next/link";
import { FiLink, FiShare2, FiSave, FiUsers } from "react-icons/fi";

export const metadata: Metadata = genMeta({
    title: "Shareable Spin Wheel – Create, Save & Embed Custom Links",
    description: "Create a custom shareable spin wheel, save presets, and share permanent links or iframe embeds for classes, teams & giveaways. Free and no signup required.",
    canonical: "/shareable-wheels",
    languages: TOOL_HREFLANG.shareableWheels,
});

export default function ShareableWheelsPage() {
    const webAppSchema = generateWebApplicationSchema({
        name: "Shareable Spin Wheel – Custom Link & Embed Builder",
        url: `${SITE_CONFIG.url}/shareable-wheels`,
        description: "Create and share permanent links or embeddable spin wheels for names, teams, and giveaways.",
    });
    const breadcrumbSchema = generateBreadcrumbSchema([
        { name: "Home", item: SITE_CONFIG.url },
        { name: "Shareable Spin Wheels", item: `${SITE_CONFIG.url}/shareable-wheels` },
    ]);
    const faqSchema = generateFAQSchema([
        {
            question: "How do I share my spin wheel with others?",
            answer: "Simply create your custom wheel with names or options, then click the 'Share' button to generate a unique link. Send this link via email, social media, or messaging apps. Recipients can open and spin the wheel instantly - no account needed!"
        },
        {
            question: "Can recipients edit my shared wheel of names?",
            answer: "No, shared wheels are read-only for recipients to maintain the integrity of your original configuration. However, recipients can clone (copy) your wheel to create their own editable version with all your settings preserved."
        },
        {
            question: "Do shared spinner wheels expire?",
            answer: "No! Your shared wheel links are permanent and will work indefinitely. Whether you share it today or months from now, the link will always open your custom random picker wheel exactly as you designed it."
        },
        {
            question: "Is creating and sharing wheels really free?",
            answer: "Yes, 100% free! Creating, saving, and sharing custom spin wheels requires no signup, no payment, and no limits. Share as many custom wheels as you need with unlimited recipients."
        }
    ]);

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />
            <WheelPageTemplate
                title="Shareable Wheels"
                h1="Shareable Spin Wheels"
                description="Pick a ready-made preset or add your own entries, then copy a permanent share link or responsive iframe embed."
                ctaText="Create & Share"
                defaultEntries={SHAREABLE_PRESET_MODES[0].entries}
                storageKey="shareableWheelState"
                presetModes={SHAREABLE_PRESET_MODES}
                shareTargetPath="/shareable-wheels"
                benefits={[
                    "Unique Share Links",
                    "Social Media Sharing",
                    "Save Configurations",
                    "No Account Needed",
                    "Instant Access",
                    "Clone Functionality"
                ]}
                useCases={[
                    "Remote Meetings",
                    "Viral Challenges",
                    "Teacher Resources",
                    "Event Planning",
                    "Group Decisions",
                    "Social Polls"
                ]}
            />

            {/* What is Section */}
            <section className="bg-white pb-10 lg:pb-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">What is a Shareable Spin Wheel?</h2>
                    <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed md:text-base text-sm space-y-4">
                        <p>
                            A shareable spin wheel (also known as a collaborative name picker, shared wheel of names, or team spinner wheel) is a free online tool that lets you create custom random picker wheels and share them instantly with anyone via a unique link. Unlike traditional randomizers, our shareable spinner wheel allows you to save your configuration and distribute it to colleagues, students, friends, or followers - making collaborative random selection effortless.
                        </p>
                        <p>
                            Whether you need a shared decision wheel for remote teams, a collaborative name spinner for online classrooms, or a viral spinning wheel for social media contests, our free tool makes sharing effortless. Perfect for creating shareable picker wheels for Instagram giveaways, collaborative random name generators for virtual meetings, team decision wheels for remote work, or reusable name spinners for recurring events. Share via link, social media, or embed on your website - no signup required for you or your audience.
                        </p>
                    </div>
                </div>
            </section>

            {/* How to Share Section */}
            <section className="bg-gray-50 py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">How to Create & Share Your Wheel</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-linear-to-br from-blue-50 to-blue-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-blue-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiLink />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Create Your Custom Wheel</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Add names, options, or choices to your spin wheel. Customize colors with our random color generator and set up your perfect wheel of names or decision wheel configuration.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-linear-to-br from-purple-50 to-purple-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-purple-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-purple-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiShare2 />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Generate Shareable Link</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Click the share button to create a unique URL for your spinner wheel. This link preserves all your entries, colors, and settings for anyone who opens it.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-linear-to-br from-green-50 to-green-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-green-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiSave />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Save for Later</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Bookmark or save your wheel link for recurring use. Perfect for teachers who reuse the same name picker wheel weekly or teams with regular random selection needs.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-linear-to-br from-pink-50 to-pink-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-pink-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-pink-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiUsers />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Collaborate Instantly</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Recipients can spin your shared random picker wheel immediately - no account or signup required. Everyone sees the same fair, transparent randomizer results.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sharing Features Section */}
            <section className="bg-white py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <div className="bg-linear-to-br from-gray-50 to-blue-50 md:p-6 lg:p-10 p-4 lg:rounded-2xl rounded-xl">
                        <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Why Share Your Random Picker Wheel?</h2>
                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Transparent Selection Process</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">Sharing your wheel of names allows all participants to see the exact entries and verify the fairness of the random selection. Build trust with transparent randomization.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Remote Team Collaboration</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">Perfect for distributed teams who need a shared decision wheel for standups, task assignments, or brainstorming. Everyone spins the same spinner wheel from anywhere.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Reusable Configurations</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">Save time by creating a wheel once and reusing it. Teachers can share classroom name picker wheels each semester. Event planners reuse raffle wheels across events.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Zero Friction Sharing</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">No accounts, no downloads, no app installations. Share a link and recipients can spin your random picker wheel instantly in any browser on any device.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Who Uses Shareable Wheels Section */}
            <section className="bg-gray-50 py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Who Uses Shareable Spin Wheels?</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                            { icon: "👩‍🏫", title: "Teachers & Educators", desc: "Share name picker wheels with students or other teachers for classroom activities, group projects, and fair participation selection" },
                            { icon: "📱", title: "Social Media Influencers", desc: "Share giveaway spinner wheels on Instagram, YouTube, and TikTok to let followers verify fair random winner selection" },
                            { icon: "💼", title: "Remote Teams & Managers", desc: "Create shared decision wheels for standup order, task assignment, and team building activities across distributed offices" },
                            { icon: "🎉", title: "Event Organizers", desc: "Share raffle wheels and prize spinner links with event attendees for transparent and exciting drawings at any gathering" },
                            { icon: "🎮", title: "Gaming Communities", desc: "Share custom randomizer wheels for game night, character selection, map picks, or tournament bracket randomization" },
                            { icon: "👨‍👩‍👧‍👦", title: "Families & Friend Groups", desc: "Create shared decision wheels for choosing restaurants, movie nights, chore assignments, or travel destination picks" }
                        ].map((item, idx) => (
                            <div key={idx} className="bg-white md:p-5 p-4 rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:shadow-lg transition-all">
                                <div className="text-3xl mb-3">{item.icon}</div>
                                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Sharing Best Practices Section */}
            <section className="bg-white py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Best Practices for Sharing Your Wheel</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 p-5 rounded-xl border-2 border-blue-200">
                            <h3 className="font-bold text-gray-900 mb-2">🎯 For Giveaways & Contests</h3>
                            <p className="text-gray-700 text-sm leading-relaxed mb-3">
                                Share your random picker wheel link publicly so all participants can verify their name is included. This transparency builds trust and increases engagement for your Instagram, YouTube, or TikTok giveaways.
                            </p>
                            <p className="text-gray-700 text-sm leading-relaxed">
                                Consider going live while spinning the shared wheel for maximum credibility and audience excitement during winner selection.
                            </p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 p-5 rounded-xl border-2 border-purple-200">
                            <h3 className="font-bold text-gray-900 mb-2">📚 For Classrooms & Education</h3>
                            <p className="text-gray-700 text-sm leading-relaxed mb-3">
                                Teachers can create a class name spinner wheel once and share it via Google Classroom, Microsoft Teams, or email. Students love seeing the visual spinning animation for random participation selection.
                            </p>
                            <p className="text-gray-700 text-sm leading-relaxed">
                                Update your shared wheel of names at the start of each term or when new students join the class. The saved configuration makes setup instant.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="bg-gray-50 py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Shareable Wheels FAQs</h2>
                    <div className="space-y-4">
                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">How do I share my spin wheel with others?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Simply create your custom wheel with names or options, then click the &apos;Share&apos; button to generate a unique link. Send this link via email, social media, or messaging apps. Recipients can open and spin the wheel instantly - no account needed!
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">Can recipients edit my shared wheel of names?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                No, shared wheels are read-only for recipients to maintain the integrity of your original configuration. However, recipients can clone (copy) your wheel to create their own editable version with all your settings preserved.
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">Do shared spinner wheels expire?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                No! Your shared wheel links are permanent and will work indefinitely. Whether you share it today or months from now, the link will always open your custom random picker wheel exactly as you designed it.
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">Is creating and sharing wheels really free?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Yes, 100% free! Creating, saving, and sharing custom spin wheels requires no signup, no payment, and no limits. Share as many custom wheels as you need with unlimited recipients.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
            {/* Guides & Fair Selection Resources */}
            <section className="bg-white py-12 lg:py-16 border-t border-gray-200">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-4 mb-2 text-center">
                        Guides & Fair Selection Resources
                    </h2>
                    <p className="text-gray-600 text-sm md:text-base text-center max-w-2xl mx-auto mb-8">
                        Explore expert guides on running fair giveaways, managing group decisions, and building engagement with custom spin wheels.
                    </p>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Link href="/guides/classroom-engagement-strategies" className="bg-gray-50 p-5 rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all group">
                            <span className="text-2xl mb-2 block">🎯</span>
                            <h3 className="font-bold text-gray-900 text-base mb-1 group-hover:text-blue-600 transition-colors">Classroom Engagement</h3>
                            <p className="text-xs text-gray-600 line-clamp-3">Proven strategies for boosting student attention using interactive spin wheels and random draws.</p>
                        </Link>
                        <Link href="/guides/fair-random-selection" className="bg-gray-50 p-5 rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all group">
                            <span className="text-2xl mb-2 block">⚖️</span>
                            <h3 className="font-bold text-gray-900 text-base mb-1 group-hover:text-blue-600 transition-colors">Fair Random Selection</h3>
                            <p className="text-xs text-gray-600 line-clamp-3">How cryptographic random number generation ensures verifiable, audit-proof raffle results.</p>
                        </Link>
                        <Link href="/blog/spin-wheel-for-giveaways" className="bg-gray-50 p-5 rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all group">
                            <span className="text-2xl mb-2 block">🎁</span>
                            <h3 className="font-bold text-gray-900 text-base mb-1 group-hover:text-blue-600 transition-colors">Giveaway Spin Wheels</h3>
                            <p className="text-xs text-gray-600 line-clamp-3">Step-by-step instructions for hosting fair giveaway drawings for social media and events.</p>
                        </Link>
                        <Link href="/blog/how-to-run-instagram-giveaway" className="bg-gray-50 p-5 rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all group">
                            <span className="text-2xl mb-2 block">📸</span>
                            <h3 className="font-bold text-gray-900 text-base mb-1 group-hover:text-blue-600 transition-colors">Instagram Giveaways</h3>
                            <p className="text-xs text-gray-600 line-clamp-3">Best practices for picking random winners on Instagram, rules templates, and compliance.</p>
                        </Link>
                    </div>
                    <div className="mt-8 pt-6 border-t border-gray-200 flex flex-wrap justify-center gap-2 text-xs">
                        <Link href="/premier-league-team-wheel" className="px-3.5 py-1.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100 font-semibold">2026/27 Premier League Wheel</Link>
                        <Link href="/football-career-mode-challenge-wheel" className="px-3.5 py-1.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100 font-semibold">Career Mode Challenge Wheel</Link>
                        <Link href="/random-football-team-generator" className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 font-semibold">Football Team Generator</Link>
                        <Link href="/christmas-gift-exchange-wheel" className="px-3.5 py-1.5 rounded-full bg-red-50 text-red-800 border border-red-200 hover:bg-red-100 font-semibold">Christmas Gift Exchange Wheel</Link>
                        <Link href="/christmas-party-challenge-wheel" className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 font-semibold">Christmas Party Wheel</Link>
                        <Link href="/new-year-resolution-wheel" className="px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 font-semibold">2027 New Year Resolution Wheel</Link>
                        <Link href="/ruleta-para-compartir" hrefLang="es" className="px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 font-semibold">🇪🇸 Ruleta para Compartir (ES)</Link>
                    </div>
                </div>
            </section>

            <CallToAction />
        </>
    );
}
