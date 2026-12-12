import { WheelEntry } from "./types";
import { shuffleArraySecure, getSecureRandomInt } from "./wheel-utils";

export interface WheelPresetMode {
  id: string;
  label: string;
  entries: WheelEntry[];
}

export interface PremierLeagueClub {
  id: string;
  name: string;
  shortName: string;
  code: string;
  primaryColor: string;
  secondaryColor: string;
  promoted2026?: boolean;
}

// Preserved world club entries shared with /football-club-picker
export const WORLD_FOOTBALL_CLUB_ENTRIES: WheelEntry[] = [
  { id: "1", label: "Real Madrid 👑", color: "#FEBE10" },
  { id: "2", label: "Barcelona 🔵🔴", color: "#A50044" },
  { id: "3", label: "Man City 🩵", color: "#6CADDF" },
  { id: "4", label: "Arsenal 🔴", color: "#EF0107" },
  { id: "5", label: "Liverpool 🔴", color: "#C8102E" },
  { id: "6", label: "Chelsea 💙", color: "#034694" },
  { id: "7", label: "Man United 🔴", color: "#DA291C" },
  { id: "8", label: "Tottenham ⚪", color: "#132257" },
  { id: "9", label: "Bayern Munich 🇩🇪", color: "#DC052D" },
  { id: "10", label: "PSG 🇫🇷", color: "#004170" },
  { id: "11", label: "Juventus ⚪⚫", color: "#000000" },
  { id: "12", label: "Inter Milan 🔵⚫", color: "#010E80" },
  { id: "13", label: "AC Milan 🔴⚫", color: "#FB090B" },
  { id: "14", label: "Dortmund 🟡", color: "#FDE100" },
  { id: "15", label: "Seattle Sounders 🟢", color: "#005595" },
  { id: "16", label: "Inter Miami 💗", color: "#F7B5CD" },
];

// Official 20 clubs for the 2026/27 Premier League season (Coventry City, Ipswich Town, Hull City promoted)
export const PREMIER_LEAGUE_2026_27_CLUBS: PremierLeagueClub[] = [
  { id: "arsenal", name: "Arsenal", shortName: "Arsenal", code: "ARS", primaryColor: "#EF0107", secondaryColor: "#FFFFFF" },
  { id: "aston-villa", name: "Aston Villa", shortName: "Aston Villa", code: "AVL", primaryColor: "#670E36", secondaryColor: "#95BFE5" },
  { id: "bournemouth", name: "AFC Bournemouth", shortName: "Bournemouth", code: "BOU", primaryColor: "#1E1E1E", secondaryColor: "#DA291C" },
  { id: "brentford", name: "Brentford", shortName: "Brentford", code: "BRE", primaryColor: "#D20000", secondaryColor: "#FFFFFF" },
  { id: "brighton", name: "Brighton & Hove Albion", shortName: "Brighton", code: "BHA", primaryColor: "#0057B8", secondaryColor: "#FFCD00" },
  { id: "chelsea", name: "Chelsea", shortName: "Chelsea", code: "CHE", primaryColor: "#034694", secondaryColor: "#DBA111" },
  { id: "coventry-city", name: "Coventry City", shortName: "Coventry City", code: "COV", primaryColor: "#00A9E0", secondaryColor: "#002F6C", promoted2026: true },
  { id: "crystal-palace", name: "Crystal Palace", shortName: "Crystal Palace", code: "CRY", primaryColor: "#1B458F", secondaryColor: "#C4122E" },
  { id: "everton", name: "Everton", shortName: "Everton", code: "EVE", primaryColor: "#003399", secondaryColor: "#FFFFFF" },
  { id: "fulham", name: "Fulham", shortName: "Fulham", code: "FUL", primaryColor: "#111827", secondaryColor: "#CC0000" },
  { id: "hull-city", name: "Hull City", shortName: "Hull City", code: "HUL", primaryColor: "#F5A623", secondaryColor: "#111111", promoted2026: true },
  { id: "ipswich-town", name: "Ipswich Town", shortName: "Ipswich Town", code: "IPS", primaryColor: "#0044A9", secondaryColor: "#FFFFFF", promoted2026: true },
  { id: "leeds-united", name: "Leeds United", shortName: "Leeds United", code: "LEE", primaryColor: "#FFCD00", secondaryColor: "#1D428A" },
  { id: "liverpool", name: "Liverpool", shortName: "Liverpool", code: "LIV", primaryColor: "#C8102E", secondaryColor: "#00B2A9" },
  { id: "manchester-city", name: "Manchester City", shortName: "Manchester City", code: "MCI", primaryColor: "#6CADDF", secondaryColor: "#1C2C5B" },
  { id: "manchester-united", name: "Manchester United", shortName: "Manchester United", code: "MUN", primaryColor: "#DA291C", secondaryColor: "#FBE122" },
  { id: "newcastle-united", name: "Newcastle United", shortName: "Newcastle United", code: "NEW", primaryColor: "#241F20", secondaryColor: "#FFFFFF" },
  { id: "nottingham-forest", name: "Nottingham Forest", shortName: "Nottingham Forest", code: "NFO", primaryColor: "#DD0000", secondaryColor: "#FFFFFF" },
  { id: "sunderland", name: "Sunderland", shortName: "Sunderland", code: "SUN", primaryColor: "#EB172B", secondaryColor: "#111111" },
  { id: "tottenham", name: "Tottenham Hotspur", shortName: "Tottenham", code: "TOT", primaryColor: "#132257", secondaryColor: "#FFFFFF" },
];

export const PREMIER_LEAGUE_2026_27_ENTRIES: WheelEntry[] = PREMIER_LEAGUE_2026_27_CLUBS.map((club) => ({
  id: club.id,
  label: club.shortName,
  color: club.primaryColor,
}));

function buildPresetEntries(id: string, choices: string[]): WheelEntry[] {
  const colors = ["#166534", "#1D4ED8", "#B91C1C", "#6D28D9", "#0E7490"];
  return choices.map((choice, index) => ({
    id: `${id}-${index}`,
    label: choice,
    color: colors[index % colors.length],
  }));
}

export const FOOTBALL_PRESETS: WheelPresetMode[] = [
  { id: "world-clubs", label: "World clubs", entries: WORLD_FOOTBALL_CLUB_ENTRIES },
  {
    id: "premier-league-2026-27",
    label: "Premier League 2026/27",
    entries: PREMIER_LEAGUE_2026_27_ENTRIES,
  },
  {
    id: "football-legends",
    label: "Football legends",
    entries: buildPresetEntries("football-legends", [
      "Pelé", "Diego Maradona", "Marta", "Zinedine Zidane", "Mia Hamm",
      "Ronaldinho", "Johan Cruyff", "Birgit Prinz", "Ronaldo Nazário", "Abby Wambach",
      "Thierry Henry", "Paolo Maldini", "Homare Sawa", "Lev Yashin", "George Weah",
    ]),
  },
  {
    id: "career-challenge",
    label: "Career mode challenge",
    entries: buildPresetEntries("career-challenge", [
      "No transfers", "Free agents only", "Start 3 teenagers", "Sell your top scorer",
      "Loans only", "One signing only", "Academy signings only", "Use a new formation",
    ]),
  },
];

// ============================================================================
// RANDOM FOOTBALL TEAM GENERATOR UTILITIES
// ============================================================================

export type FootballMatchFormat = "5-a-side" | "7-a-side" | "11-a-side" | "custom";

