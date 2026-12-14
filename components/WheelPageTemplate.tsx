
import Link from "next/link";
import HomeWheel, { WheelPresetMode } from "@/components/HomeWheel";
import { WheelEntry } from "@/lib/types";

interface WheelPageTemplateProps {
    title: string;
    description: string;
    h1: string;
    benefits: string[];
    useCases: string[];
    ctaText?: string;
    showWheel?: boolean;
    defaultEntries?: WheelEntry[];
    storageKey?: string;
    disableStorage?: boolean;
    presetModes?: WheelPresetMode[];
    shareTargetPath?: string;
    showWheelNameInput?: boolean;
    showClearAll?: boolean;
    defaultOpenCustomize?: boolean;
    toolType?: string;
    children?: React.ReactNode;
}

export function WheelPageTemplate({
    title,
    description,
    h1,
    benefits,
    useCases,
    ctaText = "Try It Now",
    showWheel = true,
    defaultEntries,
    storageKey,
    disableStorage,
    presetModes,
    shareTargetPath,
    showWheelNameInput,
    showClearAll,
    defaultOpenCustomize,
    toolType,
    children,
}: WheelPageTemplateProps) {
    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">
            {/* Interactive Wheel Section */}
            {showWheel && (
                <section id="try-wheel" className="pb-10 lg:pb-16 lg:pt-10 sm:pt-8 pt-5 bg-white">
                    <div className="container mx-auto px-4">
                        <div className="text-center lg:mb-12 sm:mb-8 mb-3">
                            <h1 className="text-lg sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1.5 sm:mb-4">{h1}</h1>
                            <p className="text-xs lg:text-base text-gray-600 max-w-2xl mx-auto">{description}</p>
                        </div>
                        <HomeWheel
                            defaultEntries={defaultEntries}
                            storageKey={storageKey}
                            disableStorage={disableStorage}
                            presetModes={presetModes}
                            shareTargetPath={shareTargetPath}
                            showWheelNameInput={showWheelNameInput}
                            showClearAll={showClearAll}
                            defaultOpenCustomize={defaultOpenCustomize}
                            toolType={toolType}
                        />
                    </div>
                </section>
            )}

            {/* Key Benefits */}
            {benefits.length > 0 && (
                <section className="py-8 lg:py-12 bg-gray-50">
                    <div className="container mx-auto px-4">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5 text-center">Why Use Our {title}</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-4xl mx-auto">
                            {benefits.map((benefit, idx) => (
                                <div key={idx} className="flex items-center gap-2 bg-white p-3 md:p-4 rounded-lg border border-gray-200">
                                    <span className="text-green-500 flex-shrink-0">✓</span>
                                    <span className="text-sm md:text-base text-gray-700 font-medium">{benefit}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Use Cases */}
            {useCases.length > 0 && (
                <section className="py-8 lg:py-12 bg-white">
                    <div className="container mx-auto px-4">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5 text-center">Popular Uses</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-4xl mx-auto">
                            {useCases.map((useCase, idx) => (
                                <div key={idx} className="bg-gradient-to-br from-blue-50 to-indigo-50 p-3 md:p-4 rounded-lg border border-blue-200 text-center">
                                    <span className="text-sm md:text-base text-gray-800 font-medium">{useCase}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Helpful Internal Links to Boost Discovery */}
            <section className="py-6 bg-gray-50 border-t border-gray-100">
                <div className="container mx-auto px-4 max-w-4xl text-center">
                    <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-3">
                        Related Generators &amp; Teacher Resources
                    </p>
                    <div className="flex flex-wrap justify-center gap-2 text-xs">
                        <Link href="/random-letter-generator" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            Random Letter Generator
                        </Link>
                        <Link href="/random-number-wheel/1-100" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            1–100 Number Wheel
                        </Link>
                        <Link href="/flip-a-coin" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            Flip a Coin
                        </Link>
                        <Link href="/guides/how-to-use-random-picker-wheel" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            How to Use Guide
                        </Link>
                        <Link href="/blog/wheel-of-fortune-classroom" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            Classroom Review Games
                        </Link>
                        <Link href="/blog/random-name-picker-for-teachers" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            Teacher Picker Tips
                        </Link>
                        <Link href="/features" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            All Features
                        </Link>
                        <Link href="/embed" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            Embed &amp; OBS Overlay
                        </Link>
                        <Link href="/random-group-generator" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            Classroom Group Maker
                        </Link>
                        <Link href="/randomizer-wheel" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            Randomizer Wheel
                        </Link>
                        <Link href="/instagram-giveaway-picker" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            Giveaway Picker
                        </Link>
                        <Link href="/guides/classroom-engagement-strategies" className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-700 hover:border-blue-400 hover:text-blue-700 font-medium transition-colors">
                            Classroom Strategies
                        </Link>
                    </div>
                </div>
            </section>

            {children}
        </div>
    );
}
