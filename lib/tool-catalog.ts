export type ToolCategoryId =
  | "giveaways"
  | "games"
  | "sports"
  | "seasonal"
  | "numbers";

export interface ToolCatalogItem {
  label: string;
  href: string;
  description: string;
  iconKey:
    | "users"
    | "wheel"
    | "check"
    | "coin"
    | "dice"
    | "trophy"
    | "gift"
    | "palette"
    | "hash"
    | "letter"
    | "football"
    | "shirt"
    | "calendar"
    | "share"
    | "book"
    | "bottle"
    | "gamepad";
  category: ToolCategoryId;
  popular?: boolean;
}

export interface ToolCategoryGroup {
  id: ToolCategoryId;
  label: string;
  items: ToolCatalogItem[];
}

export interface LanguageRouteOption {
  code: string;
  shortLabel: string;
  nativeLabel: string;
  href: string;
}

export const POPULAR_TOOLS: ToolCatalogItem[] = [
  {
    label: "Name Picker",
    href: "/name-picker",
    description: "Randomly pick names from any list",
    iconKey: "users",
    category: "numbers",
    popular: true,
  },
  {
    label: "Yes/No Wheel",
    href: "/yes-no-wheel",
    description: "Spin for an instant decision",
    iconKey: "check",
    category: "games",
    popular: true,
  },
  {
    label: "Team Picker",
    href: "/team-picker",
    description: "Split people into balanced teams",
    iconKey: "trophy",
    category: "sports",
    popular: true,
  },
  {
    label: "Flip a Coin",
    href: "/flip-a-coin",
    description: "3D heads or tails simulator",
    iconKey: "coin",
    category: "games",
    popular: true,
  },
];