export interface FootballFormatPreset {
  id: FootballMatchFormat;
  label: string;
  playersPerTeam: number;
  defaultTeamCount: number;
  description: string;
  sampleRoster: string[];
}

export const FOOTBALL_MATCH_FORMATS: FootballFormatPreset[] = [
  {
    id: "5-a-side",
    label: "5-a-Side",
    playersPerTeam: 5,
    defaultTeamCount: 2,
    description: "Fast cage or turf pitches (10 players split 5v5)",
    sampleRoster: [
      "Marcus", "Liam", "Noah", "Lucas", "Mateo",
      "Leo", "Ethan", "Julian", "Kieran", "Devon",
    ],
  },
  {
    id: "7-a-side",
    label: "7-a-Side",
    playersPerTeam: 7,
    defaultTeamCount: 2,
    description: "Half-pitch league format (14 players split 7v7)",
    sampleRoster: [
      "Marcus", "Liam", "Noah", "Lucas", "Mateo", "Leo", "Ethan",
      "Julian", "Kieran", "Devon", "Omar", "Tariq", "Samir", "Hugo",
    ],
  },
  {
    id: "11-a-side",
    label: "11-a-Side",
    playersPerTeam: 11,
    defaultTeamCount: 2,
    description: "Full-pitch XI matchday squads (22 players split 11v11)",
    sampleRoster: [
      "Aaron", "Ben", "Carlos", "Dan", "Eli", "Felix", "Gabe", "Hugo", "Ivan", "Jude", "Kai",
      "Luis", "Marco", "Nico", "Oscar", "Pedro", "Quinn", "Rafa", "Seth", "Theo", "Uri", "Victor",
    ],
  },
  {
    id: "custom",
    label: "Custom Squads",
    playersPerTeam: 6,
    defaultTeamCount: 3,
    description: "Split any pickup count across 2 to 8 balanced squads",
    sampleRoster: [
      "Alex", "Blake", "Caleb", "Dylan", "Evan", "Finn",
      "Grant", "Hayden", "Isaac", "Jonah", "Kyle", "Logan",
      "Mason", "Nolan", "Owen", "Parker", "Cole", "Reed",
    ],
  },
];

export interface GeneratedTeamResult {
  teamIndex: number;
  teamName: string;
  color: string;
  captain: string | null;
  players: string[];
}

export interface BalancedTeamsOutput {
  teams: GeneratedTeamResult[];
  totalPlayers: number;
  minSize: number;
  maxSize: number;
  isUneven: boolean;
  incompleteWarning: string | null;
}

const TEAM_PALETTE = [
  "#2563EB",
  "#DC2626",
  "#16A34A",
  "#9333EA",
  "#D97706",
  "#0D9488",
  "#E11D48",
  "#4F46E5",
];

/**
 * Split a roster of players into balanced squads using Fisher-Yates CSPRNG.
 * Supports optional random captain assignment and incomplete-roster notices.
 */
export function generateBalancedFootballTeams(
  playerNames: string[],
  teamCount: number,
  options?: {
    assignCaptains?: boolean;
    targetPlayersPerTeam?: number;
    teamNames?: string[];
  }
): BalancedTeamsOutput {
  const cleanPlayers = playerNames.map((n) => n.trim()).filter(Boolean);
  const safeTeams = Math.max(2, Math.min(8, Math.floor(teamCount || 2)));
  const shuffled = shuffleArraySecure(cleanPlayers);
  const assignCaptains = Boolean(options?.assignCaptains);

  const buckets: string[][] = Array.from({ length: safeTeams }, () => []);
  shuffled.forEach((player, idx) => {
    buckets[idx % safeTeams].push(player);
  });

  const teams: GeneratedTeamResult[] = buckets.map((players, idx) => {
    let captain: string | null = null;
    if (assignCaptains && players.length > 0) {
      captain = players[getSecureRandomInt(players.length)];
    }
    return {
      teamIndex: idx,
      teamName: options?.teamNames?.[idx] || `Team ${idx + 1}`,
      color: TEAM_PALETTE[idx % TEAM_PALETTE.length],
      captain,
      players,
    };
  });

  const sizes = teams.map((t) => t.players.length);
  const minSize = Math.min(...sizes);
  const maxSize = Math.max(...sizes);
  const isUneven = maxSize - minSize > 0;

  let incompleteWarning: string | null = null;
  if (cleanPlayers.length < safeTeams) {
    incompleteWarning = `You added ${cleanPlayers.length} players for ${safeTeams} teams, so some squads are empty. Add at least ${safeTeams - cleanPlayers.length} more players.`;
  } else if (
    options?.targetPlayersPerTeam &&
    cleanPlayers.length < options.targetPlayersPerTeam * safeTeams
  ) {
    const missing = options.targetPlayersPerTeam * safeTeams - cleanPlayers.length;
    incompleteWarning = `Short by ${missing} player${missing === 1 ? "" : "s"} for full ${options.targetPlayersPerTeam}-per-side squads; distributed evenly as ${sizes.join(" vs ")}.`;
  } else if (isUneven) {
    incompleteWarning = `Odd roster size (${cleanPlayers.length} players): squads balanced as ${sizes.join(" vs ")} players.`;
  }

  return {
    teams,
    totalPlayers: cleanPlayers.length,
    minSize,
    maxSize,
    isUneven,
    incompleteWarning,
  };
}

// ============================================================================
// RANDOM FOOTBALL PLAYER PICKER (116 CURATED PLAYERS + STARTING XI BUILDER)
// ============================================================================

export type PlayerPosition = "GK" | "DEF" | "MID" | "FWD";
export type PlayerEra = "current" | "legend";

export interface FootballPlayer {
  id: string;
  name: string;
  position: PlayerPosition;
  era: PlayerEra;
  nationality: string;
  color: string;
}

export const POSITION_COLORS: Record<PlayerPosition, string> = {
  GK: "#D97706",
  DEF: "#2563EB",
  MID: "#059669",
  FWD: "#DC2626",
};

