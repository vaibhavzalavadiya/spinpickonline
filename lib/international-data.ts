import { WheelEntry } from "./types";
import {
  WORLD_FOOTBALL_CLUB_ENTRIES,
  PREMIER_LEAGUE_2026_27_ENTRIES,
  FOOTBALL_PRESETS,
} from "./football-data";
import type { WheelPresetMode } from "@/components/HomeWheel";

const PALETTE = [
  "#2563EB",
  "#DC2626",
  "#16A34A",
  "#D97706",
  "#9333EA",
  "#0D9488",
  "#E11D48",
  "#4F46E5",
];

function makeEntries(prefix: string, labels: string[], weights?: number[]): WheelEntry[] {
  return labels.map((label, idx) => ({
    id: `${prefix}-${idx + 1}`,
    label,
    color: PALETTE[idx % PALETTE.length],
    ...(weights?.[idx] && weights[idx] > 1 ? { weight: weights[idx] } : {}),
  }));
}

// ============================================================================
// 1. SPANISH (/ruleta-aleatoria) — 8 NATIVE PRESETS
// ============================================================================

export const ES_HUB_PRESETS: WheelPresetMode[] = [
  {
    id: "es-nombres",
    label: "Nombres",
    entries: makeEntries("es-n", ["Lucía", "Mateo", "Sofía", "Lucas", "Valentina", "Diego", "Camila", "Hugo"]),
  },
  {
    id: "es-si-no",
    label: "Sí o No",
    entries: [
      { id: "es-sn-1", label: "Sí", color: "#16A34A" },
      { id: "es-sn-2", label: "No", color: "#DC2626" },
      { id: "es-sn-3", label: "Sí", color: "#2563EB" },
      { id: "es-sn-4", label: "No", color: "#D97706" },
    ],
  },
  {
    id: "es-sorteo",
    label: "Sorteo",
    entries: makeEntries(
      "es-sr",
      ["Premio Mayor", "Vale Regalo", "Turno Extra", "Sorpresa", "Envío Gratis", "Gira Otra Vez"],
      [1, 2, 3, 2, 2, 2]
    ),
  },
  {
    id: "es-equipos",
    label: "Equipos",
    entries: makeEntries("es-eq", ["Equipo Rojo", "Equipo Azul", "Equipo Verde", "Equipo Dorado", "Equipo Naranja", "Equipo Violeta"]),
  },
  {
    id: "es-numeros",
    label: "Números",
    entries: makeEntries("es-num", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]),
  },
  {
    id: "es-comida",
    label: "Comida",
    entries: makeEntries("es-com", ["Tacos", "Pizza", "Hamburguesa", "Sushi", "Pasta", "Paella", "Empanadas", "Ensalada"]),
  },
  {
    id: "es-retos",
    label: "Retos",
    entries: makeEntries("es-ret", [
      "Contar un chiste",
      "Responder verdad",
      "Imitar a un famoso",
      "Elegir siguiente turno",
      "Cantar 10 segundos",
      "Reto libre",
    ]),
  },
  {
    id: "es-futbol",
    label: "Fútbol",
    entries: WORLD_FOOTBALL_CLUB_ENTRIES.slice(0, 12),
  },
];

// ============================================================================
// 2. GERMAN (/zufallsrad) — 7 NATIVE PRESETS
// ============================================================================

export const DE_PRESETS: WheelPresetMode[] = [
  {
    id: "de-namen",
    label: "Namen",
    entries: makeEntries("de-n", ["Lukas", "Emma", "Jonas", "Hannah", "Leon", "Mia", "Paul", "Lina"]),
  },
  {
    id: "de-ja-nein",
    label: "Ja oder Nein",
    entries: [
      { id: "de-jn-1", label: "Ja", color: "#16A34A" },
      { id: "de-jn-2", label: "Nein", color: "#DC2626" },
      { id: "de-jn-3", label: "Ja", color: "#2563EB" },
      { id: "de-jn-4", label: "Nein", color: "#D97706" },
    ],
  },
  {
    id: "de-zahlen",
    label: "Zahlen",
    entries: makeEntries("de-z", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]),
  },
  {
    id: "de-teams",
    label: "Teams",
    entries: makeEntries("de-t", ["Team Blau", "Team Rot", "Team Grün", "Team Gold", "Team Silber", "Team Lila"]),
  },
  {
    id: "de-verlosung",
    label: "Verlosung",
    entries: makeEntries(
      "de-v",
      ["Hauptgewinn", "Gutschein", "Überraschung", "Bonus-Dreh", "Freilos", "Trostpreis"],
      [1, 2, 2, 2, 3, 2]
    ),
  },
  {
    id: "de-essen",
    label: "Essen",
    entries: makeEntries("de-e", ["Pizza", "Döner", "Burger", "Sushi", "Pasta", "Schnitzel", "Salat", "Tacos"]),
  },
  {
    id: "de-aufgaben",
    label: "Aufgaben",
    entries: makeEntries("de-a", [
      "10 Liegestütze",
      "Wahrheit sagen",
      "Lied summen",
      "Witz erzählen",
      "Nächsten wählen",
      "Joker ziehen",
    ]),
  },
];