export const TOOL_CATALOG: ToolCatalogItem[] = [
  ...POPULAR_TOOLS,
  // Giveaways & events
  {
    label: "Giveaway Winner",
    href: "/giveaway-winner",
    description: "Fair giveaway & contest winner picker",
    iconKey: "trophy",
    category: "giveaways",
  },
  {
    label: "Lucky Draw Wheel",
    href: "/lucky-draw-wheel",
    description: "Event and prize lucky draw spinner",
    iconKey: "gift",
    category: "giveaways",
  },
  {
    label: "Raffle Wheel",
    href: "/raffle-wheel",
    description: "Transparent raffle ticket randomizer",
    iconKey: "gift",
    category: "giveaways",
  },
  {
    label: "Prize Wheel",
    href: "/prize-wheel",
    description: "Custom weighted prize wheel spinner",
    iconKey: "gift",
    category: "giveaways",
  },
  {
    label: "Spin Wheel for Giveaway",
    href: "/spin-wheel-for-giveaway",
    description: "Verifiable social & creator giveaways",
    iconKey: "trophy",
    category: "giveaways",
  },
  {
    label: "Instagram Giveaway Picker",
    href: "/instagram-giveaway-picker",
    description: "Fair Instagram & comment winner draw",
    iconKey: "share",
    category: "giveaways",
  },
  {
    label: "Lucky Spin",
    href: "/lucky-spin",
    description: "Spin for luck, rewards & event draws",
    iconKey: "wheel",
    category: "giveaways",
  },
  // Games & decisions
  {
    label: "Decision Wheel",
    href: "/decision-wheel",
    description: "Let the wheel make tough choices easy",
    iconKey: "wheel",
    category: "games",
  },
  {
    label: "Food Picker Wheel",
    href: "/food-picker-wheel",
    description: "Pick lunch, dinner, or restaurants",
    iconKey: "wheel",
    category: "games",
  },
  {
    label: "Dice Roller",
    href: "/dice-roller",
    description: "Virtual D4–D100 dice roller",
    iconKey: "dice",
    category: "games",
  },
  {
    label: "Spin the Bottle",
    href: "/spin-the-bottle",
    description: "Virtual bottle spinner for parties",
    iconKey: "bottle",
    category: "games",
  },
  {
    label: "Truth or Dare Wheel",
    href: "/truth-or-dare-wheel",
    description: "Spin for party truth or dare prompts",
    iconKey: "gamepad",
    category: "games",
  },
  {
    label: "Would You Rather Wheel",
    href: "/would-you-rather-wheel",
    description: "Dilemmas & group conversation spinner",
    iconKey: "gamepad",
    category: "games",
  },
  // Sports & teams
  {
    label: "Sports Team Wheel",
    href: "/random-sports-team-generator",
    description: "Pick random clubs or form squads",
    iconKey: "football",
    category: "sports",
  },
  {
    label: "Premier League Wheel",
    href: "/premier-league-team-wheel",
    description: "All 20 2026/27 Premier League clubs",
    iconKey: "shirt",
    category: "sports",
  },
  {
    label: "Football Club Picker",
    href: "/football-club-picker",
    description: "Pick global football clubs randomly",
    iconKey: "football",
    category: "sports",
  },
  {
    label: "Football Team Generator",
    href: "/random-football-team-generator",
    description: "Split rosters into 5v5, 7v7, or 11v11",
    iconKey: "football",
    category: "sports",
  },
  {
    label: "Football Player Picker",
    href: "/random-football-player-picker",
    description: "116+ players & valid Starting XI builder",
    iconKey: "users",
    category: "sports",
  },
  {
    label: "Career Mode Wheel",
    href: "/football-career-mode-challenge-wheel",
    description: "Random club, budget & transfer rules",
    iconKey: "gamepad",
    category: "sports",
  },
  {
    label: "Cricket & IPL Picker",
    href: "/cricket-team-picker",
    description: "Random cricket & IPL team selector",
    iconKey: "trophy",
    category: "sports",
  },
  {
    label: "Tournament Draw",
    href: "/tournament-draw-generator",
    description: "Fair matchups & bracket seeding",
    iconKey: "trophy",
    category: "sports",
  },
  {
    label: "NFL Team Wheel",
    href: "/nfl-team-wheel",
    description: "Randomly spin all 32 NFL franchises",
    iconKey: "trophy",
    category: "sports",
  },
  {
    label: "NBA Team Wheel",
    href: "/nba-team-wheel",
    description: "Randomly spin all 30 NBA teams",
    iconKey: "trophy",
    category: "sports",
  },
  // Seasonal
  {
    label: "Secret Santa Picker",
    href: "/secret-santa-name-picker",
    description: "Private local Secret Santa draw",
    iconKey: "gift",
    category: "seasonal",
  },
  {
    label: "Christmas Gift Exchange",
    href: "/christmas-gift-exchange-wheel",
    description: "Turn order & White Elephant wheel",
    iconKey: "gift",
    category: "seasonal",
  },
  {
    label: "Christmas Party Wheel",
    href: "/christmas-party-challenge-wheel",
    description: "Holiday trivia, charades & dares",
    iconKey: "calendar",
    category: "seasonal",
  },
  {
    label: "New Year Resolution Wheel",
    href: "/new-year-resolution-wheel",
    description: "2027 goals & 7/30-day action habits",
    iconKey: "calendar",
    category: "seasonal",
  },
  // Numbers, names & colors
  {
    label: "Random Picker Wheel",
    href: "/random-picker-wheel",
    description: "Universal wheel for any custom list",
    iconKey: "wheel",
    category: "numbers",
  },
  {
    label: "Wheel of Names",
    href: "/wheel-of-names",
    description: "Unlimited names with fast elimination",
    iconKey: "users",
    category: "numbers",
  },
  {
    label: "Name Spinner",
    href: "/name-spinner",
    description: "Fair classroom & group name spinner",
    iconKey: "users",
    category: "numbers",
  },
  {
    label: "Random Number Wheel",
    href: "/random-number-wheel",
    description: "Spin for random numbers & ranges",
    iconKey: "hash",
    category: "numbers",
  },
  {
    label: "1–100 Number Wheel",
    href: "/random-number-wheel/1-100",
    description: "Instant 1 to 100 lottery & raffle draw",
    iconKey: "hash",
    category: "numbers",
  },
  {
    label: "Random Letter Generator",
    href: "/random-letter-generator",
    description: "Spin the alphabet from A to Z",
    iconKey: "letter",
    category: "numbers",
  },
  {
    label: "Color Wheel Spinner",
    href: "/color-wheel-spinner",
    description: "Pick random HEX colors & palettes",
    iconKey: "palette",
    category: "numbers",
  },
  {
    label: "Classroom Activities",
    href: "/classroom-activities",
    description: "Teacher student & group randomizer",
    iconKey: "book",
    category: "numbers",
  },
  {
    label: "Shareable Wheels",
    href: "/shareable-wheels",
    description: "Save, share links, QR codes & embeds",
    iconKey: "share",
    category: "numbers",
  },
  {
    label: "Embed & OBS Overlay",
    href: "/embed",
    description: "Ad-free iframe & transparent stream source",
    iconKey: "share",
    category: "numbers",
  },
];