// 116 recognizable players: 20 GK (10 current, 10 legends), 32 DEF (16 current, 16 legends),
// 32 MID (16 current, 16 legends), 32 FWD (16 current, 16 legends).
export const CURATED_FOOTBALL_PLAYERS: FootballPlayer[] = [
  // --- GOALKEEPERS (20) ---
  { id: "gk-1", name: "Alisson Becker", position: "GK", era: "current", nationality: "Brazil", color: "#D97706" },
  { id: "gk-2", name: "Thibaut Courtois", position: "GK", era: "current", nationality: "Belgium", color: "#B45309" },
  { id: "gk-3", name: "Gianluigi Donnarumma", position: "GK", era: "current", nationality: "Italy", color: "#F59E0B" },
  { id: "gk-4", name: "Emiliano Martínez", position: "GK", era: "current", nationality: "Argentina", color: "#D97706" },
  { id: "gk-5", name: "Jan Oblak", position: "GK", era: "current", nationality: "Slovenia", color: "#B45309" },
  { id: "gk-6", name: "Mike Maignan", position: "GK", era: "current", nationality: "France", color: "#F59E0B" },
  { id: "gk-7", name: "David Raya", position: "GK", era: "current", nationality: "Spain", color: "#D97706" },
  { id: "gk-8", name: "Ederson", position: "GK", era: "current", nationality: "Brazil", color: "#B45309" },
  { id: "gk-9", name: "Marc-André ter Stegen", position: "GK", era: "current", nationality: "Germany", color: "#F59E0B" },
  { id: "gk-10", name: "Manuel Neuer", position: "GK", era: "current", nationality: "Germany", color: "#D97706" },
  { id: "gk-11", name: "Gianluigi Buffon", position: "GK", era: "legend", nationality: "Italy", color: "#B45309" },
  { id: "gk-12", name: "Iker Casillas", position: "GK", era: "legend", nationality: "Spain", color: "#F59E0B" },
  { id: "gk-13", name: "Lev Yashin", position: "GK", era: "legend", nationality: "USSR", color: "#D97706" },
  { id: "gk-14", name: "Peter Schmeichel", position: "GK", era: "legend", nationality: "Denmark", color: "#B45309" },
  { id: "gk-15", name: "Petr Čech", position: "GK", era: "legend", nationality: "Czechia", color: "#F59E0B" },
  { id: "gk-16", name: "Edwin van der Sar", position: "GK", era: "legend", nationality: "Netherlands", color: "#D97706" },
  { id: "gk-17", name: "Oliver Kahn", position: "GK", era: "legend", nationality: "Germany", color: "#B45309" },
  { id: "gk-18", name: "Dino Zoff", position: "GK", era: "legend", nationality: "Italy", color: "#F59E0B" },
  { id: "gk-19", name: "Gordon Banks", position: "GK", era: "legend", nationality: "England", color: "#D97706" },
  { id: "gk-20", name: "Hope Solo", position: "GK", era: "legend", nationality: "USA", color: "#B45309" },

  // --- DEFENDERS (32) ---
  { id: "def-1", name: "Virgil van Dijk", position: "DEF", era: "current", nationality: "Netherlands", color: "#2563EB" },
  { id: "def-2", name: "William Saliba", position: "DEF", era: "current", nationality: "France", color: "#1D4ED8" },
  { id: "def-3", name: "Rúben Dias", position: "DEF", era: "current", nationality: "Portugal", color: "#3B82F6" },
  { id: "def-4", name: "Achraf Hakimi", position: "DEF", era: "current", nationality: "Morocco", color: "#2563EB" },
  { id: "def-5", name: "Trent Alexander-Arnold", position: "DEF", era: "current", nationality: "England", color: "#1D4ED8" },
  { id: "def-6", name: "Theo Hernández", position: "DEF", era: "current", nationality: "France", color: "#3B82F6" },
  { id: "def-7", name: "Alessandro Bastoni", position: "DEF", era: "current", nationality: "Italy", color: "#2563EB" },
  { id: "def-8", name: "Gabriel Magalhães", position: "DEF", era: "current", nationality: "Brazil", color: "#1D4ED8" },
  { id: "def-9", name: "Antonio Rüdiger", position: "DEF", era: "current", nationality: "Germany", color: "#3B82F6" },
  { id: "def-10", name: "Joško Gvardiol", position: "DEF", era: "current", nationality: "Croatia", color: "#2563EB" },
  { id: "def-11", name: "Alphonso Davies", position: "DEF", era: "current", nationality: "Canada", color: "#1D4ED8" },
  { id: "def-12", name: "Dani Carvajal", position: "DEF", era: "current", nationality: "Spain", color: "#3B82F6" },
  { id: "def-13", name: "Ronald Araújo", position: "DEF", era: "current", nationality: "Uruguay", color: "#2563EB" },
  { id: "def-14", name: "Marquinhos", position: "DEF", era: "current", nationality: "Brazil", color: "#1D4ED8" },
  { id: "def-15", name: "Cristian Romero", position: "DEF", era: "current", nationality: "Argentina", color: "#3B82F6" },
  { id: "def-16", name: "Lucy Bronze", position: "DEF", era: "current", nationality: "England", color: "#2563EB" },
  { id: "def-17", name: "Paolo Maldini", position: "DEF", era: "legend", nationality: "Italy", color: "#1D4ED8" },
  { id: "def-18", name: "Franz Beckenbauer", position: "DEF", era: "legend", nationality: "Germany", color: "#3B82F6" },
  { id: "def-19", name: "Cafu", position: "DEF", era: "legend", nationality: "Brazil", color: "#2563EB" },
  { id: "def-20", name: "Roberto Carlos", position: "DEF", era: "legend", nationality: "Brazil", color: "#1D4ED8" },
  { id: "def-21", name: "Sergio Ramos", position: "DEF", era: "legend", nationality: "Spain", color: "#3B82F6" },
  { id: "def-22", name: "Fabio Cannavaro", position: "DEF", era: "legend", nationality: "Italy", color: "#2563EB" },
  { id: "def-23", name: "Franco Baresi", position: "DEF", era: "legend", nationality: "Italy", color: "#1D4ED8" },
  { id: "def-24", name: "Philipp Lahm", position: "DEF", era: "legend", nationality: "Germany", color: "#3B82F6" },
  { id: "def-25", name: "Carles Puyol", position: "DEF", era: "legend", nationality: "Spain", color: "#2563EB" },
  { id: "def-26", name: "Alessandro Nesta", position: "DEF", era: "legend", nationality: "Italy", color: "#1D4ED8" },
  { id: "def-27", name: "Javier Zanetti", position: "DEF", era: "legend", nationality: "Argentina", color: "#3B82F6" },
  { id: "def-28", name: "Marcelo", position: "DEF", era: "legend", nationality: "Brazil", color: "#2563EB" },
  { id: "def-29", name: "Rio Ferdinand", position: "DEF", era: "legend", nationality: "England", color: "#1D4ED8" },
  { id: "def-30", name: "John Terry", position: "DEF", era: "legend", nationality: "England", color: "#3B82F6" },
  { id: "def-31", name: "Ashley Cole", position: "DEF", era: "legend", nationality: "England", color: "#2563EB" },
  { id: "def-32", name: "Bobby Moore", position: "DEF", era: "legend", nationality: "England", color: "#1D4ED8" },

  // --- MIDFIELDERS (32) ---
  { id: "mid-1", name: "Rodri", position: "MID", era: "current", nationality: "Spain", color: "#059669" },
  { id: "mid-2", name: "Jude Bellingham", position: "MID", era: "current", nationality: "England", color: "#047857" },
  { id: "mid-3", name: "Kevin De Bruyne", position: "MID", era: "current", nationality: "Belgium", color: "#10B981" },
  { id: "mid-4", name: "Pedri", position: "MID", era: "current", nationality: "Spain", color: "#059669" },
  { id: "mid-5", name: "Martin Ødegaard", position: "MID", era: "current", nationality: "Norway", color: "#047857" },
  { id: "mid-6", name: "Federico Valverde", position: "MID", era: "current", nationality: "Uruguay", color: "#10B981" },
  { id: "mid-7", name: "Declan Rice", position: "MID", era: "current", nationality: "England", color: "#059669" },
  { id: "mid-8", name: "Jamal Musiala", position: "MID", era: "current", nationality: "Germany", color: "#047857" },
  { id: "mid-9", name: "Florian Wirtz", position: "MID", era: "current", nationality: "Germany", color: "#10B981" },
  { id: "mid-10", name: "Bruno Fernandes", position: "MID", era: "current", nationality: "Portugal", color: "#059669" },
  { id: "mid-11", name: "Bernardo Silva", position: "MID", era: "current", nationality: "Portugal", color: "#047857" },
  { id: "mid-12", name: "Nicolò Barella", position: "MID", era: "current", nationality: "Italy", color: "#10B981" },
  { id: "mid-13", name: "Aitana Bonmatí", position: "MID", era: "current", nationality: "Spain", color: "#059669" },
  { id: "mid-14", name: "Alexia Putellas", position: "MID", era: "current", nationality: "Spain", color: "#047857" },
  { id: "mid-15", name: "Alexis Mac Allister", position: "MID", era: "current", nationality: "Argentina", color: "#10B981" },
  { id: "mid-16", name: "Vitinha", position: "MID", era: "current", nationality: "Portugal", color: "#059669" },
  { id: "mid-17", name: "Zinedine Zidane", position: "MID", era: "legend", nationality: "France", color: "#047857" },
  { id: "mid-18", name: "Xavi Hernández", position: "MID", era: "legend", nationality: "Spain", color: "#10B981" },
  { id: "mid-19", name: "Andrés Iniesta", position: "MID", era: "legend", nationality: "Spain", color: "#059669" },
  { id: "mid-20", name: "Luka Modrić", position: "MID", era: "legend", nationality: "Croatia", color: "#047857" },
  { id: "mid-21", name: "Andrea Pirlo", position: "MID", era: "legend", nationality: "Italy", color: "#10B981" },
  { id: "mid-22", name: "Lothar Matthäus", position: "MID", era: "legend", nationality: "Germany", color: "#059669" },
  { id: "mid-23", name: "Michel Platini", position: "MID", era: "legend", nationality: "France", color: "#047857" },
  { id: "mid-24", name: "Steven Gerrard", position: "MID", era: "legend", nationality: "England", color: "#10B981" },
  { id: "mid-25", name: "Frank Lampard", position: "MID", era: "legend", nationality: "England", color: "#059669" },
  { id: "mid-26", name: "Paul Scholes", position: "MID", era: "legend", nationality: "England", color: "#047857" },
  { id: "mid-27", name: "Toni Kroos", position: "MID", era: "legend", nationality: "Germany", color: "#10B981" },
  { id: "mid-28", name: "Sergio Busquets", position: "MID", era: "legend", nationality: "Spain", color: "#059669" },
  { id: "mid-29", name: "Kaká", position: "MID", era: "legend", nationality: "Brazil", color: "#047857" },
  { id: "mid-30", name: "Claude Makélélé", position: "MID", era: "legend", nationality: "France", color: "#10B981" },
  { id: "mid-31", name: "Patrick Vieira", position: "MID", era: "legend", nationality: "France", color: "#059669" },
  { id: "mid-32", name: "Homare Sawa", position: "MID", era: "legend", nationality: "Japan", color: "#047857" },

  // --- FORWARDS (32) ---
  { id: "fwd-1", name: "Kylian Mbappé", position: "FWD", era: "current", nationality: "France", color: "#DC2626" },
  { id: "fwd-2", name: "Erling Haaland", position: "FWD", era: "current", nationality: "Norway", color: "#B91C1C" },
  { id: "fwd-3", name: "Vinícius Júnior", position: "FWD", era: "current", nationality: "Brazil", color: "#EF4444" },
  { id: "fwd-4", name: "Mohamed Salah", position: "FWD", era: "current", nationality: "Egypt", color: "#DC2626" },
  { id: "fwd-5", name: "Harry Kane", position: "FWD", era: "current", nationality: "England", color: "#B91C1C" },
  { id: "fwd-6", name: "Lamine Yamal", position: "FWD", era: "current", nationality: "Spain", color: "#EF4444" },
  { id: "fwd-7", name: "Bukayo Saka", position: "FWD", era: "current", nationality: "England", color: "#DC2626" },
  { id: "fwd-8", name: "Robert Lewandowski", position: "FWD", era: "current", nationality: "Poland", color: "#B91C1C" },
  { id: "fwd-9", name: "Lautaro Martínez", position: "FWD", era: "current", nationality: "Argentina", color: "#EF4444" },
  { id: "fwd-10", name: "Son Heung-min", position: "FWD", era: "current", nationality: "South Korea", color: "#DC2626" },
  { id: "fwd-11", name: "Rafael Leão", position: "FWD", era: "current", nationality: "Portugal", color: "#B91C1C" },
  { id: "fwd-12", name: "Victor Osimhen", position: "FWD", era: "current", nationality: "Nigeria", color: "#EF4444" },
  { id: "fwd-13", name: "Sophia Smith", position: "FWD", era: "current", nationality: "USA", color: "#DC2626" },
  { id: "fwd-14", name: "Sam Kerr", position: "FWD", era: "current", nationality: "Australia", color: "#B91C1C" },
  { id: "fwd-15", name: "Lionel Messi", position: "FWD", era: "current", nationality: "Argentina", color: "#EF4444" },
  { id: "fwd-16", name: "Cristiano Ronaldo", position: "FWD", era: "current", nationality: "Portugal", color: "#DC2626" },
  { id: "fwd-17", name: "Pelé", position: "FWD", era: "legend", nationality: "Brazil", color: "#B91C1C" },
  { id: "fwd-18", name: "Diego Maradona", position: "FWD", era: "legend", nationality: "Argentina", color: "#EF4444" },
  { id: "fwd-19", name: "Johan Cruyff", position: "FWD", era: "legend", nationality: "Netherlands", color: "#DC2626" },
  { id: "fwd-20", name: "Ronaldo Nazário", position: "FWD", era: "legend", nationality: "Brazil", color: "#B91C1C" },
  { id: "fwd-21", name: "Ronaldinho", position: "FWD", era: "legend", nationality: "Brazil", color: "#EF4444" },
  { id: "fwd-22", name: "Thierry Henry", position: "FWD", era: "legend", nationality: "France", color: "#DC2626" },
  { id: "fwd-23", name: "Marco van Basten", position: "FWD", era: "legend", nationality: "Netherlands", color: "#B91C1C" },
  { id: "fwd-24", name: "Gerd Müller", position: "FWD", era: "legend", nationality: "Germany", color: "#EF4444" },
  { id: "fwd-25", name: "Eusébio", position: "FWD", era: "legend", nationality: "Portugal", color: "#DC2626" },
  { id: "fwd-26", name: "George Best", position: "FWD", era: "legend", nationality: "Northern Ireland", color: "#B91C1C" },
  { id: "fwd-27", name: "Didier Drogba", position: "FWD", era: "legend", nationality: "Ivory Coast", color: "#EF4444" },
  { id: "fwd-28", name: "Wayne Rooney", position: "FWD", era: "legend", nationality: "England", color: "#DC2626" },
  { id: "fwd-29", name: "Marta", position: "FWD", era: "legend", nationality: "Brazil", color: "#B91C1C" },
  { id: "fwd-30", name: "Mia Hamm", position: "FWD", era: "legend", nationality: "USA", color: "#EF4444" },
  { id: "fwd-31", name: "Birgit Prinz", position: "FWD", era: "legend", nationality: "Germany", color: "#DC2626" },
  { id: "fwd-32", name: "Abby Wambach", position: "FWD", era: "legend", nationality: "USA", color: "#B91C1C" },
];

