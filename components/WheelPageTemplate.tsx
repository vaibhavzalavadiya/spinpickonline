import Link from "next/link";
import HomeWheel, { WheelPresetMode } from "@/components/HomeWheel";
import WheelThumbnailSvg from "@/components/wheel/WheelThumbnailSvg";
import { WheelEntry } from "@/lib/types";
import { FiArrowUp } from "react-icons/fi";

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
    <div className="min-h-screen bg-[#F7F8FC]">
      {/* Interactive Wheel Workspace */}
      {showWheel && (
        <section id="try-wheel" className="pb-6 lg:pb-12 pt-2.5 sm:pt-6 lg:pt-7 bg-[#F7F8FC]">
          <div className="container mx-auto px-3 sm:px-4">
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
              titleSlot={
                <div>
                  <h1 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#10132E] leading-tight">
                    {h1}
                  </h1>
                  <p className="text-[11px] sm:text-xs lg:text-sm text-[#59627B] mt-0.5 leading-snug max-w-2xl">
                    {description}
                  </p>
                </div>
              }
            />
          </div>
        </section>
      )}

      {/* Back to Wheel + Try Another Wheel */}
      <section className="bg-white border-y border-[#E4E8F2] py-6 sm:py-8">
        <div className="container mx-auto px-4 !max-w-4xl">
          <div className="flex justify-center mb-5 sm:mb-6">
            <a
              href="#try-wheel"
              className="min-h-[40px] px-5 py-2 rounded-full border border-[#245BFF]/30 bg-white hover:bg-[#245BFF]/5 text-xs sm:text-sm font-semibold text-[#245BFF] inline-flex items-center justify-center gap-2 shadow-2xs transition-colors"
            >
              <span>Back to wheel</span>
              <FiArrowUp className="w-4 h-4 shrink-0" />
            </a>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-[#10132E] mb-4">Try another wheel</h2>
          <div className="grid grid-cols-3 gap-3 sm:gap-5">
            <Link
              href="/name-picker"
              className="group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 hover:bg-white hover:border-[#245BFF]/50 transition-all"
            >
              <WheelThumbnailSvg
                colors={["#245BFF", "#8B2CFF", "#10B981", "#F59E0B", "#EF4444"]}
                size={48}
                className="group-hover:scale-105 transition-transform"
              />
              <span className="mt-2 text-xs sm:text-sm font-semibold text-[#10132E] group-hover:text-[#245BFF]">
                Name picker
              </span>
            </Link>
            <Link
              href="/yes-no-wheel"
              className="group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 hover:bg-white hover:border-[#245BFF]/50 transition-all"
            >
              <WheelThumbnailSvg
                colors={["#10B981", "#EF4444", "#10B981", "#EF4444"]}
                size={48}
                className="group-hover:scale-105 transition-transform"
              />
              <span className="mt-2 text-xs sm:text-sm font-semibold text-[#10132E] group-hover:text-[#245BFF]">
                Yes or No
              </span>
            </Link>
            <Link
              href="/team-picker"
              className="group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border border-[#E4E8F2] bg-[#F7F8FC]/60 hover:bg-white hover:border-[#245BFF]/50 transition-all"
            >
              <WheelThumbnailSvg
                colors={["#245BFF", "#059669", "#F59E0B", "#8B2CFF"]}
                size={48}
                className="group-hover:scale-105 transition-transform"
              />
              <span className="mt-2 text-xs sm:text-sm font-semibold text-[#10132E] group-hover:text-[#245BFF]">
                Teams
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Key Benefits */}
      {benefits.length > 0 && (
        <section className="py-8 lg:py-12 bg-[#F7F8FC]">
          <div className="container mx-auto px-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[#10132E] mb-5 text-center">
              Why Use Our {title}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-4xl mx-auto">
              {benefits.map((benefit, idx) => (
                <div key={idx} className="flex items-center gap-2.5 bg-white p-3.5 md:p-4 rounded-xl border border-[#E4E8F2]">
                  <span className="text-[#059669] font-bold flex-shrink-0">✓</span>
                  <span className="text-sm text-[#10132E] font-medium">{benefit}</span>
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
            <h2 className="text-xl sm:text-2xl font-bold text-[#10132E] mb-5 text-center">
              Popular Uses
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-4xl mx-auto">
              {useCases.map((useCase, idx) => (
                <div key={idx} className="bg-[#F7F8FC] p-3.5 md:p-4 rounded-xl border border-[#E4E8F2] text-center">
                  <span className="text-sm text-[#10132E] font-medium">{useCase}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Helpful Internal Links */}
      <section className="py-7 bg-[#F7F8FC] border-t border-[#E4E8F2]">
        <div className="container mx-auto px-4 !max-w-4xl text-center">
          <p className="text-xs font-semibold text-[#59627B] uppercase tracking-wider mb-3">
            Related Generators &amp; Teacher Resources
          </p>
          <div className="flex flex-wrap justify-center gap-2 text-xs">
            <Link href="/random-letter-generator" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              Random Letter Generator
            </Link>
            <Link href="/random-number-wheel/1-100" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              1–100 Number Wheel
            </Link>
            <Link href="/flip-a-coin" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              Flip a Coin
            </Link>
            <Link href="/guides/how-to-use-random-picker-wheel" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              How to Use Guide
            </Link>
            <Link href="/blog/wheel-of-fortune-classroom" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              Classroom Review Games
            </Link>
            <Link href="/blog/random-name-picker-for-teachers" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              Teacher Picker Tips
            </Link>
            <Link href="/features" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              All Features
            </Link>
            <Link href="/embed" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              Embed &amp; OBS Overlay
            </Link>
            <Link href="/random-group-generator" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              Classroom Group Maker
            </Link>
            <Link href="/randomizer-wheel" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              Randomizer Wheel
            </Link>
            <Link href="/instagram-giveaway-picker" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              Giveaway Picker
            </Link>
            <Link href="/guides/classroom-engagement-strategies" className="px-3 py-1.5 bg-white border border-[#E4E8F2] rounded-full text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] font-medium transition-colors">
              Classroom Strategies
            </Link>
          </div>
        </div>
      </section>

      {children}
    </div>
  );
}
