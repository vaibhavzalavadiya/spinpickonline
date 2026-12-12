import Link from "next/link";
import Image from "next/image";
import { SITE_CONFIG } from "@/lib/constants";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {

  return (
    <footer className="bg-gradient-to-b from-gray-50 to-gray-100 border-t border-gray-200">
      <div className="container px-4 mx-auto lg:py-12 py-6">


        {/* Main Footer Content */}
        <div className="grid grid-cols-1 lg:gap-8 gap-5 md:grid-cols-4 lg:mb-12 mb-6">
          {/* Brand */}
          <div>
            <div className="mb-4">
              <Image
                src="/images/logo.png"
                alt={SITE_CONFIG.name}
                width={180}
                height={24}
                sizes="(max-width: 768px) 150px, 180px"
                loading="lazy"
                className="w-[150px] h-[20px] md:w-[180px] md:h-[24px] object-contain"
              />
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              {SITE_CONFIG.description}
            </p>
          </div>

          {/* Use Cases */}
          <div>
            <p className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Use Cases</p>
            <ul className="space-y-3">
              <li>
                <Link href="/random-picker-wheel" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-blue-600 rounded-full group-hover:w-2 transition-all"></span>
                  Random Picker Wheel
                </Link>
              </li>
              <li>
                <Link href="/team-picker" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-blue-600 rounded-full group-hover:w-2 transition-all"></span>
                  Team Picker
                </Link>
              </li>
              <li>
                <Link href="/classroom-activities" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-blue-600 rounded-full group-hover:w-2 transition-all"></span>
                  Classroom Activities
                </Link>
              </li>
              <li>
                <Link href="/giveaway-winner" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-blue-600 rounded-full group-hover:w-2 transition-all"></span>
                  Giveaway Winner
                </Link>
              </li>
              <li>
                <Link href="/flip-a-coin" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-blue-600 rounded-full group-hover:w-2 transition-all"></span>
                  Flip a Coin
                </Link>
              </li>
              <li>
                <Link href="/random-sports-team-generator" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-blue-600 rounded-full group-hover:w-2 transition-all"></span>
                  Sports Team Generator
                </Link>
              </li>
              <li>
                <Link href="/premier-league-team-wheel" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-blue-600 rounded-full group-hover:w-2 transition-all"></span>
                  Premier League Wheel
                </Link>
              </li>
              <li>
                <Link href="/random-football-team-generator" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-blue-600 rounded-full group-hover:w-2 transition-all"></span>
                  Football Team Generator
                </Link>
              </li>
              <li>
                <Link href="/secret-santa-name-picker" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-blue-600 rounded-full group-hover:w-2 transition-all"></span>
                  Secret Santa Picker
                </Link>
              </li>
              <li>
                <Link href="/new-year-resolution-wheel" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-blue-600 rounded-full group-hover:w-2 transition-all"></span>
                  New Year Resolution Wheel
                </Link>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <p className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Features</p>
            <ul className="space-y-3">
              <li>
                <Link href="/customization" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-purple-600 rounded-full group-hover:w-2 transition-all"></span>
                  Customization
                </Link>
              </li>
              <li>
                <Link href="/mobile-friendly" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-purple-600 rounded-full group-hover:w-2 transition-all"></span>
                  Mobile-Friendly
                </Link>
              </li>
              <li>
                <Link href="/shareable-wheels" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-purple-600 rounded-full group-hover:w-2 transition-all"></span>
                  Shareable Wheels
                </Link>
              </li>
              <li>
                <Link href="/name-spinner" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-purple-600 rounded-full group-hover:w-2 transition-all"></span>
                  Name Spinner
                </Link>
              </li>
              <li>
                <Link href="/features" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-purple-600 rounded-full group-hover:w-2 transition-all"></span>
                  All Features
                </Link>
              </li>
              <li>
                <Link href="/embed" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-purple-600 rounded-full group-hover:w-2 transition-all"></span>
                  Embed &amp; OBS Overlay
                </Link>
              </li>
              <li>
                <Link href="/random-letter-generator" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-purple-600 rounded-full group-hover:w-2 transition-all"></span>
                  Random Letter Generator
                </Link>
              </li>
              <li>
                <Link href="/random-number-wheel/1-100" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-purple-600 rounded-full group-hover:w-2 transition-all"></span>
                  Number Wheel (1–100)
                </Link>
              </li>
              <li>
                <Link href="/tournament-draw-generator" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-purple-600 rounded-full group-hover:w-2 transition-all"></span>
                  Tournament Draw
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <p className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Resources</p>
            <ul className="space-y-3">
              <li>
                <Link href="/blog" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/guides" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  Guides
                </Link>
              </li>
              <li>
                <Link href="/guides/spin-wheel-tips" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  Spin Wheel Tips
                </Link>
              </li>
              <li>
                <Link href="/guides/fair-random-selection" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  Fair RNG Explained
                </Link>
              </li>
              <li>
                <Link href="/blog/wheel-of-fortune-classroom" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  Classroom Wheel Guide
                </Link>
              </li>
              <li>
                <Link href="/blog/random-name-picker-for-teachers" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  Teacher Name Picker
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/use-cases" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  Use Cases
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-green-600 rounded-full group-hover:w-2 transition-all"></span>
                  About
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* International Language Links */}
        <div className="border-t border-gray-200 pt-6 pb-4 mb-4 text-center">
          <p className="text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wider">Language Versions</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-gray-600">
            <Link href="/" className="hover:text-blue-600 transition-colors">English</Link>
            <span className="text-gray-300">·</span>
            <Link href="/ruleta-aleatoria" className="hover:text-blue-600 transition-colors">Español (Ruleta)</Link>
            <span className="text-gray-300">·</span>
            <Link href="/roda-da-sorte" className="hover:text-blue-600 transition-colors">Português (Roda da Sorte)</Link>
            <span className="text-gray-300">·</span>
            <Link href="/roue-aleatoire" className="hover:text-blue-600 transition-colors">Français (Roue Aléatoire)</Link>
            <span className="text-gray-300">·</span>
            <Link href="/zufallsrad" className="hover:text-blue-600 transition-colors">Deutsch (Zufallsrad)</Link>
            <span className="text-gray-300">·</span>
            <Link href="/roda-putar" className="hover:text-blue-600 transition-colors">Bahasa Indonesia</Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-300 lg:pt-8 pt-5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-600">
            © {CURRENT_YEAR} {SITE_CONFIG.name}. Built for fair and instant decisions.
          </p>

          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/privacy-policy" className="text-sm text-gray-600 hover:text-blue-600 transition-colors font-medium">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="text-sm text-gray-600 hover:text-blue-600 transition-colors font-medium">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