export type FormationKey = "4-3-3" | "4-4-2" | "3-5-2" | "4-2-3-1";

export const FORMATION_COUNTS: Record<FormationKey, Record<PlayerPosition, number>> = {
  "4-3-3": { GK: 1, DEF: 4, MID: 3, FWD: 3 },
  "4-4-2": { GK: 1, DEF: 4, MID: 4, FWD: 2 },
  "3-5-2": { GK: 1, DEF: 3, MID: 5, FWD: 2 },
  "4-2-3-1": { GK: 1, DEF: 4, MID: 5, FWD: 1 },
};

export interface StartingXIResult {
  ok: true;
  formation: FormationKey;
  players: {
    GK: FootballPlayer[];
    DEF: FootballPlayer[];
    MID: FootballPlayer[];
    FWD: FootballPlayer[];
  };
  allEleven: FootballPlayer[];
}

export interface StartingXIError {
  ok: false;
  error: string;
}

/**
 * Generates a valid 11-player Starting XI strictly matching the requested positional formation.
 */
export function buildValidStartingXI(
  pool: FootballPlayer[],
  formation: FormationKey = "4-3-3"
): StartingXIResult | StartingXIError {
  const counts = FORMATION_COUNTS[formation];
  const positions: PlayerPosition[] = ["GK", "DEF", "MID", "FWD"];

  const selected: Record<PlayerPosition, FootballPlayer[]> = {
    GK: [],
    DEF: [],
    MID: [],
    FWD: [],
  };

  for (const pos of positions) {
    const candidates = shuffleArraySecure(pool.filter((p) => p.position === pos));
    if (candidates.length < counts[pos]) {
      return {
        ok: false,
        error: `Need at least ${counts[pos]} ${pos} player${counts[pos] === 1 ? "" : "s"} in your active pool for ${formation} (currently ${candidates.length}).`,
      };
    }
    selected[pos] = candidates.slice(0, counts[pos]);
  }

  return {
    ok: true,
    formation,
    players: selected,
    allEleven: [...selected.GK, ...selected.DEF, ...selected.MID, ...selected.FWD],
  };
}