// ============================================================================
// 3. INDONESIAN (/roda-putar) — 8 NATIVE PRESETS
// ============================================================================

export const ID_PRESETS: WheelPresetMode[] = [
  {
    id: "id-nama",
    label: "Nama",
    entries: makeEntries("id-n", ["Budi", "Siti", "Andi", "Dewi", "Rizky", "Putri", "Bagas", "Nadia"]),
  },
  {
    id: "id-ya-tidak",
    label: "Ya atau Tidak",
    entries: [
      { id: "id-yt-1", label: "Ya", color: "#16A34A" },
      { id: "id-yt-2", label: "Tidak", color: "#DC2626" },
      { id: "id-yt-3", label: "Ya", color: "#2563EB" },
      { id: "id-yt-4", label: "Tidak", color: "#D97706" },
    ],
  },
  {
    id: "id-angka",
    label: "Angka",
    entries: makeEntries("id-a", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]),
  },
  {
    id: "id-undian",
    label: "Undian",
    entries: makeEntries(
      "id-u",
      ["Hadiah Utama", "Voucher Belanja", "Pulsa Gratis", "Bonus Putar", "Merchandise", "Coba Lagi"],
      [1, 2, 2, 2, 2, 3]
    ),
  },
  {
    id: "id-kelompok",
    label: "Kelompok",
    entries: makeEntries("id-k", ["Tim Merah", "Tim Biru", "Tim Hijau", "Tim Kuning", "Tim Ungu", "Tim Oranye"]),
  },
  {
    id: "id-makanan",
    label: "Makanan",
    entries: makeEntries("id-m", ["Nasi Goreng", "Bakso", "Sate Ayam", "Mie Ayam", "Rendang", "Soto", "Martabak", "Seblak"]),
  },
  {
    id: "id-tantangan",
    label: "Tantangan",
    entries: makeEntries("id-t", [
      "Nyanyi 10 detik",
      "Jawab jujur",
      "Cerita lucu",
      "Pilih teman berikutnya",
      "Tantangan bebas",
      "Kartu aman",
    ]),
  },
  {
    id: "id-sepak-bola",
    label: "Sepak Bola",
    entries: WORLD_FOOTBALL_CLUB_ENTRIES.slice(0, 12),
  },
];

// ============================================================================
// 4. PORTUGUESE (/roda-da-sorte) — 7 NATIVE PRESETS
// ============================================================================

export const PT_PRESETS: WheelPresetMode[] = [
  {
    id: "pt-nomes",
    label: "Nomes",
    entries: makeEntries("pt-n", ["Lucas", "Mariana", "Gabriel", "Ana", "Rafael", "Júlia", "Matheus", "Beatriz"]),
  },
  {
    id: "pt-sim-nao",
    label: "Sim ou Não",
    entries: [
      { id: "pt-sn-1", label: "Sim", color: "#16A34A" },
      { id: "pt-sn-2", label: "Não", color: "#DC2626" },
      { id: "pt-sn-3", label: "Sim", color: "#2563EB" },
      { id: "pt-sn-4", label: "Não", color: "#D97706" },
    ],
  },
  {
    id: "pt-numeros",
    label: "Números",
    entries: makeEntries("pt-num", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]),
  },
  {
    id: "pt-sorteio",
    label: "Sorteio",
    entries: makeEntries(
      "pt-s",
      ["Prêmio Principal", "Vale-Presente", "Giro Extra", "Brinde Surpresa", "Frete Grátis", "Tente Outra Vez"],
      [1, 2, 3, 2, 2, 2]
    ),
  },
  {
    id: "pt-times",
    label: "Times",
    entries: makeEntries("pt-t", ["Time Azul", "Time Vermelho", "Time Verde", "Time Amarelo", "Time Roxo", "Time Laranja"]),
  },
  {
    id: "pt-comida",
    label: "Comida",
    entries: makeEntries("pt-c", ["Pizza", "Hambúrguer", "Churrasco", "Sushi", "Açaí", "Lasanha", "Tacos", "Pastel"]),
  },
  {
    id: "pt-desafios",
    label: "Desafios",
    entries: makeEntries("pt-d", [
      "Contar uma piada",
      "Responder verdade",
      "Cantar um refrão",
      "Escolher o próximo",
      "Imitar alguém",
      "Passe livre",
    ]),
  },
];

