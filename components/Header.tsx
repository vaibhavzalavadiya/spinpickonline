"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SITE_CONFIG } from "@/lib/constants";
import {
  POPULAR_TOOLS,
  TOOL_CATALOG,
  TOOL_CATEGORY_GROUPS,
  LANGUAGE_OPTIONS,
  detectLanguageFromPathname,
  ToolCatalogItem,
} from "@/lib/tool-catalog";
import {
  FiMenu,
  FiX,
  FiChevronDown,
  FiChevronRight,
  FiSearch,
  FiGlobe,
  FiHelpCircle,
  FiUsers,
  FiCheckCircle,
  FiGift,
  FiBookOpen,
  FiBookmark,
  FiShare2,
  FiHash,
  FiCalendar,
  FiDisc,
  FiAward,
  FiPlus,
} from "react-icons/fi";
import { IoColorPaletteOutline } from "react-icons/io5";
import dynamic from "next/dynamic";

const SavedWheelsPanel = dynamic(
  () =>
    import("@/components/SavedWheelsPanel").catch(
      () =>
        new Promise<typeof import("@/components/SavedWheelsPanel")>((res) => setTimeout(res, 300)).then(
          () => import("@/components/SavedWheelsPanel")
        )
    ),
  {
    ssr: false,
    loading: () => (
      <span
        aria-hidden="true"
        className="min-w-[40px] min-h-[44px] lg:min-w-[118px] inline-flex items-center justify-center gap-1.5 px-2 lg:px-3 py-2 rounded-xl"
      >
        <FiBookmark className="w-[18px] h-[18px] text-[#10132E]/40 lg:text-[#59627B]/40 shrink-0" />
        <span className="hidden lg:inline text-sm font-semibold text-[#10132E]/40 whitespace-nowrap">
          My wheels
        </span>
      </span>
    ),
  }
);

function renderToolIcon(iconKey: ToolCatalogItem["iconKey"]) {
  switch (iconKey) {
    case "users":
      return <FiUsers className="w-4 h-4 text-[#8B2CFF]" />;
    case "check":
      return <FiCheckCircle className="w-4 h-4 text-[#245BFF]" />;
    case "trophy":
      return <FiAward className="w-4 h-4 text-[#059669]" />;
    case "coin":
      return <FiDisc className="w-4 h-4 text-amber-500" />;
    case "gift":
      return <FiGift className="w-4 h-4 text-pink-600" />;
    case "palette":
      return <IoColorPaletteOutline className="w-4 h-4 text-indigo-600" />;
    case "hash":
      return <FiHash className="w-4 h-4 text-sky-600" />;
    case "calendar":
      return <FiCalendar className="w-4 h-4 text-emerald-600" />;
    case "book":
      return <FiBookOpen className="w-4 h-4 text-blue-600" />;
    case "share":
      return <FiShare2 className="w-4 h-4 text-purple-600" />;
    default:
      return <FiDisc className="w-4 h-4 text-[#245BFF]" />;
  }
}