// ============================================================================
// FOOTBALL CAREER MODE CHALLENGE GENERATOR (48 CHALLENGES + COMPATIBILITY)
// ============================================================================

export type CareerDifficulty = "easy" | "medium" | "hard";
export type CareerCategory = "transfers" | "academy" | "budget" | "tactical" | "rebuild";
export type ClubTier = "giant" | "upper" | "underdog";

export interface CareerClub {
  id: string;
  name: string;
  league: string;
  tier: ClubTier;
  color: string;
}

export interface CareerChallengeRule {
  id: string;
  title: string;
  description: string;
  difficulty: CareerDifficulty;
  category: CareerCategory;
  tags: string[];
  incompatibleTags: string[];
  allowedTiers?: ClubTier[];
}

export interface CareerObjective {
  id: string;
  title: string;
  difficulty: CareerDifficulty;
  allowedTiers: ClubTier[];
  incompatibleTags: string[];
}

export const CAREER_CLUBS: CareerClub[] = [
  // Giants
  { id: "real-madrid", name: "Real Madrid", league: "La Liga", tier: "giant", color: "#FEBE10" },
  { id: "barcelona", name: "Barcelona", league: "La Liga", tier: "giant", color: "#A50044" },
  { id: "man-city", name: "Manchester City", league: "Premier League", tier: "giant", color: "#6CADDF" },
  { id: "arsenal", name: "Arsenal", league: "Premier League", tier: "giant", color: "#EF0107" },
  { id: "liverpool", name: "Liverpool", league: "Premier League", tier: "giant", color: "#C8102E" },
  { id: "bayern-munich", name: "Bayern Munich", league: "Bundesliga", tier: "giant", color: "#DC052D" },
  { id: "psg", name: "Paris Saint-Germain", league: "Ligue 1", tier: "giant", color: "#004170" },
  { id: "inter-milan", name: "Inter Milan", league: "Serie A", tier: "giant", color: "#010E80" },
  // Upper / Sleeping Giants / European Challengers
  { id: "man-united", name: "Manchester United", league: "Premier League", tier: "upper", color: "#DA291C" },
  { id: "chelsea", name: "Chelsea", league: "Premier League", tier: "upper", color: "#034694" },
  { id: "tottenham", name: "Tottenham Hotspur", league: "Premier League", tier: "upper", color: "#132257" },
  { id: "newcastle", name: "Newcastle United", league: "Premier League", tier: "upper", color: "#241F20" },
  { id: "aston-villa", name: "Aston Villa", league: "Premier League", tier: "upper", color: "#670E36" },
  { id: "atletico-madrid", name: "Atlético Madrid", league: "La Liga", tier: "upper", color: "#CB3524" },
  { id: "dortmund", name: "Borussia Dortmund", league: "Bundesliga", tier: "upper", color: "#FDE100" },
  { id: "ac-milan", name: "AC Milan", league: "Serie A", tier: "upper", color: "#FB090B" },
  { id: "juventus", name: "Juventus", league: "Serie A", tier: "upper", color: "#111827" },
  { id: "napoli", name: "Napoli", league: "Serie A", tier: "upper", color: "#12A0D7" },
  { id: "ajax", name: "Ajax", league: "Eredivisie", tier: "upper", color: "#D2122E" },
  { id: "benfica", name: "Benfica", league: "Primeira Liga", tier: "upper", color: "#E30613" },
  // Underdogs / Road to Glory
  { id: "coventry-city", name: "Coventry City", league: "Premier League", tier: "underdog", color: "#00A9E0" },
  { id: "ipswich-town", name: "Ipswich Town", league: "Premier League", tier: "underdog", color: "#0044A9" },
  { id: "hull-city", name: "Hull City", league: "Premier League", tier: "underdog", color: "#F5A623" },
  { id: "sunderland", name: "Sunderland", league: "Premier League", tier: "underdog", color: "#EB172B" },
  { id: "leeds-united", name: "Leeds United", league: "Premier League", tier: "underdog", color: "#FFCD00" },
  { id: "wrexham", name: "Wrexham", league: "EFL League", tier: "underdog", color: "#BA0C2F" },
  { id: "schalke", name: "Schalke 04", league: "2. Bundesliga", tier: "underdog", color: "#004D9D" },
  { id: "paris-fc", name: "Paris FC", league: "Ligue 1", tier: "underdog", color: "#002B5C" },
  { id: "como", name: "Como", league: "Serie A", tier: "underdog", color: "#005BA9" },
  { id: "malaga", name: "Málaga", league: "La Liga 2", tier: "underdog", color: "#0072CE" },
];

export const CAREER_OBJECTIVES: CareerObjective[] = [
  { id: "obj-1", title: "Win your domestic league without save-scumming", difficulty: "medium", allowedTiers: ["giant", "upper"], incompatibleTags: [] },
  { id: "obj-2", title: "Lift a domestic cup trophy in Season 1", difficulty: "easy", allowedTiers: ["giant", "upper", "underdog"], incompatibleTags: [] },
  { id: "obj-3", title: "Qualify for UEFA Champions League football", difficulty: "medium", allowedTiers: ["upper", "underdog"], incompatibleTags: [] },
  { id: "obj-4", title: "Win a Continental Treble (League + Cup + UCL)", difficulty: "hard", allowedTiers: ["giant", "upper"], incompatibleTags: [] },
  { id: "obj-5", title: "Go undefeated at home for an entire league season", difficulty: "hard", allowedTiers: ["giant", "upper", "underdog"], incompatibleTags: [] },
  { id: "obj-6", title: "Finish top 6 in the table and achieve positive goal difference", difficulty: "easy", allowedTiers: ["upper", "underdog"], incompatibleTags: [] },
  { id: "obj-7", title: "Develop a player from your squad to win Player of the Season", difficulty: "medium", allowedTiers: ["giant", "upper", "underdog"], incompatibleTags: [] },
  { id: "obj-8", title: "Take an underdog squad from relegation battle to European qualification within 2 seasons", difficulty: "hard", allowedTiers: ["underdog"], incompatibleTags: [] },
  { id: "obj-9", title: "Retain the league crown while lowering squad average age by 2+ years", difficulty: "hard", allowedTiers: ["giant"], incompatibleTags: ["veteran_xi"] },
  { id: "obj-10", title: "Finish with the best defensive record (fewest goals conceded) in your division", difficulty: "medium", allowedTiers: ["giant", "upper", "underdog"], incompatibleTags: [] },
];