// ============================================================================
// 5. FRENCH (/roue-aleatoire) — 7 NATIVE PRESETS
// ============================================================================

export const FR_PRESETS: WheelPresetMode[] = [
  {
    id: "fr-prenoms",
    label: "Prénoms",
    entries: makeEntries("fr-p", ["Camille", "Léo", "Chloé", "Lucas", "Manon", "Nathan", "Léa", "Hugo"]),
  },
  {
    id: "fr-oui-non",
    label: "Oui ou Non",
    entries: [
      { id: "fr-on-1", label: "Oui", color: "#16A34A" },
      { id: "fr-on-2", label: "Non", color: "#DC2626" },
      { id: "fr-on-3", label: "Oui", color: "#2563EB" },
      { id: "fr-on-4", label: "Non", color: "#D97706" },
    ],
  },
  {
    id: "fr-nombres",
    label: "Nombres",
    entries: makeEntries("fr-n", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]),
  },
  {
    id: "fr-tirage",
    label: "Tirage au sort",
    entries: makeEntries(
      "fr-t",
      ["Grand Lot", "Carte Cadeau", "Tour Bonus", "Cadeau Surprise", "Livraison Offerte", "Rejouer"],
      [1, 2, 3, 2, 2, 2]
    ),
  },
  {
    id: "fr-equipes",
    label: "Équipes",
    entries: makeEntries("fr-eq", ["Équipe Bleue", "Équipe Rouge", "Équipe Verte", "Équipe Or", "Équipe Violette", "Équipe Orange"]),
  },
  {
    id: "fr-repas",
    label: "Repas",
    entries: makeEntries("fr-r", ["Pizza", "Burgers", "Sushis", "Crêpes", "Pâtes", "Tacos", "Salade", "Couscous"]),
  },
  {
    id: "fr-defis",
    label: "Défis",
    entries: makeEntries("fr-d", [
      "Raconter une blague",
      "Action ou Vérité",
      "Chanter 10 secondes",
      "Choisir le prochain",
      "Faire une imitation",
      "Joker",
    ]),
  },
];

// ============================================================================
// SPECIALIZED DATA FOR THE 7 NEW SPANISH TOOLS
// ============================================================================

export const ES_NAME_PICKER_ENTRIES: WheelEntry[] = makeEntries("es-np", [
  "Alejandro",
  "María",
  "Carlos",
  "Lucía",
  "Sofía",
  "Mateo",
  "Valentina",
  "Andrés",
]);

export const ES_NAME_PICKER_PRESETS: WheelPresetMode[] = [
  { id: "es-clase", label: "Alumnos de Clase", entries: ES_NAME_PICKER_ENTRIES },
  {
    id: "es-familia",
    label: "Familia y Amigos",
    entries: makeEntries("es-fam", ["Mamá", "Papá", "Abuela", "Hermano", "Prima", "Tío", "José", "Paula"]),
  },
  {
    id: "es-oficina",
    label: "Equipo de Trabajo",
    entries: makeEntries("es-of", ["Diseño", "Desarrollo", "Marketing", "Ventas", "Soporte", "Producto"]),
  },
];

export const ES_SORTEO_PARTICIPANTS: WheelEntry[] = makeEntries("es-sp", [
  "@lucia_m",
  "@mateo_99",
  "@sofia.fit",
  "@carlos_ok",
  "@valentina_art",
  "@diego_tv",
  "@paula_g",
  "@andres.dev",
]);

export const ES_SORTEO_PRIZES: WheelEntry[] = makeEntries(
  "es-pr",
  ["1.º Premio Especial", "Tarjeta Regalo 50 €", "Tarjeta Regalo 20 €", "Pack Sorpresa", "2x Participaciones", "Premio Extra"],
  [1, 1, 2, 3, 2, 2]
);