export default function Header() {
  const pathname = usePathname();
  const activeLang = detectLanguageFromPathname(pathname);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileLanguageOpen, setMobileLanguageOpen] = useState(false);
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const [toolSearch, setToolSearch] = useState("");

  const toolsDropdownRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement>(null);

  const filteredTools = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    if (!q) return [];
    return TOOL_CATALOG.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [toolSearch]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    if (mobileMenuOpen) {
      requestAnimationFrame(() => mobileCloseBtnRef.current?.focus());
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setToolsDropdownOpen(false);
        setLangDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolsDropdownRef.current && !toolsDropdownRef.current.contains(e.target as Node)) {
        setToolsDropdownOpen(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToolsEnter = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setToolsDropdownOpen(true);
  };

  const handleToolsLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => setToolsDropdownOpen(false), 180);
  };

  const closeAllMenus = () => {
    setMobileMenuOpen(false);
    setToolsDropdownOpen(false);
    setLangDropdownOpen(false);
    setToolSearch("");
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[#E4E8F2] bg-white/95 backdrop-blur-md">
        <div className="container mx-auto px-3 sm:px-4">
          <nav
            aria-label="Primary navigation"
            className="h-14 lg:h-16 flex items-center justify-between gap-2 lg:gap-4"
          >
            {/* Left: Brand Logo + Desktop Primary Links */}
            <div className="flex items-center gap-5 xl:gap-7 min-w-0">
              <Link
                href="/"
                onClick={closeAllMenus}
                className="flex items-center shrink-0 rounded-lg"
                aria-label={`${SITE_CONFIG.name} Home`}
              >
                <Image
                  src="/images/logo.png"
                  alt={SITE_CONFIG.name}
                  width={168}
                  height={23}
                  priority
                  sizes="(max-width: 768px) 140px, 168px"
                  className="max-w-[140px] sm:max-w-[158px] lg:max-w-[168px] w-auto h-auto"
                />
              </Link>

              {/* Desktop Navigation Links */}
              <div className="hidden lg:flex items-center gap-1 xl:gap-2">
                {/* Tools Mega Dropdown */}
                <div
                  ref={toolsDropdownRef}
                  className="relative"
                  onMouseEnter={handleToolsEnter}
                  onMouseLeave={handleToolsLeave}
                >
                  <button
                    type="button"
                    onClick={() => setToolsDropdownOpen((v) => !v)}
                    aria-expanded={toolsDropdownOpen}
                    aria-haspopup="true"
                    className={`min-h-[40px] px-3 py-2 rounded-xl flex items-center gap-1 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${toolsDropdownOpen
                      ? "bg-[#F7F8FC] text-[#245BFF]"
                      : "text-[#10132E] hover:text-[#245BFF] hover:bg-[#F7F8FC]"
                      }`}
                  >
                    <span>Tools</span>
                    <FiChevronDown
                      className={`w-4 h-4 transition-transform duration-150 ${toolsDropdownOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {toolsDropdownOpen && (
                    <div className="absolute top-full left-0 pt-2 w-[760px] max-w-[calc(100vw-2rem)] z-50 dropdown-animate">
                      <div className="bg-white rounded-2xl shadow-2xl border border-[#E4E8F2] overflow-hidden">
                        <div className="px-4 py-3 bg-[#F7F8FC] border-b border-[#E4E8F2] flex items-center justify-between gap-3">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#59627B]">
                            All Picker &amp; Decision Tools
                          </span>
                          <Link
                            href="/features"
                            onClick={closeAllMenus}
                            className="text-xs font-semibold text-[#245BFF] hover:underline"
                          >
                            Explore all tools →
                          </Link>
                        </div>

                        <div className="p-4 grid grid-cols-4 gap-4 items-start max-h-[72vh] overflow-y-auto custom-scrollbar">
                          {(
                            [
                              ["giveaways", "seasonal"],
                              ["games"],
                              ["sports"],
                              ["numbers"],
                            ] as const
                          ).map((columnIds, colIdx) => {
                            const colGroups = columnIds
                              .map((id) => TOOL_CATEGORY_GROUPS.find((g) => g.id === id))
                              .filter((g): g is NonNullable<typeof g> => Boolean(g));
                            return (
                              <div key={colIdx} className="space-y-4 min-w-0">
                                {colGroups.map((group) => (
                                  <div key={group.id}>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#59627B] mb-1.5 px-2">
                                      {group.label}
                                    </p>
                                    <ul className="space-y-0.5">
                                      {group.items.map((tool) => (
                                        <li key={tool.href}>
                                          <Link
                                            href={tool.href}
                                            onClick={closeAllMenus}
                                            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${pathname === tool.href
                                              ? "bg-[#245BFF]/10 text-[#245BFF] font-semibold"
                                              : "text-[#10132E] hover:bg-[#F7F8FC] hover:text-[#245BFF]"
                                              }`}
                                          >
                                            <span className="shrink-0">{renderToolIcon(tool.iconKey)}</span>
                                            <span className="truncate">{tool.label}</span>
                                          </Link>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {POPULAR_TOOLS.filter((item) => item.href !== "/team-picker").map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`min-h-[40px] px-3 py-2 rounded-xl flex items-center gap-2 text-sm font-semibold transition-colors whitespace-nowrap ${isActive
                        ? "bg-[#245BFF]/10 text-[#245BFF]"
                        : "text-[#10132E] hover:text-[#245BFF] hover:bg-[#F7F8FC]"
                        }`}
                    >
                      {renderToolIcon(item.iconKey)}
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Desktop Right Cluster: Language, My wheels, + Create wheel */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <div ref={langDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setLangDropdownOpen((v) => !v)}
                  aria-expanded={langDropdownOpen}
                  aria-haspopup="true"
                  aria-label="Select language"
                  className="min-h-[40px] px-2.5 py-2 rounded-xl inline-flex items-center gap-1.5 text-sm font-semibold text-[#10132E] hover:bg-[#F7F8FC] hover:text-[#245BFF] transition-colors cursor-pointer"
                >
                  <FiGlobe className="w-4 h-4 text-[#59627B]" />
                  <span>{activeLang.shortLabel}</span>
                  <FiChevronDown className="w-3.5 h-3.5 text-[#59627B]" />
                </button>

                {langDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl border border-[#E4E8F2] shadow-xl py-1.5 z-50 dropdown-animate">
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <Link
                        key={lang.code}
                        href={lang.href}
                        onClick={closeAllMenus}
                        className={`flex items-center justify-between px-3.5 py-2 text-xs font-semibold transition-colors ${lang.code === activeLang.code
                          ? "bg-[#245BFF]/10 text-[#245BFF]"
                          : "text-[#10132E] hover:bg-[#F7F8FC]"
                          }`}
                      >
                        <span>{lang.nativeLabel}</span>
                        <span className="text-[10px] text-[#59627B] uppercase">{lang.shortLabel}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <span className="h-5 w-px bg-[#E4E8F2]" aria-hidden="true" />

              <SavedWheelsPanel />

              <Link
                href="/wheel"
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#245BFF]/40 bg-white hover:bg-[#245BFF]/5 px-4 py-2 text-sm font-semibold text-[#245BFF] transition-all whitespace-nowrap"
              >
                <FiPlus className="w-4 h-4 shrink-0" />
                <span>Create wheel</span>
              </Link>
            </div>

            {/* Mobile Right Actions: Save Icon + Create + Hamburger Menu */}
            <div className="lg:hidden flex items-center gap-1 sm:gap-1.5 shrink-0">
              <SavedWheelsPanel />

              <Link
                href="/wheel"
                onClick={closeAllMenus}
                className="min-h-[36px] px-3 py-1.5 rounded-full sp-btn-primary text-white text-xs font-bold inline-flex items-center justify-center gap-1 shadow-xs whitespace-nowrap transition-all active:scale-95"
              >
                <FiPlus className="w-3.5 h-3.5 shrink-0" />
                <span>Create</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
                className="min-w-[40px] min-h-[44px] inline-flex items-center justify-center rounded-xl cursor-pointer text-[#10132E] hover:bg-[#F7F8FC] transition-colors"
              >
                <FiMenu className="w-6 h-6" />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Navigation Drawer (Portaled + mounted only when open to prevent viewport overflow) */}
      {mobileMenuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#10132E]/40 backdrop-blur-[2px] z-[75] lg:hidden animate-fade-in"
              aria-hidden="true"
            />

            <aside
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="fixed inset-y-0 right-0 z-[80] w-full max-w-[390px] bg-white border-l border-[#E4E8F2] shadow-2xl flex flex-col animate-slide-in-right lg:hidden"
            >
              {/* Drawer Header */}
              <div className="h-14 px-4 border-b border-[#E4E8F2] flex items-center justify-between shrink-0">
                <Link href="/" onClick={closeAllMenus} className="flex items-center">
                  <Image
                    src="/images/logo.png"
                    alt={SITE_CONFIG.name}
                    width={145}
                    height={20}
                    sizes="145px"
                    className="w-auto h-auto"
                  />
                </Link>
                <button
                  ref={mobileCloseBtnRef}
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="lg:min-w-[44px] lg:min-h-[44px] min-w-[38px] min-h-[38px] -mr-2 inline-flex items-center justify-center rounded-xl text-[#10132E] hover:bg-[#F7F8FC] cursor-pointer"
                >
                  <FiX className="w-6 h-6" />
                </button>
              </div>

              {/* Drawer Scroll Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">
                {/* Primary Create Wheel CTA */}
                <Link
                  href="/wheel"
                  onClick={closeAllMenus}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl sp-btn-primary px-5 py-2 text-base font-bold text-white shadow-md active:scale-[0.99] transition-all"
                >
                  <FiPlus className="w-4 h-4 shrink-0" />
                  <span>Create wheel</span>
                </Link>

                {/* Fast Tool Search */}
                <div className="relative">
                  <FiSearch className="w-4 h-4 text-[#59627B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={toolSearch}
                    onChange={(e) => setToolSearch(e.target.value)}
                    placeholder="Find a tool"
                    aria-label="Find a tool"
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 text-base sm:text-sm bg-[#F7F8FC] border border-[#E4E8F2] rounded-xl text-[#10132E] placeholder-[#59627B] focus:bg-white focus:border-[#245BFF]"
                  />
                </div>

                {toolSearch.trim() ? (
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#59627B] px-1 mb-2">
                      Search results ({filteredTools.length})
                    </p>
                    {filteredTools.length > 0 ? (
                      filteredTools.map((tool) => (
                        <Link
                          key={tool.href}
                          href={tool.href}
                          onClick={closeAllMenus}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F7F8FC] transition-colors"
                        >
                          <span className="w-9 h-9 rounded-xl bg-[#F7F8FC] border border-[#E4E8F2] flex items-center justify-center shrink-0">
                            {renderToolIcon(tool.iconKey)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#10132E] truncate">{tool.label}</p>
                            <p className="text-xs text-[#59627B] truncate">{tool.description}</p>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <p className="text-sm text-[#59627B] px-2 py-4">
                        No matching tools found for &ldquo;{toolSearch}&rdquo;.
                      </p>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Popular */}
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#59627B] px-1 mb-2">
                        Popular
                      </p>
                      <div className="divide-y divide-[#E4E8F2]">
                        {POPULAR_TOOLS.map((tool) => (
                          <Link
                            key={tool.href}
                            href={tool.href}
                            onClick={closeAllMenus}
                            className="min-h-[46px] flex items-center gap-3 px-2 py-2.5 text-sm font-semibold text-[#10132E] hover:text-[#245BFF] transition-colors"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#F7F8FC] flex items-center justify-center shrink-0">
                              {renderToolIcon(tool.iconKey)}
                            </span>
                            <span>{tool.label}</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Browse All Tools Accordions */}
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#59627B] px-1 mb-2">
                        Browse
                      </p>
                      <div className="divide-y divide-[#E4E8F2] border-y border-[#E4E8F2]">
                        {TOOL_CATEGORY_GROUPS.map((group) => {
                          const expanded = openCategoryId === group.id;
                          return (
                            <div key={group.id}>
                              <button
                                type="button"
                                onClick={() => setOpenCategoryId((prev) => (prev === group.id ? null : group.id))}
                                aria-expanded={expanded}
                                className="w-full min-h-[46px] px-2 py-2.5 flex items-center justify-between text-sm font-semibold text-[#10132E] cursor-pointer hover:text-[#245BFF]"
                              >
                                <span className="flex items-center gap-2.5">
                                  <FiChevronRight
                                    className={`w-4 h-4 text-[#59627B] transition-transform ${expanded ? "rotate-90 text-[#245BFF]" : ""}`}
                                  />
                                  <span>{group.label}</span>
                                </span>
                                <span className="text-xs font-medium text-[#59627B]">{group.items.length}</span>
                              </button>

                              {expanded && (
                                <div className="pb-2 pl-7 pr-2 space-y-1">
                                  {group.items.map((tool) => (
                                    <Link
                                      key={tool.href}
                                      href={tool.href}
                                      onClick={closeAllMenus}
                                      className="flex items-center justify-between py-2 px-2 rounded-lg text-sm text-[#59627B] hover:text-[#245BFF] hover:bg-[#F7F8FC] font-medium"
                                    >
                                      <span>{tool.label}</span>
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Sticky Drawer Footer: Language + Help & Guides */}
              <div className="border-t border-[#E4E8F2] bg-[#F7F8FC] p-3 shrink-0">
                {mobileLanguageOpen && (
                  <div className="mb-2.5 p-2 rounded-xl bg-white border border-[#E4E8F2] grid grid-cols-2 gap-1.5">
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <Link
                        key={lang.code}
                        href={lang.href}
                        onClick={closeAllMenus}
                        className={`px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between ${lang.code === activeLang.code
                          ? "bg-[#245BFF]/10 text-[#245BFF]"
                          : "text-[#10132E] hover:bg-[#F7F8FC]"
                          }`}
                      >
                        <span className="truncate">{lang.nativeLabel}</span>
                      </Link>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileLanguageOpen((v) => !v)}
                    aria-expanded={mobileLanguageOpen}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#E4E8F2] text-xs font-semibold text-[#10132E] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FiGlobe className="w-4 h-4 text-[#59627B]" />
                    <span>{activeLang.nativeLabel}</span>
                    <FiChevronDown className={`w-3.5 h-3.5 transition-transform ${mobileLanguageOpen ? "rotate-180" : ""}`} />
                  </button>
                  <Link
                    href="/guides"
                    onClick={closeAllMenus}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#E4E8F2] text-xs font-semibold text-[#10132E] hover:text-[#245BFF] inline-flex items-center justify-center gap-1.5"
                  >
                    <FiHelpCircle className="w-4 h-4 text-[#59627B]" />
                    <span>Help &amp; guides</span>
                  </Link>
                </div>
              </div>
            </aside>
          </>,
          document.body
        )}
    </>
  );
}
