import { Metadata } from "next";
import Link from "next/link";
import { FiUsers, FiHash, FiRotateCw, FiShare2 } from "react-icons/fi";
import { CallToAction } from "@/components/CallToAction";
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateHowToSchema, TOOL_HREFLANG } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";
import { generateFAQSchema, generateWebApplicationSchema } from "@/lib/seo";
import TeamPickerWheel from "@/components/TeamPickerWheel";

export const metadata: Metadata = genMeta({
    title: "Team Picker Wheel – Free Random Team Generator & Group Maker",
    description: "Split lists into balanced random teams with optional captains, instant copy, and CSV export. Fair group maker for sports, classrooms, and events.",
    canonical: "/team-picker",
    languages: TOOL_HREFLANG.teamPicker,
});

// Default team entries
const TEAM_ENTRIES = [
    { id: "1", label: "Player 1", color: "#3b82f6" },
    { id: "2", label: "Player 2", color: "#ef4444" },
    { id: "3", label: "Player 3", color: "#22c55e" },
    { id: "4", label: "Player 4", color: "#f59e0b" },
    { id: "5", label: "Player 5", color: "#8b5cf6" },
    { id: "6", label: "Player 6", color: "#ec4899" },
];

export default function TeamPickerPage() {
    // Generate schemas for SEO
    const webAppSchema = generateWebApplicationSchema();
    const faqSchema = generateFAQSchema([
        {
            question: "How does the random team generator ensure fairness?",
            answer: "Our team picker wheel uses a cryptographically secure random number generator (RNG) to ensure every person has an equal chance of being assigned to any team. Our randomizer provides transparent, verifiable results."
        },
        {
            question: "Can I use this as a wheel of names for classroom teams?",
            answer: "Absolutely! Teachers love using our random group generator and name spinner for fair classroom team formation. It works perfectly as a student selector, participation randomizer, or group project team picker. The visual spinning wheel keeps students engaged while ensuring fairness."
        },
        {
            question: "How is this different from other team pickers?",
            answer: "Our random team picker offers smart team balancing, handles odd numbers automatically, includes a random color generator for team identification, and provides shareable results. Our spinner wheel is also more secure with cryptographic RNG for truly fair team formation."
        },
        {
            question: "Can I save my team picker results?",
            answer: "Yes! Our random picker wheel lets you save and share team assignments. Perfect for sending team lists to participants via email, posting to social media, or documenting fair team selection for sports leagues, classroom activities, or corporate events."
        }
    ]);

    const breadcrumbSchema = generateBreadcrumbSchema([
        { name: "Home", item: SITE_CONFIG.url },
        { name: "Team Picker", item: `${SITE_CONFIG.url}/team-picker` },
    ]);
    const howToSchema = generateHowToSchema({
        name: "How to Use the Random Team Picker",
        description: "Divide people into random teams fairly using our free team picker wheel.",
        steps: [
            { name: "Enter Player Names", text: "Add all participant names into the entry panel.", position: 1 },
            { name: "Set Team Count", text: "Choose how many teams you want to split the group into.", position: 2 },
            { name: "Generate Teams", text: "Click to randomly assign players to teams. Share results with the group.", position: 3 },
        ],
    });

    return (
        <>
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
            <section id="try-wheel" className="pb-6 lg:pb-12 pt-2.5 sm:pt-6 lg:pt-7 bg-[#F7F8FC]">
                <div className="container mx-auto px-3 sm:px-4">
                    <div className="mb-3 sm:mb-5">
                        <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">Random Team Picker | Group Generator Wheel</h1>
                        <p className="text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
                            Split any list of players or students into balanced random teams with optional captains.
                        </p>
                    </div>
                    <TeamPickerWheel />
                </div>
            </section>

            {/* What is Section */}
            <section className="bg-white pb-10 lg:pb-16">
                <div className="container mx-auto px-4">

                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">What is a Team Picker Wheel?</h2>
                    <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed md:text-base text-sm space-y-4">
                        <p>
                            A team picker wheel (also called a random group generator, team randomizer, or random team selector) is a free online tool that uses a random number generator (RNG) to fairly divide people into teams or groups. Unlike manual selection or traditional methods, our spin the wheel team picker provides an unbiased, transparent, and engaging way to create balanced teams for any activity.
                        </p>
                        <p>
                            Whether you need a random name picker for sports teams, a decision wheel for classroom groups, or a spinner wheel for work projects, our tool handles it all. It works perfectly as a wheel of names for team selection, random picker for group distribution, and randomizer for fair team formation - ideal for teachers, coaches, managers, and event organizers.
                        </p>
                    </div>
                </div>
            </section>

            {/* How it Works Section */}
            <section className="bg-gray-50 py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">How to Use the Random Team Generator</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-linear-to-br from-blue-50 to-blue-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-blue-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiUsers />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Enter Team Members</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Add all player names or participant names to your wheel of names. Our random name picker supports unlimited entries for large groups.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-linear-to-br from-purple-50 to-purple-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-purple-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-purple-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiHash />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Set Team Count</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Specify how many teams needed. The random group generator automatically balances team sizes, even with odd numbers.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-linear-to-br from-green-50 to-green-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-green-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiRotateCw />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Spin the Team Picker</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Click to spin the wheel and watch our RNG randomizer assign teams! The spinning wheel makes fair selection fun and transparent.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-linear-to-br from-pink-50 to-pink-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-pink-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-pink-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiShare2 />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Share Team Lists</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Save and share your random team picker results. Perfect for sending team assignments via email or social media.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Choose Section */}
            <section className="bg-white py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <div className="bg-linear-to-br from-gray-50 to-blue-50 md:p-6 lg:p-10 p-4 lg:rounded-2xl rounded-xl">
                        <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Why Use Our Team Picker Wheel?</h2>
                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Eliminates Selection Bias</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">Our random team generator eliminates bias and ensures fair distribution every time with cryptographic randomization.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Smart Team Balancing</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">Our randomizer automatically handles odd numbers and creates balanced teams with intelligent algorithms.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Multiple Use Cases</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">Works as a picker wheel for sports, decision wheel for classrooms, name spinner for events, or yes or no wheel for quick choices.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Free Team Randomizer</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">100% free random group generator with unlimited spins. No signup, no limits - better than paid alternatives!</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Popular Use Cases Section */}
            <section className="bg-gray-50 py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Popular Team Picker Uses</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                            { icon: "⚽", title: "Sports Team Picker", desc: "Random team generator for soccer, basketball, volleyball, and pickup games" },
                            { icon: "🎓", title: "Classroom Group Maker", desc: "Teachers use our wheel of names for fair student group projects and activities" },
                            { icon: "🎮", title: "Gaming Squad Randomizer", desc: "Esports and gaming teams love our random picker for fair team formation" },
                            { icon: "💼", title: "Work Team Builder", desc: "Office managers use our team randomizer for workshops and project groups" },
                            { icon: "🎪", title: "Event Team Selector", desc: "Conference and event organizers trust our spinner wheel for breakout sessions" },
                            { icon: "🏃", title: "PE Class Divider", desc: "Physical education teachers use our random group generator for fair teams" }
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

            {/* Team Selection Tips Section */}
            <section className="bg-white py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Team Formation Best Practices</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 p-5 rounded-xl border-2 border-blue-200">
                            <h3 className="font-bold text-gray-900 mb-2">🎯 Pre-Selection Tips</h3>
                            <p className="text-gray-700 text-sm leading-relaxed mb-3">
                                For balanced teams in sports or skill-based activities, consider using our random picker wheel to assign team captains first, then let captains alternate picks. This combines randomness with strategy!
                            </p>
                            <p className="text-gray-700 text-sm leading-relaxed">
                                For fully random teams, simply add all names to the wheel of names and spin repeatedly, assigning each result to teams in rotation.
                            </p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 p-5 rounded-xl border-2 border-purple-200">
                            <h3 className="font-bold text-gray-900 mb-2">⚖️ Ensuring Fair Distribution</h3>
                            <p className="text-gray-700 text-sm leading-relaxed mb-3">
                                Our random group generator uses cryptographic RNG to ensure every person has an equal chance of being assigned to any team. Show the spin the wheel process to all participants for full transparency.
                            </p>
                            <p className="text-gray-700 text-sm leading-relaxed">
                                For odd numbers, our team picker automatically handles the extra player fairly through random assignment.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Benefits of Our Team Picker Section */}
            <section className="bg-gray-50 py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Why Use Our Random Team Generator?</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">⚖️ Conflict-Free Selection</h3>
                            <p className="text-sm text-gray-700">Eliminate selection bias and the &ldquo;last person picked&rdquo; awkwardness. Our team picker delivers fair, random results every time.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">⚡ Speed Up Your Activity</h3>
                            <p className="text-sm text-gray-700">Create balanced teams in seconds, whether for a classroom project, a corporate workshop, or a pickup sports game.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">🔗 Easy Link Sharing</h3>
                            <p className="text-sm text-gray-700">Save your team lists and share the selection link with all participants so they can see the random process for themselves.</p>
                        </div>
                    </div>
                </div>
            </section>


            {/* FAQ Section */}
            <section className="bg-white py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Team Picker FAQs</h2>
                    <div className="space-y-4">
                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">How does the random team generator ensure fairness?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Our team picker wheel uses a cryptographically secure random number generator (RNG) to ensure every person has an equal chance of being assigned to any team. Our randomizer provides transparent, verifiable results.
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">Can I use this as a wheel of names for classroom teams?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Absolutely! Teachers love using our random group generator and name spinner for fair classroom team formation. It works perfectly as a student selector, participation randomizer, or group project team picker. The visual spinning wheel keeps students engaged while ensuring fairness.
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">How is this different from other team pickers?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Our random team picker offers smart team balancing, handles odd numbers automatically, includes a random color generator for team identification, and provides shareable results. Our spinner wheel is also more secure with cryptographic RNG for truly fair team formation.
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">Can I save my team picker results?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Yes! Our random picker wheel lets you save and share team assignments. Perfect for sending team lists to participants via email, posting to social media, or documenting fair team selection for sports leagues, classroom activities, or corporate events.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Classroom & Team Building Resources */}
            <section className="bg-gray-50 py-12 lg:py-16 border-t border-gray-200">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-4 mb-2 text-center">
                        Classroom & Team Building Resources
                    </h2>
                    <p className="text-gray-600 text-sm md:text-base text-center max-w-2xl mx-auto mb-8">
                        Learn how educators and team leaders use randomized wheels for fairness, active participation, and memorable group activities.
                    </p>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Link href="/blog/wheel-of-fortune-classroom" className="bg-white p-5 rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:shadow-md transition-all group">
                            <span className="text-2xl mb-2 block">🎓</span>
                            <h3 className="font-bold text-gray-900 text-base mb-1 group-hover:text-blue-600 transition-colors">15 Classroom Wheel Games</h3>
                            <p className="text-xs text-gray-600 line-clamp-3">Wheel of Fortune-style activities for vocabulary, math facts, and student participation.</p>
                        </Link>
                        <Link href="/blog/random-name-picker-for-teachers" className="bg-white p-5 rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:shadow-md transition-all group">
                            <span className="text-2xl mb-2 block">📋</span>
                            <h3 className="font-bold text-gray-900 text-base mb-1 group-hover:text-blue-600 transition-colors">Name Pickers for Teachers</h3>
                            <p className="text-xs text-gray-600 line-clamp-3">Why randomized cold-calling increases classroom engagement by 30-50% with zero favoritism.</p>
                        </Link>
                        <Link href="/blog/best-team-building-activities" className="bg-white p-5 rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:shadow-md transition-all group">
                            <span className="text-2xl mb-2 block">🤝</span>
                            <h3 className="font-bold text-gray-900 text-base mb-1 group-hover:text-blue-600 transition-colors">Team Building Activities</h3>
                            <p className="text-xs text-gray-600 line-clamp-3">High-energy team building games for corporate workshops, classrooms, and sports squads.</p>
                        </Link>
                        <Link href="/blog/virtual-team-building-ideas" className="bg-white p-5 rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:shadow-md transition-all group">
                            <span className="text-2xl mb-2 block">💻</span>
                            <h3 className="font-bold text-gray-900 text-base mb-1 group-hover:text-blue-600 transition-colors">Virtual Team Games</h3>
                            <p className="text-xs text-gray-600 line-clamp-3">Engaging remote icebreakers and online team randomizer ideas for Zoom and Slack teams.</p>
                        </Link>
                    </div>
                    <div className="mt-8 pt-6 border-t border-gray-200 text-center">
                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-3">
                            Sports &amp; Group Wheel Generators
                        </p>
                        <div className="flex flex-wrap justify-center gap-2 text-xs">
                            <Link href="/random-group-generator" className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium">Classroom Group Maker</Link>
                            <Link href="/random-football-team-generator" className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium">Random Football Team Generator</Link>
                            <Link href="/premier-league-team-wheel" className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium">Premier League Wheel</Link>
                            <Link href="/random-football-player-picker" className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium">Football Player Picker</Link>
                            <Link href="/football-career-mode-challenge-wheel" className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium">Career Mode Challenge</Link>
                            <Link href="/cricket-team-picker" className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium">Cricket Team Picker</Link>
                            <Link href="/ipl-team-wheel" className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium">IPL Team Wheel</Link>
                            <Link href="/football-club-picker" className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium">Football Club Picker</Link>
                            <Link href="/nba-team-wheel" className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium">NBA Team Wheel</Link>
                            <Link href="/nfl-team-wheel" className="px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium">NFL Team Wheel</Link>
                            <Link href="/generador-de-equipos" hrefLang="es" className="px-3.5 py-1.5 bg-amber-50 border border-amber-200 rounded-full text-amber-800 hover:bg-amber-100 font-semibold">🇪🇸 Generador de Equipos (ES)</Link>
                        </div>
                    </div>
                </div>
            </section>

            <CallToAction />

        </>
    );
}