// 48 Original Career Mode Challenges across 5 categories & 3 difficulties
export const CAREER_CHALLENGES: CareerChallengeRule[] = [
  // --- TRANSFERS (10) ---
  {
    id: "tr-1",
    title: "No Transfers for One Season",
    description: "Freeze all incoming permanent transfers during both summer and winter windows; work strictly with current squad and loans.",
    difficulty: "medium",
    category: "transfers",
    tags: ["no_permanent_transfers", "transfer_freeze"],
    incompatibleTags: ["must_sign", "free_agents_only", "big_spender", "marquee_signing", "under21_signings_only"],
  },
  {
    id: "tr-2",
    title: "Complete Transfer Embargo (Zero Signings)",
    description: "No permanent buys, no free agents, and no incoming loans allowed for the entire season.",
    difficulty: "hard",
    category: "transfers",
    tags: ["no_transfers", "no_permanent_transfers", "no_loans", "transfer_freeze"],
    incompatibleTags: ["must_sign", "free_agents_only", "loans_only", "big_spender", "marquee_signing", "under21_signings_only", "domestic_signings_only"],
  },
  {
    id: "tr-3",
    title: "Free Agents & Pre-Contracts Only",
    description: "You may only bring in out-of-contract players on free transfers or end-of-contract pre-agreements.",
    difficulty: "medium",
    category: "transfers",
    tags: ["free_agents_only", "must_sign", "zero_transfer_fee"],
    incompatibleTags: ["no_transfers", "no_permanent_transfers", "loans_only", "academy_only", "marquee_signing", "big_spender"],
  },
  {
    id: "tr-4",
    title: "Loan Army Rule",
    description: "All new first-team additions this season must arrive via 1-year or 2-year loan deals with zero permanent buys.",
    difficulty: "medium",
    category: "transfers",
    tags: ["loans_only", "must_sign", "no_permanent_transfers"],
    incompatibleTags: ["no_transfers", "no_loans", "free_agents_only", "academy_only", "marquee_signing", "big_spender"],
  },
  {
    id: "tr-5",
    title: "One Marquee Signing Cap",
    description: "You are limited to exactly ONE incoming senior transfer for the entire season—spend it wisely on your weakest position.",
    difficulty: "easy",
    category: "transfers",
    tags: ["one_signing_cap", "must_sign"],
    incompatibleTags: ["no_transfers", "no_permanent_transfers", "academy_only", "free_agents_only", "loans_only"],
  },
  {
    id: "tr-6",
    title: "Domestic Market Only",
    description: "Sign players exclusively from clubs in the same country as your league.",
    difficulty: "easy",
    category: "transfers",
    tags: ["domestic_signings_only", "must_sign"],
    incompatibleTags: ["no_transfers", "no_permanent_transfers", "academy_only", "foreign_signings_only"],
  },
  {
    id: "tr-7",
    title: "Under-21 Recruitment Policy",
    description: "Every external signing must be aged 21 or younger at the time of negotiation.",
    difficulty: "medium",
    category: "transfers",
    tags: ["under21_signings_only", "youth_focus", "must_sign"],
    incompatibleTags: ["no_transfers", "no_permanent_transfers", "veteran_xi", "academy_only"],
  },
  {
    id: "tr-8",
    title: "Release-Clause Hunter",
    description: "You can only buy players by triggering an active release clause—no standard transfer negotiations allowed.",
    difficulty: "hard",
    category: "transfers",
    tags: ["release_clause_only", "must_sign"],
    incompatibleTags: ["no_transfers", "no_permanent_transfers", "free_agents_only", "loans_only", "academy_only"],
  },
  {
    id: "tr-9",
    title: "Sell Your Top Scorer",
    description: "Accept the first realistic offer above market value for last season's top goalscorer during the opening window.",
    difficulty: "hard",
    category: "transfers",
    tags: ["sell_star"],
    incompatibleTags: ["no_outgoing_sales"],
  },
  {
    id: "tr-10",
    title: "Realistic Big-Club Bidding Rule",
    description: "Whenever a club ranked above you bids 20%+ above market value for a starter, you must sell within 48 hours.",
    difficulty: "medium",
    category: "transfers",
    tags: ["selling_club"],
    allowedTiers: ["upper", "underdog"],
    incompatibleTags: ["no_outgoing_sales"],
  },

  // --- YOUTH ACADEMY (10) ---
  {
    id: "ac-1",
    title: "Promote 3 Academy Teenagers",
    description: "Promote three 16–18 year olds from your Youth Academy and give each at least 15 appearances this season.",
    difficulty: "easy",
    category: "academy",
    tags: ["youth_focus", "start_teenagers"],
    incompatibleTags: ["veteran_xi"],
  },
  {
    id: "ac-2",
    title: "Academy-Only Signings",
    description: "Disband external senior scouting—every new addition to your club must graduate directly from your Youth Academy.",
    difficulty: "hard",
    category: "academy",
    tags: ["academy_only", "no_permanent_transfers", "youth_focus"],
    incompatibleTags: ["must_sign", "free_agents_only", "loans_only", "big_spender", "veteran_xi", "marquee_signing", "one_signing_cap"],
  },
  {
    id: "ac-3",
    title: "U-23 Matchday Starting XI",
    description: "Every player named in your league Starting XI must be 23 or younger by season's end.",
    difficulty: "hard",
    category: "academy",
    tags: ["youth_focus", "young_xi"],
    incompatibleTags: ["veteran_xi"],
  },
  {
    id: "ac-4",
    title: "Homegrown Core (6+ Local Stars)",
    description: "Start at least six club-trained or domestic-nation players in every league and cup fixture.",
    difficulty: "medium",
    category: "academy",
    tags: ["homegrown_core"],
    incompatibleTags: ["foreign_signings_only"],
  },
  {
    id: "ac-5",
    title: "Teenage Goalkeeper Experiment",
    description: "Promote an academy goalkeeper under age 19 as your undisputed #1 starter in all competitions.",
    difficulty: "hard",
    category: "academy",
    tags: ["youth_focus", "young_gk"],
    incompatibleTags: ["veteran_xi"],
  },
  {
    id: "ac-6",
    title: "Cup Competition = Kids Only",
    description: "Use players aged 21 and under exclusively across all domestic cup matches, no matter the opponent.",
    difficulty: "easy",
    category: "academy",
    tags: ["youth_focus", "cup_kids"],
    incompatibleTags: ["veteran_xi"],
  },
  {
    id: "ac-7",
    title: "Single-Nation Youth Pipeline",
    description: "Send all three youth scouts to one chosen footballing nation and build a 5-player core from that country.",
    difficulty: "medium",
    category: "academy",
    tags: ["youth_focus", "nation_pipeline"],
    incompatibleTags: ["veteran_xi"],
  },
  {
    id: "ac-8",
    title: "Captain a 19-Year-Old",
    description: "Hand the captain's armband to a teenager for the entire campaign.",
    difficulty: "easy",
    category: "academy",
    tags: ["youth_focus"],
    incompatibleTags: ["veteran_xi"],
  },
  {
    id: "ac-9",
    title: "Full 11 Graduates in 3 Seasons",
    description: "Reach a starting line-up containing 11 players generated inside your Youth Academy.",
    difficulty: "hard",
    category: "academy",
    tags: ["academy_only", "youth_focus"],
    incompatibleTags: ["veteran_xi", "big_spender"],
  },
  {
    id: "ac-10",
    title: "Loan-Out & Recall Development",
    description: "Loan out 4 academy prospects for 6 months and integrate at least 2 directly into the first-team rotation in January.",
    difficulty: "easy",
    category: "academy",
    tags: ["youth_focus"],
    incompatibleTags: ["veteran_xi", "no_loans"],
  },

  // --- BUDGET & FINANCE (9) ---
  {
    id: "bu-1",
    title: "Zero Net Spend Balance",
    description: "Finish every transfer window with transfer sales >= transfer spending.",
    difficulty: "medium",
    category: "budget",
    tags: ["zero_net_spend"],
    incompatibleTags: ["big_spender"],
  },
  {
    id: "bu-2",
    title: "Strict Salary Cap",
    description: "Never pay any player more than your existing highest earner; offload or renegotiate anyone exceeding the cap.",
    difficulty: "medium",
    category: "budget",
    tags: ["wage_cap"],
    incompatibleTags: ["big_spender", "marquee_signing"],
  },
  {
    id: "bu-3",
    title: "25% Profit Margin Mandate",
    description: "Finish the season with at least 25% of your starting transfer budget unspent and banked.",
    difficulty: "easy",
    category: "budget",
    tags: ["budget_surplus"],
    incompatibleTags: ["big_spender"],
  },
  {
    id: "bu-4",
    title: "Moneyball Recruitment (78 OVR Cap)",
    description: "You may not sign any player rated higher than 78 OVR—win through tactical fit and player development.",
    difficulty: "hard",
    category: "budget",
    tags: ["low_ovr_cap", "must_sign"],
    incompatibleTags: ["marquee_signing", "no_transfers"],
  },
  {
    id: "bu-5",
    title: "Max €15M Per Signing",
    description: "No single incoming transfer fee may exceed €15M / £12M, even if board funds are higher.",
    difficulty: "medium",
    category: "budget",
    tags: ["fee_cap"],
    incompatibleTags: ["marquee_signing", "big_spender"],
  },
  {
    id: "bu-6",
    title: "Board Financial Audit: Sell Before You Buy",
    description: "Every dollar spent in summer must first be earned through player sales—no pre-spending allowed.",
    difficulty: "medium",
    category: "budget",
    tags: ["zero_net_spend", "sell_first"],
    incompatibleTags: ["big_spender"],
  },
  {
    id: "bu-7",
    title: "Bargain Bin Rebuild (< €5M Players)",
    description: "Rebuild squad depth using exclusively transfers priced under €5M.",
    difficulty: "hard",
    category: "budget",
    tags: ["fee_cap", "budget_underdog"],
    incompatibleTags: ["big_spender", "marquee_signing", "no_transfers"],
  },
  {
    id: "bu-8",
    title: "22-Player Lean Squad",
    description: "Trim the senior roster down to a strict 22 players maximum (including 2 GKs) and manage fatigue cleanly.",
    difficulty: "easy",
    category: "budget",
    tags: ["lean_squad"],
    incompatibleTags: [],
  },
  {
    id: "bu-9",
    title: "Galácticos Reset (Sell 3 Veterans Over 30)",
    description: "Move on three senior players aged 30+ to cut the wage bill before Matchday 4.",
    difficulty: "easy",
    category: "budget",
    tags: ["cut_veterans"],
    incompatibleTags: ["veteran_xi"],
  },

  // --- TACTICAL (10) ---
  {
    id: "ta-1",
    title: "Switch to a Back Three (3-5-2 or 3-4-2-1)",
    description: "Play an aggressive wing-back three-at-the-back system for every league fixture.",
    difficulty: "easy",
    category: "tactical",
    tags: ["back_three_only", "single_tactic"],
    incompatibleTags: ["four_back_strict", "formation_roulette"],
  },
  {
    id: "ta-2",
    title: "Classic 4-4-2 Double Striker Pact",
    description: "Field a rigid 4-4-2 with two traditional center forwards for the full campaign.",
    difficulty: "easy",
    category: "tactical",
    tags: ["four_back_strict", "single_tactic"],
    incompatibleTags: ["back_three_only", "formation_roulette", "strikerless"],
  },
  {
    id: "ta-3",
    title: "Total Football Rotation (5+ Changes Monthly)",
    description: "Never field the exact same starting formation in back-to-back league matches.",
    difficulty: "medium",
    category: "tactical",
    tags: ["formation_roulette"],
    incompatibleTags: ["back_three_only", "four_back_strict", "single_tactic"],
  },
  {
    id: "ta-4",
    title: "Gegenpress High Line",
    description: "Set defensive line and width to high-press 80+ and keep constant press active for at least 60 minutes per match.",
    difficulty: "medium",
    category: "tactical",
    tags: ["high_press"],
    incompatibleTags: ["park_the_bus"],
  },
  {
    id: "ta-5",
    title: "Catenaccio Low Block",
    description: "Set depth below 35, prioritize clean sheets, and win the majority of matches by 1-0 or 2-0 margins.",
    difficulty: "hard",
    category: "tactical",
    tags: ["park_the_bus"],
    incompatibleTags: ["high_press"],
  },
  {
    id: "ta-6",
    title: "Zero Winger / Strikerless False-9 Box",
    description: "Run a narrow midfield diamond or 4-6-0 setup relying on attacking midfielders for goals.",
    difficulty: "hard",
    category: "tactical",
    tags: ["strikerless", "single_tactic"],
    incompatibleTags: ["four_back_strict", "formation_roulette"],
  },
  {
    id: "ta-7",
    title: "Set-Piece & Aerial Dominance",
    description: "Start at least four outfielders taller than 6'2\" (188cm) and prioritize long throws & corners.",
    difficulty: "easy",
    category: "tactical",
    tags: ["tall_squad"],
    incompatibleTags: [],
  },
  {
    id: "ta-8",
    title: "Simulate Away Matches Rule",
    description: "You may only play home games manually; all away league matches must be quick-simulated or tactical-view.",
    difficulty: "medium",
    category: "tactical",
    tags: ["sim_away"],
    incompatibleTags: ["sim_all_season"],
  },
  {
    id: "ta-9",
    title: "Full Season Tactical Sim Director",
    description: "Play zero minutes on the controller—act strictly as Director of Football via Calendar & Match Sim.",
    difficulty: "hard",
    category: "tactical",
    tags: ["sim_all_season"],
    incompatibleTags: ["sim_away", "high_press"],
  },
  {
    id: "ta-10",
    title: "Retrain a Star Out of Position",
    description: "Convert a starter into an unfamiliar role (e.g., wing-back to CM or winger to striker) for the season.",
    difficulty: "easy",
    category: "tactical",
    tags: ["position_convert"],
    incompatibleTags: [],
  },

  // --- REBUILD & SPECIAL (9) ---
  {
    id: "rb-1",
    title: "Veteran Last Dance XI (Avg Age 28+)",
    description: "Only start players aged 26 or older in your best XI—give one last title shot to seasoned veterans.",
    difficulty: "medium",
    category: "rebuild",
    tags: ["veteran_xi"],
    incompatibleTags: [
      "youth_focus",
      "academy_only",
      "start_teenagers",
      "young_xi",
      "young_gk",
      "cup_kids",
      "nation_pipeline",
      "under21_signings_only",
      "cut_veterans",
    ],
  },
  {
    id: "rb-2",
    title: "Fallen Giant Restoration",
    description: "Take a former top-flight champion currently outside the title race and return them to European nights within 2 seasons.",
    difficulty: "medium",
    category: "rebuild",
    tags: ["rebuild_story"],
    allowedTiers: ["upper", "underdog"],
    incompatibleTags: [],
  },
  {
    id: "rb-3",
    title: "Golden Boot Hunt With an Unlikely #9",
    description: "Win the league Golden Boot with a striker rated 79 OVR or lower at season start.",
    difficulty: "hard",
    category: "rebuild",
    tags: ["underdog_striker"],
    incompatibleTags: ["strikerless"],
  },
  {
    id: "rb-4",
    title: "Strict Realistic Injury & Fatigue Protocol",
    description: "Benched any player starting below 88% sharpness/stamina—rotate deeply through December and cup ties.",
    difficulty: "easy",
    category: "rebuild",
    tags: ["rotation_rule"],
    incompatibleTags: [],
  },
  {
    id: "rb-5",
    title: "No Restart Rule (Ironman Mode)",
    description: "Play every fixture in a single take—red cards, last-minute defeats, and long injuries stand permanently.",
    difficulty: "easy",
    category: "rebuild",
    tags: ["ironman"],
    incompatibleTags: [],
  },
  {
    id: "rb-6",
    title: "Club Legend Homecoming",
    description: "Re-sign one former academy product or fan-favorite veteran previously sold by your club and make them captain.",
    difficulty: "easy",
    category: "rebuild",
    tags: ["homecoming", "must_sign"],
    incompatibleTags: ["no_transfers", "no_permanent_transfers", "academy_only"],
  },
  {
    id: "rb-7",
    title: "Lower-Tier Promotion Sprint",
    description: "Achieve automatic promotion or playoff glory without exceeding the division's median squad rating.",
    difficulty: "medium",
    category: "rebuild",
    tags: ["promotion_sprint"],
    allowedTiers: ["underdog"],
    incompatibleTags: ["marquee_signing"],
  },
  {
    id: "rb-8",
    title: "Out-of-Market Gem Focus (Americas & Asia)",
    description: "Scout and sign at least 3 starters exclusively from leagues outside Europe's top five divisions.",
    difficulty: "medium",
    category: "rebuild",
    tags: ["foreign_signings_only", "must_sign"],
    incompatibleTags: ["no_transfers", "no_permanent_transfers", "domestic_signings_only", "homegrown_core", "academy_only"],
  },
  {
    id: "rb-9",
    title: "Keep Every First-Team Star (Hands-Off Rebuild)",
    description: "Reject every single bid for your current starting XI during Year 1 and win through tactical cohesion.",
    difficulty: "easy",
    category: "rebuild",
    tags: ["no_outgoing_sales"],
    incompatibleTags: ["sell_star", "selling_club", "zero_net_spend", "sell_first"],
  },
];

