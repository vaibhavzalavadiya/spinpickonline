import { Metadata } from "next";
import { WheelPageTemplate } from "@/components/WheelPageTemplate";
import { FiEdit, FiSettings, FiRotateCw, FiShare2, FiArrowRight } from "react-icons/fi";
import { CallToAction } from "@/components/CallToAction";
import Link from "next/link";
import { generateFAQSchema, generateWebApplicationSchema, generateBreadcrumbSchema, generateHowToSchema, generateMetadata, TOOL_HREFLANG } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata: Metadata = generateMetadata({
    title: "Random Name Picker – Free Name Wheel Spinner | SpinPickOnline",
    description: "Pick a random name from your list instantly. Free name picker wheel for teachers, raffles, and contests. Add unlimited names, spin, get winner. No signup needed.",
    canonical: "/name-picker",
    languages: TOOL_HREFLANG.namePicker,
});


// Default name entries
const NAME_ENTRIES = [
    { id: "1", label: "Alice", color: "#3b82f6" },
    { id: "2", label: "Bob", color: "#ef4444" },
    { id: "3", label: "Charlie", color: "#22c55e" },
    { id: "4", label: "Diana", color: "#f59e0b" },
    { id: "5", label: "Eve", color: "#8b5cf6" },
];

export default function NamePickerPage() {
    // Generate schemas for SEO
    const webAppSchema = generateWebApplicationSchema();
    const faqSchema = generateFAQSchema([
        {
            question: "Is this name picker truly random?",
            answer: "Yes! Our random name picker uses a cryptographically secure random number generator (RNG), making it far more reliable than basic spinner wheel tools. Every name has an equal chance of being selected."
        },
        {
            question: "Can I use this as a wheel of names for my classroom?",
            answer: "Absolutely! Teachers love using our name spinner and wheel of names for fair student selection. It works perfectly as a classroom random picker, participation spinner, or question randomizer. The visual spinning wheel keeps students engaged!"
        },
        {
            question: "How is this different from other picker wheels?",
            answer: "We offer unlimited entries, custom random color generator, mobile optimization, and shareable links. Our randomizer is also more secure with cryptographic RNG for truly fair selection!"
        },
        {
            question: "Can I use this for giveaways and contests?",
            answer: "Yes! Our random picker wheel is perfect for transparent giveaway selection. Use it as a name picker for Instagram contests, YouTube giveaways, or any random name generator needs. The wheel spinner builds excitement and trust with your audience!"
        },
        {
            question: "Can I save my list of names for later?",
            answer: "Yes! Your wheel of names entries are saved automatically in your browser. You can also generate a shareable link to save and share your custom name picker configuration. Perfect for teachers who need the same student list repeatedly!"
        },
        {
            question: "Does the name picker work on mobile phones?",
            answer: "Absolutely! Our random name picker is fully responsive and touch-friendly. The spin wheel works perfectly on phones and tablets with smooth animations. No app download needed - just open the website and start spinning!"
        }
    ]);

    const breadcrumbSchema = generateBreadcrumbSchema([
        { name: "Home", item: SITE_CONFIG.url },
        { name: "Name Picker", item: `${SITE_CONFIG.url}/name-picker` },
    ]);
    const howToSchema = generateHowToSchema({
        name: "How to Use the Random Name Picker",
        description: "Pick a random name from your list instantly using our free name wheel spinner.",
        steps: [
            { name: "Enter Names", text: "Type or paste your list of names into the entry panel.", position: 1 },
            { name: "Spin the Wheel", text: "Click the Spin button to randomly select a name.", position: 2 },
            { name: "Get Your Winner", text: "The selected name is highlighted. You can remove it or spin again.", position: 3 },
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
            <WheelPageTemplate
                title="Random Name Picker"
                h1="Wheel of Names - Random Name Picker"
                description="Enter your names and spin the wheel to pick a fair, random winner in seconds."
                ctaText="Pick a Name Now"
                defaultEntries={NAME_ENTRIES}
                storageKey="namePickerWheelState"
                benefits={[
                    "100% Fair & Random",
                    "Unlimited Names",
                    "Nice Visual Animations",
                    "Confetti Celebration",
                    "Works on Mobile",
                    "Instant Re-spin"
                ]}
                useCases={[
                    "Classroom Participation",
                    "Raffle Drawings",
                    "Job Assignments",
                    "Secret Santa Pairs",
                    "Winner Selection",
                    "Volunteer Picking"
                ]}
                shareTargetPath="/name-picker"
                toolType="name_picker"
            />

            {/* What is Section */}
            <section className="bg-white pb-10 lg:pb-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">What is a Random Name Picker Wheel?</h2>
                    <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed space-y-4 md:text-base text-sm">
                        <p>
                            A random name picker (also known as a name spinner, wheel of names, or name wheel) is a digital tool that uses a random number generator (RNG) to fairly select one name from a list. Unlike manual selection or basic Google spinner tools, our random picker wheel provides a transparent, engaging, and cryptographically secure way to choose names for any purpose.
                        </p>
                        <p>
                            Whether you need a name picker for classroom activities, a randomizer for giveaway winners, or a spinning wheel for team selection, our free tool handles it all. It works as a versatile decision wheel, spinner wheel, and random selector - perfect for teachers, event organizers, and anyone who needs fair, unbiased random selection.
                        </p>
                    </div>
                </div>
            </section>

            {/* How to Use Section */}
            <section className="bg-gray-50 py-10 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">How to Use Our Name Picker Spinner</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-linear-to-br from-blue-50 to-blue-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-blue-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiEdit />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Enter Names</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Add names to your wheel of names - perfect for creating a custom random name generator or name spinner wheel. Enter student names, participant names, or any list you need to randomize.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-linear-to-br from-purple-50 to-purple-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-purple-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-purple-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiSettings />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Customize Your Spinner</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Use our random color generator to assign unique colors or choose your own. Make your picker wheel visually appealing for presentations or streaming.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-linear-to-br from-green-50 to-green-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-green-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiRotateCw />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Spin the Wheel</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Click to spin the wheel and watch our RNG randomizer select a winner! The spinning wheel animation builds excitement while our cryptographic algorithm ensures fairness.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-linear-to-br from-pink-50 to-pink-100/50 md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-pink-200">
                            <div className="flex items-start gap-4 sm:flex-row flex-col">
                                <div className="flex-shrink-0 w-12 h-12 bg-pink-600 text-white rounded-full flex items-center justify-center text-xl">
                                    <FiShare2 />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Share Results</h3>
                                    <p className="text-gray-700 leading-relaxed md:text-base text-sm">Share your random picker results instantly. Perfect for Instagram giveaways, YouTube contests, or classroom transparency.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Choose Section */}
            <section className="bg-white py-10 lg:py-16">
                <div className="container mx-auto px-4">
                    <div className="bg-linear-to-br from-gray-50 to-blue-50 md:p-6 lg:p-10 p-4 lg:rounded-2xl rounded-xl">
                        <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Why Choose Our Random Name Picker?</h2>
                        <div className="grid sm:grid-cols-2 md:gap-6 gap-4">
                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Unlimited Names & Features</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">We offer unlimited names, custom colors, and shareable links for your wheel spinner with no restrictions.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Cryptographic RNG</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">Our random number generator uses cryptographic algorithms - more secure than basic randomizer tools or simple roulette wheels.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Multi-Purpose Tool</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">Works as a decision wheel, yes or no wheel, team picker, random word generator, or any custom spin wheel you need!</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="text-2xl sm:block hidden">✅</div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">100% Free Forever</h3>
                                    <p className="text-gray-700 text-sm leading-relaxed">Free random name picker, unlimited spins, no signup. Better than paid alternatives or limited free trials!</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Popular Use Cases Section */}
            <section className="bg-gray-50 py-10 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Popular Uses for Name Picker Wheels</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                            { icon: "🎓", title: "Classroom Name Picker", desc: "Teachers use our random name spinner for fair student selection and participation" },
                            { icon: "🎁", title: "Giveaway Randomizer", desc: "Instagram & YouTube creators trust our picker wheel for transparent contest winners" },
                            { icon: "👥", title: "Team Random Picker", desc: "Perfect random group generator for sports teams and work projects" },
                            { icon: "🎯", title: "Decision Maker", desc: "Use as a yes or no wheel or decision randomizer for quick choices" },
                            { icon: "🎪", title: "Event Name Wheel", desc: "Raffle drawings, prize wheels, and game show spinner needs" },
                            { icon: "💼", title: "Work Name Selector", desc: "Random assignment of tasks, presentations, or volunteer roles" }
                        ].map((item, idx) => (
                            <div key={idx} className="bg-white md:p-5 p-4 rounded-xl border-2 border-gray-200">
                                <div className="text-3xl mb-3">{item.icon}</div>
                                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Related Tools Section */}
            <section className="bg-white py-10 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Related Picker Tools</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <Link href="/classroom-activities" className="group bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border-2 border-green-200 hover:border-green-400 hover:shadow-lg transition-all">
                            <h3 className="font-bold text-gray-900 mb-2 group-hover:text-green-600">🎓 Classroom Activities</h3>
                            <p className="text-sm text-gray-600 mb-2">Perfect name picker for teachers and classroom random selection.</p>
                            <span className="text-sm font-semibold text-green-600 inline-flex items-center gap-1">Learn more <FiArrowRight className="text-xs" /></span>
                        </Link>
                        <Link href="/giveaway-winner" className="group bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-xl border-2 border-pink-200 hover:border-pink-400 hover:shadow-lg transition-all">
                            <h3 className="font-bold text-gray-900 mb-2 group-hover:text-pink-600">🎁 Giveaway Winner</h3>
                            <p className="text-sm text-gray-600 mb-2">Pick random winners for Instagram, YouTube, and social media contests.</p>
                            <span className="text-sm font-semibold text-pink-600 inline-flex items-center gap-1">Learn more <FiArrowRight className="text-xs" /></span>
                        </Link>
                        <Link href="/spin-wheel-for-giveaway" className="group bg-gradient-to-br from-rose-50 to-rose-100 p-4 rounded-xl border-2 border-rose-200 hover:border-rose-400 hover:shadow-lg transition-all">
                            <h3 className="font-bold text-gray-900 mb-2 group-hover:text-rose-600">🎯 Giveaway Wheel</h3>
                            <p className="text-sm text-gray-600 mb-2">Spin wheel built specifically for transparent giveaways.</p>
                            <span className="text-sm font-semibold text-rose-600 inline-flex items-center gap-1">Learn more <FiArrowRight className="text-xs" /></span>
                        </Link>
                        <Link href="/team-picker" className="group bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border-2 border-blue-200 hover:border-blue-400 hover:shadow-lg transition-all">
                            <h3 className="font-bold text-gray-900 mb-2 group-hover:text-blue-600">👥 Team Picker</h3>
                            <p className="text-sm text-gray-600 mb-2">Random team generator for sports, work, and group activities.</p>
                            <span className="text-sm font-semibold text-blue-600 inline-flex items-center gap-1">Learn more <FiArrowRight className="text-xs" /></span>
                        </Link>
                        <Link href="/yes-no-wheel" className="group bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border-2 border-purple-200 hover:border-purple-400 hover:shadow-lg transition-all">
                            <h3 className="font-bold text-gray-900 mb-2 group-hover:text-purple-600">✅ Yes/No Wheel</h3>
                            <p className="text-sm text-gray-600 mb-2">Quick yes or no decisions with fair 50/50 random selection.</p>
                            <span className="text-sm font-semibold text-purple-600 inline-flex items-center gap-1">Learn more <FiArrowRight className="text-xs" /></span>
                        </Link>
                        <Link href="/guides/how-to-use-random-picker-wheel" className="group bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-xl border-2 border-amber-200 hover:border-amber-400 hover:shadow-lg transition-all">
                            <h3 className="font-bold text-gray-900 mb-2 group-hover:text-amber-600">📖 How to Use Guide</h3>
                            <p className="text-sm text-gray-600 mb-2">Step-by-step guide with screenshots and tips for using the picker wheel.</p>
                            <span className="text-sm font-semibold text-amber-600 inline-flex items-center gap-1">Read guide <FiArrowRight className="text-xs" /></span>
                        </Link>
                    </div>
                    <div className="mt-6 pt-5 border-t border-gray-200 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-gray-700 mr-1">Holiday &amp; Sports Pickers:</span>
                        <Link href="/secret-santa-name-picker" className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-red-50 hover:text-red-700 text-gray-700 font-medium">Secret Santa Name Picker</Link>
                        <Link href="/christmas-gift-exchange-wheel" className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 text-gray-700 font-medium">Christmas Gift Exchange</Link>
                        <Link href="/christmas-party-challenge-wheel" className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 text-gray-700 font-medium">Christmas Party Wheel</Link>
                        <Link href="/new-year-resolution-wheel" className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-indigo-50 hover:text-indigo-700 text-gray-700 font-medium">New Year Resolution Wheel</Link>
                        <Link href="/random-football-player-picker" className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-blue-50 hover:text-blue-700 text-gray-700 font-medium">Football Player Picker</Link>
                        <Link href="/ruleta-de-nombres" hrefLang="es" className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold">🇪🇸 Ruleta de Nombres (ES)</Link>
                    </div>
                </div>
            </section>

            {/* Best Practices Section */}
            <section className="bg-gray-50 py-10 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Best Practices for Random Name Selection</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                            <div className="text-2xl mb-2">📋</div>
                            <h3 className="font-bold text-gray-900 mb-2">Prepare Your List</h3>
                            <p className="text-sm text-gray-600">Double-check all names are spelled correctly before spinning. Our wheel of names saves your entries automatically for easy reuse.</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                            <div className="text-2xl mb-2">🔄</div>
                            <h3 className="font-bold text-gray-900 mb-2">Remove After Selection</h3>
                            <p className="text-sm text-gray-600">For fair rotation, remove selected names from the random picker. This ensures everyone gets a turn before repeats.</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                            <div className="text-2xl mb-2">🎨</div>
                            <h3 className="font-bold text-gray-900 mb-2">Use Color Coding</h3>
                            <p className="text-sm text-gray-600">Assign team colors using our random color generator. Great for visual organization in classrooms and events!</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                            <div className="text-2xl mb-2">📱</div>
                            <h3 className="font-bold text-gray-900 mb-2">Display on Big Screen</h3>
                            <p className="text-sm text-gray-600">Project the name spinner on your classroom Smartboard or TV for maximum engagement and transparency.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Use Our Name Picker Section */}
            <section className="bg-white py-10 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Why Use Our Random Name Picker?</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">🎈 Engaging & Fun</h3>
                            <p className="text-sm text-gray-700">The spinning wheel animation creates suspense and excitement, making name selection a highlight of your activity or event.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">⚖️ Transparent Fairness</h3>
                            <p className="text-sm text-gray-700">Every participant sees the wheel spin and land on a result. Our cryptographic RNG ensures the pick is 100% unbiased.</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-2">📱 Accessible Anywhere</h3>
                            <p className="text-sm text-gray-700">No need for physical tools or accounts. Access our name spinner from any phone, tablet, or classroom Smartboard.</p>
                        </div>
                    </div>
                </div>
            </section>


            {/* FAQ Section */}
            <section className="bg-white py-10 lg:py-16">
                <div className="container mx-auto px-4">
                    <h2 className="md:text-3xl text-xl font-bold text-gray-900 md:mb-6 mb-4">Name Picker FAQs</h2>
                    <div className="space-y-4">
                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">Is this name picker truly random?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Yes! Our random name picker uses a cryptographically secure random number generator (RNG), making it far more reliable than basic spinner wheel tools. Every name has an equal chance of being selected.
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">Can I use this as a wheel of names for my classroom?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Absolutely! Teachers love using our name spinner and wheel of names for fair student selection. It works perfectly as a classroom random picker, participation spinner, or question randomizer. The visual spinning wheel keeps students engaged!
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">How is this different from other picker wheels?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                We offer unlimited entries, custom random color generator, mobile optimization, and shareable links. Our randomizer is also more secure with cryptographic RNG for truly fair selection!
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">Can I use this for giveaways and contests?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Yes! Our random picker wheel is perfect for transparent giveaway selection. Use it as a name picker for Instagram contests, YouTube giveaways, or any random name generator needs. The wheel spinner builds excitement and trust with your audience!
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">Can I save my list of names for later?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Yes! Your wheel of names entries are saved automatically in your browser. You can also generate a shareable link to save and share your custom name picker configuration. Perfect for teachers who need the same student list repeatedly!
                            </p>
                        </div>

                        <div className="bg-white md:p-6 md:rounded-xl p-4 rounded-lg border-2 border-gray-200">
                            <h3 className="sm:text-xl text-lg font-semibold text-gray-900 sm:mb-3 mb-2">Does the name picker work on mobile phones?</h3>
                            <p className="text-gray-700 leading-relaxed md:text-base text-sm">
                                Absolutely! Our random name picker is fully responsive and touch-friendly. The spin wheel works perfectly on phones and tablets with smooth animations. No app download needed - just open the website and start spinning!
                            </p>
                        </div>
                    </div>
                </div>
            </section>
            <CallToAction />
        </>
    );
}