export const ES_YES_NO_BASE: WheelEntry[] = [
  { id: "es-yn-1", label: "Sí", color: "#16A34A" },
  { id: "es-yn-2", label: "No", color: "#DC2626" },
  { id: "es-yn-3", label: "Sí", color: "#2563EB" },
  { id: "es-yn-4", label: "No", color: "#D97706" },
];

export const ES_YES_NO_MAYBE: WheelEntry[] = [
  { id: "es-ynm-1", label: "Sí", color: "#16A34A" },
  { id: "es-ynm-2", label: "No", color: "#DC2626" },
  { id: "es-ynm-3", label: "Tal vez", color: "#7C3AED" },
  { id: "es-ynm-4", label: "Sí", color: "#2563EB" },
  { id: "es-ynm-5", label: "No", color: "#D97706" },
  { id: "es-ynm-6", label: "Tal vez", color: "#0D9488" },
];

export const ES_TEAM_DEFAULT_ENTRIES: WheelEntry[] = makeEntries("es-tm", [
  "Lucía",
  "Mateo",
  "Sofía",
  "Lucas",
  "Valentina",
  "Diego",
  "Camila",
  "Andrés",
]);

export const ES_SHAREABLE_PRESETS: WheelPresetMode[] = [
  {
    id: "es-comp-nombres",
    label: "Lista de Nombres",
    entries: ES_NAME_PICKER_ENTRIES,
  },
  {
    id: "es-comp-premios",
    label: "Premios Ponderados",
    entries: ES_SORTEO_PRIZES,
  },
  {
    id: "es-comp-cena",
    label: "¿Qué cenamos?",
    entries: ES_HUB_PRESETS[5].entries,
  },
];

// Verified 2026/27 La Liga clubs (promoted: Deportivo La Coruña, Racing Santander, Málaga)
export const LA_LIGA_2026_27_ENTRIES: WheelEntry[] = makeEntries("es-laliga", [
  "Alavés",
  "Athletic Club",
  "Atlético de Madrid",
  "FC Barcelona",
  "Celta de Vigo",
  "Deportivo La Coruña",
  "Elche",
  "Espanyol",
  "Getafe",
  "Levante",
  "Málaga",
  "Osasuna",
  "Racing de Santander",
  "Rayo Vallecano",
  "Real Betis",
  "Real Madrid",
  "Real Sociedad",
  "Sevilla",
  "Valencia",
  "Villarreal",
]);

export const LATAM_CLASSIC_CLUBS_ENTRIES: WheelEntry[] = makeEntries("es-latam", [
  "Boca Juniors",
  "River Plate",
  "Flamengo",
  "Palmeiras",
  "Club América",
  "Chivas Guadalajara",
  "Tigres UANL",
  "Cruz Azul",
  "Nacional",
  "Peñarol",
  "Colo-Colo",
  "Atlético Nacional",
]);

export const ES_CAREER_MODE_ENTRIES: WheelEntry[] = makeEntries("es-career", [
  "Sin fichajes en la 1.ª temporada",
  "Solo cantera y juveniles",
  "Solo agentes libres",
  "Vende a tu máximo goleador",
  "Solo jugadores cedidos",
  "Máximo 1 fichaje estrella",
  "Presupuesto neto en cero",
  "Cambiar a defensa de 3 centrales",
]);

export const ES_FOOTBALL_PRESETS: WheelPresetMode[] = [
  { id: "es-laliga-26-27", label: "LaLiga 2026/27 (20 clubes)", entries: LA_LIGA_2026_27_ENTRIES },
  { id: "es-mundo", label: "Clubes Internacionales", entries: WORLD_FOOTBALL_CLUB_ENTRIES },
  { id: "es-premier-26-27", label: "Premier League 2026/27", entries: PREMIER_LEAGUE_2026_27_ENTRIES },
  { id: "es-latam", label: "Clubes de Latinoamérica", entries: LATAM_CLASSIC_CLUBS_ENTRIES },
  {
    id: "es-leyendas",
    label: "Leyendas del Fútbol",
    entries: FOOTBALL_PRESETS.find((p) => p.id === "football-legends")?.entries || [],
  },
  { id: "es-carrera", label: "Retos Modo Carrera", entries: ES_CAREER_MODE_ENTRIES },
];