export interface GeneratedCareerSetup {
  club: CareerClub;
  objective: CareerObjective;
  primaryChallenge: CareerChallengeRule;
  secondaryChallenge: CareerChallengeRule;
  difficultyLabel: string;
}

/**
 * Checks whether two Career Mode rules conflict with each other, an objective, or a club tier.
 */
export function areCareerRulesCompatible(
  ruleA: CareerChallengeRule,
  ruleB: CareerChallengeRule,
  objective?: CareerObjective,
  club?: CareerClub
): boolean {
  if (ruleA.id === ruleB.id) return false;

  const hasConflictAB =
    ruleA.incompatibleTags.some((tag) => ruleB.tags.includes(tag)) ||
    ruleB.incompatibleTags.some((tag) => ruleA.tags.includes(tag));
  if (hasConflictAB) return false;

  if (club) {
    if (ruleA.allowedTiers && !ruleA.allowedTiers.includes(club.tier)) return false;
    if (ruleB.allowedTiers && !ruleB.allowedTiers.includes(club.tier)) return false;
    if (objective && !objective.allowedTiers.includes(club.tier)) return false;
  }

  if (objective) {
    const objConflict =
      objective.incompatibleTags.some((t) => ruleA.tags.includes(t) || ruleB.tags.includes(t));
    if (objConflict) return false;
  }

  return true;
}