export const TOOL_CATEGORY_GROUPS: ToolCategoryGroup[] = [
  {
    id: "giveaways",
    label: "Giveaways & events",
    items: TOOL_CATALOG.filter((item) => item.category === "giveaways"),
  },
  {
    id: "games",
    label: "Games & decisions",
    items: TOOL_CATALOG.filter((item) => item.category === "games"),
  },
  {
    id: "sports",
    label: "Sports & teams",
    items: TOOL_CATALOG.filter((item) => item.category === "sports"),
  },
  {
    id: "seasonal",
    label: "Seasonal wheels",
    items: TOOL_CATALOG.filter((item) => item.category === "seasonal"),
  },
  {
    id: "numbers",
    label: "Numbers, names & colors",
    items: TOOL_CATALOG.filter((item) => item.category === "numbers"),
  },
];

export const RESOURCE_LINKS = [
  { label: "All Guides", href: "/guides" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Spin Wheel Tips", href: "/guides/spin-wheel-tips" },
  { label: "Fair RNG Explained", href: "/guides/fair-random-selection" },
  { label: "Classroom Guide", href: "/blog/wheel-of-fortune-classroom" },
  { label: "Teacher Name Picker", href: "/blog/random-name-picker-for-teachers" },
  { label: "Blog", href: "/blog" },
  { label: "Use Cases", href: "/use-cases" },
  { label: "FAQ", href: "/faq" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const LANGUAGE_OPTIONS: LanguageRouteOption[] = [
  { code: "en", shortLabel: "EN", nativeLabel: "English", href: "/" },
  { code: "es", shortLabel: "ES", nativeLabel: "Español", href: "/ruleta-aleatoria" },
  { code: "de", shortLabel: "DE", nativeLabel: "Deutsch", href: "/zufallsrad" },
  { code: "pt", shortLabel: "PT", nativeLabel: "Português", href: "/roda-da-sorte" },
  { code: "fr", shortLabel: "FR", nativeLabel: "Français", href: "/roue-aleatoire" },
  { code: "id", shortLabel: "ID", nativeLabel: "Bahasa Indonesia", href: "/roda-putar" },
];

export function detectLanguageFromPathname(pathname: string | null | undefined): LanguageRouteOption {
  if (!pathname) return LANGUAGE_OPTIONS[0];
  const lower = pathname.toLowerCase();
  if (
    lower.startsWith("/ruleta-") ||
    lower.startsWith("/generador-de-equipos")
  ) {
    return LANGUAGE_OPTIONS[1];
  }
  if (lower.startsWith("/zufallsrad")) return LANGUAGE_OPTIONS[2];
  if (lower.startsWith("/roda-da-sorte")) return LANGUAGE_OPTIONS[3];
  if (lower.startsWith("/roue-aleatoire")) return LANGUAGE_OPTIONS[4];
  if (lower.startsWith("/roda-putar")) return LANGUAGE_OPTIONS[5];
  return LANGUAGE_OPTIONS[0];
}
