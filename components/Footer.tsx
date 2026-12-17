import Link from "next/link";
import Image from "next/image";
import { SITE_CONFIG } from "@/lib/constants";
import { LANGUAGE_OPTIONS, POPULAR_TOOLS, RESOURCE_LINKS } from "@/lib/tool-catalog";
import { FiChevronDown, FiGlobe, FiFolder, FiBookOpen } from "react-icons/fi";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const seenToolHrefs = new Set<string>();
  const desktopToolLinks = [
    ...POPULAR_TOOLS,
    { label: "Random Picker Wheel", href: "/random-picker-wheel" },
    { label: "Classroom Activities", href: "/classroom-activities" },
    { label: "Giveaway Winner", href: "/giveaway-winner" },
    { label: "Sports Team Generator", href: "/random-sports-team-generator" },
    { label: "Premier League Wheel", href: "/premier-league-team-wheel" },
    { label: "Football Team Generator", href: "/random-football-team-generator" },
    { label: "Secret Santa Picker", href: "/secret-santa-name-picker" },
    { label: "New Year Resolution Wheel", href: "/new-year-resolution-wheel" },
  ].filter((item) => {
    if (seenToolHrefs.has(item.href)) return false;
    seenToolHrefs.add(item.href);
    return true;
  });

  const desktopSecondaryTools = [
    { label: "Customization", href: "/customization" },
    { label: "Mobile-Friendly", href: "/mobile-friendly" },
    { label: "Shareable Wheels", href: "/shareable-wheels" },
    { label: "Name Spinner", href: "/name-spinner" },
    { label: "All Features", href: "/features" },
    { label: "Embed & OBS Overlay", href: "/embed" },
    { label: "Random Letter Generator", href: "/random-letter-generator" },
    { label: "Number Wheel (1–100)", href: "/random-number-wheel/1-100" },
    { label: "Tournament Draw", href: "/tournament-draw-generator" },
  ].filter((item) => !seenToolHrefs.has(item.href));

  return (
    <footer className="bg-[#F7F8FC] border-t border-[#E4E8F2]">
      <div className="container px-4 mx-auto lg:py-12 py-6">
        {/* Mobile Collapsible Accordions (fast, compact, zero-JS crawlable SEO links) */}
        <div className="md:hidden space-y-2.5 mb-5">
          <details className="group bg-white rounded-2xl border border-[#E4E8F2] overflow-hidden">
            <summary className="min-h-[48px] px-4 py-3 flex items-center justify-between cursor-pointer list-none font-semibold text-sm text-[#10132E]">
              <span className="inline-flex items-center gap-2.5">
                <FiFolder className="w-4 h-4 text-[#59627B]" />
                <span>Tools</span>
              </span>
              <FiChevronDown className="w-4 h-4 text-[#59627B] group-open:rotate-180 transition-transform" />
            </summary>
            <div className="px-4 pb-4 pt-1 border-t border-[#E4E8F2] grid grid-cols-2 gap-x-3 gap-y-2">
              {desktopToolLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-xs font-medium text-[#59627B] hover:text-[#245BFF] py-1 truncate"
                >
                  {item.label}
                </Link>
              ))}
              {desktopSecondaryTools.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-xs font-medium text-[#59627B] hover:text-[#245BFF] py-1 truncate"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </details>

          <details className="group bg-white rounded-2xl border border-[#E4E8F2] overflow-hidden">
            <summary className="min-h-[48px] px-4 py-3 flex items-center justify-between cursor-pointer list-none font-semibold text-sm text-[#10132E]">
              <span className="inline-flex items-center gap-2.5">
                <FiBookOpen className="w-4 h-4 text-[#59627B]" />
                <span>Resources</span>
              </span>
              <FiChevronDown className="w-4 h-4 text-[#59627B] group-open:rotate-180 transition-transform" />
            </summary>
            <div className="px-4 pb-4 pt-1 border-t border-[#E4E8F2] grid grid-cols-2 gap-x-3 gap-y-2">
              {RESOURCE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-xs font-medium text-[#59627B] hover:text-[#245BFF] py-1 truncate"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </details>

          <details className="group bg-white rounded-2xl border border-[#E4E8F2] overflow-hidden">
            <summary className="min-h-[48px] px-4 py-3 flex items-center justify-between cursor-pointer list-none font-semibold text-sm text-[#10132E]">
              <span className="inline-flex items-center gap-2.5">
                <FiGlobe className="w-4 h-4 text-[#59627B]" />
                <span>Languages</span>
              </span>
              <FiChevronDown className="w-4 h-4 text-[#59627B] group-open:rotate-180 transition-transform" />
            </summary>
            <div className="px-4 pb-4 pt-2 border-t border-[#E4E8F2] flex flex-wrap gap-2">
              {LANGUAGE_OPTIONS.map((lang) => (
                <Link
                  key={lang.code}
                  href={lang.href}
                  className="px-3 py-1.5 rounded-lg bg-[#F7F8FC] border border-[#E4E8F2] text-xs font-semibold text-[#10132E] hover:text-[#245BFF]"
                >
                  {lang.nativeLabel}
                </Link>
              ))}
            </div>
          </details>

          <div className="flex items-center justify-center gap-5 pt-2 text-xs font-medium text-[#59627B]">
            <Link href="/privacy-policy" className="hover:text-[#245BFF]">
              Privacy
            </Link>
            <Link href="/terms-of-service" className="hover:text-[#245BFF]">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-[#245BFF]">
              Contact
            </Link>
          </div>

          <div className="pt-2 flex flex-col items-center gap-1.5 text-center">
            <Image
              src="/images/logo.png"
              alt={SITE_CONFIG.name}
              width={145}
              height={20}
              sizes="145px"
              loading="lazy"
              className="w-[145px] h-[20px] object-contain"
            />
            <p className="text-[11px] text-[#59627B]">
              © {CURRENT_YEAR} {SITE_CONFIG.name}
            </p>
          </div>
        </div>

        {/* Desktop 4-Column Footer */}
        <div className="hidden md:block">
          <div className="grid grid-cols-4 gap-8 pb-10">
            <div>
              <div className="mb-3">
                <Image
                  src="/images/logo.png"
                  alt={SITE_CONFIG.name}
                  width={170}
                  height={23}
                  sizes="170px"
                  loading="lazy"
                  className="w-[170px] h-[23px] object-contain"
                />
              </div>
              <p className="text-sm text-[#59627B] leading-relaxed">
                {SITE_CONFIG.description}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold text-[#10132E] mb-3.5 uppercase tracking-wider">
                Popular Tools
              </p>
              <ul className="space-y-2.5">
                {desktopToolLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[#59627B] hover:text-[#245BFF] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold text-[#10132E] mb-3.5 uppercase tracking-wider">
                Features &amp; Generators
              </p>
              <ul className="space-y-2.5">
                {desktopSecondaryTools.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[#59627B] hover:text-[#245BFF] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold text-[#10132E] mb-3.5 uppercase tracking-wider">
                Resources
              </p>
              <ul className="space-y-2.5">
                {RESOURCE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[#59627B] hover:text-[#245BFF] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-[#E4E8F2] pt-6 pb-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#59627B]">
            <span className="font-semibold text-[#10132E] inline-flex items-center gap-1.5">
              <FiGlobe className="w-3.5 h-3.5" /> Languages:
            </span>
            {LANGUAGE_OPTIONS.map((lang) => (
              <Link
                key={lang.code}
                href={lang.href}
                className="hover:text-[#245BFF] transition-colors font-medium"
              >
                {lang.nativeLabel}
              </Link>
            ))}
          </div>

          <div className="border-t border-[#E4E8F2] pt-5 flex justify-between items-center gap-4 text-sm text-[#59627B]">
            <p>© {CURRENT_YEAR} {SITE_CONFIG.name}. Built for fair and instant decisions.</p>
            <div className="flex items-center gap-6 font-medium">
              <Link href="/privacy-policy" className="hover:text-[#245BFF] transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms-of-service" className="hover:text-[#245BFF] transition-colors">
                Terms of Service
              </Link>
              <Link href="/contact" className="hover:text-[#245BFF] transition-colors">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