/**
 * Generates a complete, guaranteed non-contradictory Career Mode challenge
 * combining Club + Season Objective + Primary & Secondary Challenges.
 */
export function generateCompatibleCareerChallenge(options?: {
  difficulty?: CareerDifficulty | "all";
  category?: CareerCategory | "all";
  clubId?: string;
}): GeneratedCareerSetup {
  const difficultyFilter = options?.difficulty && options.difficulty !== "all" ? options.difficulty : null;
  const categoryFilter = options?.category && options.category !== "all" ? options.category : null;

  const matchingClubs = options?.clubId
    ? CAREER_CLUBS.filter((c) => c.id === options.clubId)
    : CAREER_CLUBS;

  const clubsPool = matchingClubs.length > 0 ? matchingClubs : CAREER_CLUBS;

  // Deterministic bounded search over cryptographically shuffled pools
  for (let attempt = 0; attempt < 60; attempt++) {
    const club = clubsPool[getSecureRandomInt(clubsPool.length)];
    const validObjectives = CAREER_OBJECTIVES.filter(
      (obj) =>
        obj.allowedTiers.includes(club.tier) &&
        (!difficultyFilter || obj.difficulty === difficultyFilter || difficultyFilter === "easy")
    );
    const objPool = validObjectives.length > 0 ? validObjectives : CAREER_OBJECTIVES.filter((o) => o.allowedTiers.includes(club.tier));
    const objective = objPool[getSecureRandomInt(objPool.length)];

    const eligiblePrimary = CAREER_CHALLENGES.filter(
      (c) =>
        (!difficultyFilter || c.difficulty === difficultyFilter) &&
        (!categoryFilter || c.category === categoryFilter) &&
        (!c.allowedTiers || c.allowedTiers.includes(club.tier)) &&
        !objective.incompatibleTags.some((t) => c.tags.includes(t))
    );
    if (eligiblePrimary.length === 0) continue;

    const primary = eligiblePrimary[getSecureRandomInt(eligiblePrimary.length)];
    const eligibleSecondary = shuffleArraySecure(
      CAREER_CHALLENGES.filter(
        (c) =>
          (!difficultyFilter || c.difficulty === difficultyFilter) &&
          areCareerRulesCompatible(primary, c, objective, club)
      )
    );

    if (eligibleSecondary.length > 0) {
      const secondary = eligibleSecondary[0];
      return {
        club,
        objective,
        primaryChallenge: primary,
        secondaryChallenge: secondary,
        difficultyLabel:
          difficultyFilter ||
          (primary.difficulty === "hard" || secondary.difficulty === "hard"
            ? "hard"
            : primary.difficulty === "medium" || secondary.difficulty === "medium"
            ? "medium"
            : "easy"),
      };
    }
  }

  // Safe guaranteed compatible fallback if extreme narrow filter produced no pair
  const fallbackClub = clubsPool[0];
  const fallbackObj = CAREER_OBJECTIVES.find((o) => o.allowedTiers.includes(fallbackClub.tier)) || CAREER_OBJECTIVES[1];
  const fallbackPrimary = CAREER_CHALLENGES.find((c) => c.id === "rb-5")!;
  const fallbackSecondary = CAREER_CHALLENGES.find((c) => c.id === "ac-1")!;
  return {
    club: fallbackClub,
    objective: fallbackObj,
    primaryChallenge: fallbackPrimary,
    secondaryChallenge: fallbackSecondary,
    difficultyLabel: difficultyFilter || "medium",
  };
}
