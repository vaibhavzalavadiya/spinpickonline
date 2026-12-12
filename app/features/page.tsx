import { Metadata } from "next";
import { generateMetadata as genMeta, generateFAQSchema, generateItemListSchema } from "@/lib/seo";
import { FEATURES, SITE_CONFIG } from "@/lib/constants";
import Link from "next/link";
import { FiDroplet, FiSmartphone, FiLock } from "react-icons/fi";

export const metadata: Metadata = genMeta({
  title: "Features | Random Picker Wheel | SpinPickOnline",
  description: "Discover the features of our free random picker wheel. Customization, mobile-friendly design, shareable wheels, and fair randomization. All features available for free.",
  canonical: "/features",
});

export default function FeaturesPage() {
  // Generate FAQ schema for SEO
  const faqSchema = generateFAQSchema([
    {
      question: "How can I customize the random picker wheel?",
      answer: "Our spinner wheel offers full customization! Change colors for each segment using our random color generator, add custom labels, adjust wheel size, and save your configurations. Perfect for creating branded wheels of names for events or classrooms."
    },
    {
      question: "Does the spin wheel work on mobile devices?",
      answer: "Yes! Our random picker wheel is fully optimized for mobile with a touch-friendly interface. Works perfectly on phones and tablets - no app download needed, just open in your mobile browser and start spinning!"
    },
    {
      question: "Can I share my wheel of names with others?",
      answer: "Absolutely! Generate shareable links for your custom wheels, share directly on social media, or copy results to clipboard. Perfect for Instagram giveaways, YouTube contests, and team activities with live spin results!"
    },
    {
      question: "Is the randomization truly fair and unbiased?",
      answer: "Yes! We use cryptographically secure random number generation (RNG) via the Web Crypto API. This professional-grade randomization ensures every entry has exactly equal probability - no bias, no patterns, completely transparent results."
    }
  ]);

  // Generate ItemList schema — helps AI engines extract our tool index
  const itemListSchema = generateItemListSchema(
    FEATURES.map((f) => ({
      name: f.featureName,
      url: `${SITE_CONFIG.url}/${f.slug}`,
      description: f.featureDescription,
    }))
  );

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white py-10 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <div className="container px-4 mx-auto max-w-6xl">
        {/* Hero Section */}
        <div className="text-center lg:mb-12 mb-6">
          <div className="inline-block bg-linear-to-r from-purple-100 to-blue-100 px-4 py-2 rounded-full mb-4">
            <span className="text-purple-700 font-semibold text-sm">🎯 Powerful Features</span>
          </div>
          <h1 className="text-xl sm:text-4xl lg:text-5xl font-bold text-gray-900 md:mb-6 mb-3">Random Picker Wheel Features</h1>
          <p className="md:text-base text-sm text-gray-600 max-w-5xl mx-auto md:mb-8 mb-5">
            Our free spin the wheel and random picker comes with powerful features including customization, mobile-friendly design, shareable wheels, fair RNG randomization, and more. All features available for free with our wheel of names and spinner wheel tools.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {FEATURES.map((feature, index) => (
            <Link
              key={feature.slug}
              href={`/${feature.slug}`}
              className="block md:p-6 p-4 bg-white rounded-xl shadow-sm border-2 border-gray-200 hover:shadow-xl hover:border-purple-400 transition-all group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-linear-to-br from-purple-100 to-blue-100 rounded-bl-full opacity-50 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative">
                <div className="flex items-center gap-3 mb-3">
                  <div className="sm:w-10 sm:h-10 w-8 h-8 bg-linear-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors">{feature.featureName}</h2>
                </div>
                <p className="text-sm text-gray-600 md:mb-4 mb-2 leading-relaxed">{feature.featureDescription}</p>
                <ul className="space-y-2">
                  {feature.benefits.slice(0, 3).map((benefit, idx) => (
                    <li key={idx} className="text-sm text-gray-700 flex items-start">
                      <span className="text-purple-600 mr-2 font-bold">✓</span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Link>
          ))}
        </div>

        {/* What Sets Us Apart Section */}
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl shadow-lg border-2 border-blue-200 md:p-8 p-4 lg:p-12 mb-12">
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-6 text-center">What Sets Our Random Picker Apart</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <div className="text-2xl mb-2">🔐</div>
              <h3 className="font-bold text-gray-900 mb-2">Cryptographic RNG</h3>
              <p className="text-sm text-gray-600">Unlike basic Math.random() functions, our random number generator uses Web Crypto API for truly unpredictable results.</p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <div className="text-2xl mb-2">∞</div>
              <h3 className="font-bold text-gray-900 mb-2">Unlimited Everything</h3>
              <p className="text-sm text-gray-600">No caps on entries, spins, or features. Our randomizer supports unlimited options, unlimited customization, and unlimited use.</p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <div className="text-2xl mb-2">🚀</div>
              <h3 className="font-bold text-gray-900 mb-2">Zero Latency</h3>
              <p className="text-sm text-gray-600">All spinner wheel calculations happen locally in your browser. No server round-trips means instant, responsive spinning!</p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <div className="text-2xl mb-2">🔗</div>
              <h3 className="font-bold text-gray-900 mb-2">Shareable Wheels</h3>
              <p className="text-sm text-gray-600">Create unique links for your custom random picker wheel. Share with friends, students, or audiences anywhere!</p>
            </div>
          </div>
        </div>


        {/* Why Section */}
        <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 md:p-8 p-4 lg:p-12 mb-12">
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-4 text-center">Why Our Spinner Wheel Stands Out</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="md:w-16 md:h-16 w-10 h-10 bg-linear-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiDroplet className="md:text-3xl text-lg text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Full Customization</h3>
              <p className="text-sm text-gray-600">Customize your wheel of names with colors, text, and themes. Use our random color generator for instant styling.</p>
            </div>
            <div className="text-center">
              <div className="md:w-16 md:h-16 w-10 h-10 bg-linear-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiSmartphone className="md:text-3xl text-lg text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Mobile Optimized</h3>
              <p className="text-sm text-gray-600">Perfect spinner wheel experience on phones, tablets, and desktops. Touch-friendly random picker interface.</p>
            </div>
            <div className="text-center">
              <div className="md:w-16 md:h-16 w-10 h-10 bg-linear-to-br from-pink-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiLock className="md:text-3xl text-lg text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Secure RNG</h3>
              <p className="text-sm text-gray-600">Cryptographic random number generator ensures fair results for your decision wheel and name picker.</p>
            </div>
          </div>
        </div>

        {/* Complete Tools & Generators Directory (Boosts Internal Crawl Depth) */}
        <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 md:p-8 p-4 lg:p-10 mb-12">
          <div className="text-center mb-6">
            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
              All Interactive Pickers, Generators &amp; Embed Tools
            </h2>
            <p className="text-sm text-gray-600 max-w-2xl mx-auto">
              Every SpinPickOnline tool runs locally in your browser using cryptographic RNG (<code className="font-mono text-xs bg-gray-100 px-1 rounded">crypto.getRandomValues</code>) with zero signup required.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
            {[
              { href: "/wheel", title: "Full Custom Wheel Creator", desc: "Weighted slices (1x–5x), paste lists, save wheels & shareable links." },
              { href: "/embed", title: "Iframe Embed & OBS Overlay", desc: "Chrome-free transparent spinner for websites, Notion & Twitch/OBS." },
              { href: "/shareable-wheels", title: "Shareable Wheel Links", desc: "Create permanent read-only share links for classrooms & giveaways." },
              { href: "/team-picker", title: "Random Team Picker", desc: "Split rosters into balanced groups with one-click copy & CSV export." },
              { href: "/random-group-generator", title: "Classroom Group Generator", desc: "Fair FERPA-friendly student group maker for teachers." },
              { href: "/randomizer-wheel", title: "Universal Randomizer Wheel", desc: "Spin custom lists, words, challenges, or tabletop game prompts." },
              { href: "/instagram-giveaway-picker", title: "Instagram Giveaway Picker", desc: "Transparent giveaway winner selector built for live screen recording." },
              { href: "/random-letter-generator", title: "Random Letter Generator", desc: "A–Z, Vowels & Consonants wheel modes for word games & teaching." },
              { href: "/random-number-wheel/1-100", title: "1–100 Number Wheel", desc: "Quick 1–10, 1–20, 1–50 & 1–100 raffle and bingo number spinners." },
              { href: "/flip-a-coin", title: "3D Coin Flip Simulator", desc: "Flip 1–5 coins at once with custom labels and streak odds." },
              { href: "/dice-roller", title: "Online Polyhedral Dice Roller", desc: "Roll D4, D6, D8, D10, D12, D20 & D100 dice with instant totals." },
              { href: "/spin-the-bottle", title: "Virtual Spin the Bottle", desc: "Interactive party bottle spinner with multiplayer turn tracking." },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="p-4 rounded-xl border border-gray-200 hover:border-blue-400 hover:bg-blue-50/40 transition-all group"
              >
                <div className="font-bold text-gray-900 group-hover:text-blue-700 mb-1">{tool.title} →</div>
                <p className="text-xs text-gray-600 leading-relaxed">{tool.desc}</p>
              </Link>
            ))}
          </div>
          <div className="mt-6 pt-5 border-t border-gray-100 flex flex-wrap justify-center gap-2 text-xs">
            <Link href="/random-number-wheel/1-20" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium">1–20 Number Wheel</Link>
            <Link href="/random-number-wheel/1-50" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium">1–50 Number Wheel</Link>
            <Link href="/guides/classroom-engagement-strategies" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium">Classroom Engagement Guide</Link>
            <Link href="/guides/fair-random-selection" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium">Fair Random Selection Guide</Link>
            <Link href="/guides/giveaway-rules-template" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium">Giveaway Rules Template</Link>
            <Link href="/blog/wheel-of-fortune-classroom" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium">Classroom Wheel Games</Link>
            <Link href="/blog/random-name-picker-for-teachers" className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium">Teacher Name Picker Tips</Link>
            <Link href="/random-football-team-generator" className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-medium">Random Football Team Generator</Link>
            <Link href="/premier-league-team-wheel" className="px-3 py-1.5 rounded-full bg-purple-50 text-purple-800 hover:bg-purple-100 font-medium">Premier League Team Wheel</Link>
            <Link href="/random-football-player-picker" className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-800 hover:bg-blue-100 font-medium">Random Football Player Picker</Link>
            <Link href="/football-career-mode-challenge-wheel" className="px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-800 hover:bg-indigo-100 font-medium">Career Mode Challenge Wheel</Link>
            <Link href="/christmas-gift-exchange-wheel" className="px-3 py-1.5 rounded-full bg-red-50 text-red-800 hover:bg-red-100 font-medium">Christmas Gift Exchange Wheel</Link>
            <Link href="/secret-santa-name-picker" className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-medium">Secret Santa Name Picker</Link>
            <Link href="/christmas-party-challenge-wheel" className="px-3 py-1.5 rounded-full bg-red-50 text-red-800 hover:bg-red-100 font-medium">Christmas Party Challenge Wheel</Link>
            <Link href="/new-year-resolution-wheel" className="px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-800 hover:bg-indigo-100 font-medium">New Year Resolution Wheel</Link>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-12 mb-8">
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-6 text-center">Random Picker Wheel Features FAQ</h2>
          <div className="grid md:grid-cols-2 gap-4 max-w-5xl mx-auto">
            <details className="group bg-white rounded-xl p-4 md:p-5 shadow-sm border-2 border-gray-200 hover:border-purple-300 transition-all">
              <summary className="flex items-center gap-3 cursor-pointer list-none">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500 text-white text-xs font-bold flex items-center justify-center">Q</span>
                <span className="text-sm md:text-base font-bold text-gray-900 flex-1">How can I customize the random picker wheel?</span>
                <svg className="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <p className="text-sm text-gray-600 mt-3 ml-9 leading-relaxed">
                Our spinner wheel offers full customization! Change colors for each segment using our random color generator, add custom labels, adjust wheel size, and save your configurations. Perfect for creating branded wheels of names for events or classrooms.
              </p>
            </details>

            <details className="group bg-white rounded-xl p-4 md:p-5 shadow-sm border-2 border-gray-200 hover:border-blue-300 transition-all">
              <summary className="flex items-center gap-3 cursor-pointer list-none">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center">Q</span>
                <span className="text-sm md:text-base font-bold text-gray-900 flex-1">Does the spin wheel work on mobile devices?</span>
                <svg className="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <p className="text-sm text-gray-600 mt-3 ml-9 leading-relaxed">
                Yes! Our random picker wheel is fully optimized for mobile with a touch-friendly interface. Works perfectly on phones and tablets - no app download needed, just open in your mobile browser and start spinning!
              </p>
            </details>

            <details className="group bg-white rounded-xl p-4 md:p-5 shadow-sm border-2 border-gray-200 hover:border-green-300 transition-all">
              <summary className="flex items-center gap-3 cursor-pointer list-none">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500 text-white text-xs font-bold flex items-center justify-center">Q</span>
                <span className="text-sm md:text-base font-bold text-gray-900 flex-1">Can I share my wheel of names with others?</span>
                <svg className="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <p className="text-sm text-gray-600 mt-3 ml-9 leading-relaxed">
                Absolutely! Generate shareable links for your custom wheels, share directly on social media, or copy results to clipboard. Perfect for Instagram giveaways, YouTube contests, and team activities with live spin results!
              </p>
            </details>

            <details className="group bg-white rounded-xl p-4 md:p-5 shadow-sm border-2 border-gray-200 hover:border-pink-300 transition-all">
              <summary className="flex items-center gap-3 cursor-pointer list-none">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-pink-500 text-white text-xs font-bold flex items-center justify-center">Q</span>
                <span className="text-sm md:text-base font-bold text-gray-900 flex-1">Is the randomization truly fair and unbiased?</span>
                <svg className="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <p className="text-sm text-gray-600 mt-3 ml-9 leading-relaxed">
                Yes! We use cryptographically secure random number generation (RNG) via the Web Crypto API. This professional-grade randomization ensures every entry has exactly equal probability - no bias, no patterns, completely transparent results.
              </p>
            </details>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 bg-linear-to-br from-purple-50 to-blue-50 md:p-8 p-4 lg:p-12 rounded-2xl border-2 border-purple-200">
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-4 text-center">All Features, Completely Free</h2>
          <p className="text-gray-700 text-center md:text-base text-sm md:mb-6 mb-4 max-w-3xl mx-auto">
            Enjoy unlimited access to our random picker wheel, wheel spinner, name picker, decision wheel, random name generator, random color generator, random group generator, and yes or no wheel. No signup required, no limits - just free, fair randomization with our spinning wheel and RNG randomizer!
          </p>
          <div className="text-center">
            <Link
              href="/wheel"
              className="inline-block sm:px-8 px-4 sm:py-4 py-2.5 sm:text-base text-sm bg-linear-to-r from-purple-600 to-blue-600 text-white font-bold rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl"
            >
              Try All Features Now - Free Wheel of Names
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

