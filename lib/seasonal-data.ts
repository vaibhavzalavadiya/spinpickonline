import { shuffleArraySecure, getSecureRandomInt } from "./wheel-utils";

// ============================================================================
// CHRISTMAS GIFT EXCHANGE WHEEL DATA
// ============================================================================

export interface WhiteElephantAction {
  id: string;
  label: string;
  description: string;
  color: string;
}

export const CHRISTMAS_GIFT_DEFAULT_PARTICIPANTS: string[] = [
  "Emma",
  "Liam",
  "Olivia",
  "Noah",
  "Sophia",
  "Lucas",
  "Ava",
  "Mason",
];

export const GIFT_BUDGET_PRESETS: string[] = [
  "$15 & Under",
  "$25 Classic Swap",
  "$50 Premium Gift",
  "Homemade / Regift Only",
];

export const WHITE_ELEPHANT_ACTIONS: WhiteElephantAction[] = [
  {
    id: "open-wrapped",
    label: "Open Any Wrapped Gift",
    description: "Pick any unopened gift from under the tree and reveal it to the group.",
    color: "#DC2626",
  },
  {
    id: "steal-any",
    label: "Steal Any Unlocked Gift",
    description: "Take a gift already opened by another guest (that player picks or steals next).",
    color: "#15803D",
  },
  {
    id: "swap-left",
    label: "Swap With Person to Your Left",
    description: "Trade your current gift—or turn privilege—with the guest sitting to your left.",
    color: "#B45309",
  },
  {
    id: "host-wild-card",
    label: "Mystery Tag Pick",
    description: "Grab the wrapped gift closest to the top or smallest box in the pile.",
    color: "#1D4ED8",
  },
  {
    id: "double-peek",
    label: "Shake & Guess Two Boxes",
    description: "Inspect and shake two wrapped boxes before choosing one to unwrap.",
    color: "#7C3AED",
  },
  {
    id: "protect-gift",
    label: "Snow Globe Shield (Safe Hold)",
    description: "Open a new box (or lock your current gift) against one future steal.",
    color: "#0F766E",
  },
  {
    id: "blind-trade",
    label: "Blind Swap (Unwrap Last)",
    description: "Force a trade between any two players before choosing a remaining wrapped parcel.",
    color: "#BE123C",
  },
  {
    id: "keep-current",
    label: "Santa's Keeper",
    description: "Unwrap your gift and hold it steady until the final round swap opens.",
    color: "#166534",
  },
];

// ============================================================================
// SECRET SANTA SOLVER & PRIVACY-SAFE TYPES
// ============================================================================

export interface SecretSantaParticipant {
  id: string;
  name: string;
}

export interface SecretSantaExclusion {
  idA: string;
  idB: string;
}

export interface SecretSantaAssignment {
  giverId: string;
  giverName: string;
  receiverId: string;
  receiverName: string;
}

export type SecretSantaDrawResult =
  | {
      ok: true;
      assignments: SecretSantaAssignment[];
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Normalizes and parses raw bulk participant text (newlines or commas).
 */
export function parseParticipantLines(rawText: string): string[] {
  return rawText
    .split(/[\n,]+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Finds duplicate names (case-insensitive) cleanly.
 */
export function findDuplicateParticipantNames(names: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const name of names) {
    const key = name.trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) {
      duplicates.add(name.trim());
    }
    seen.add(key);
  }
  return Array.from(duplicates);
}

/**
 * Disambiguates duplicate names with #2, #3 suffixes so every participant is distinct.
 */
export function disambiguateDuplicateNames(names: string[]): string[] {
  const counts = new Map<string, number>();
  const totals = new Map<string, number>();
  for (const raw of names) {
    const clean = raw.trim();
    const key = clean.toLowerCase();
    if (!clean) continue;
    totals.set(key, (totals.get(key) || 0) + 1);
  }

  const out: string[] = [];
  for (const raw of names) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    const n = (counts.get(key) || 0) + 1;
    counts.set(key, n);
    if ((totals.get(key) || 0) > 1 && n > 1) {
      out.push(`${clean} (${n})`);
    } else {
      out.push(clean);
    }
  }
  return out;
}

/**
 * Generates a valid cryptographically randomized Secret Santa 1-to-1 bijection:
 * - Minimum 3 distinct participants
 * - Never assigns anyone to themselves
 * - Respects bidirectional exclusions (couples / family / roommates)
 * - Detects impossible constraint graphs with clear actionable explanation
 */
export function generateSecretSantaAssignments(
  participants: SecretSantaParticipant[],
  exclusions: SecretSantaExclusion[] = []
): SecretSantaDrawResult {
  const cleanParticipants = participants
    .map((p) => ({ id: p.id, name: p.name.trim() }))
    .filter((p) => p.name.length > 0);

  if (cleanParticipants.length < 3) {
    return {
      ok: false,
      error: "Add at least 3 participants for a genuine Secret Santa draw (with 2 people, everyone automatically knows who drew them).",
    };
  }

  const duplicateNames = findDuplicateParticipantNames(cleanParticipants.map((p) => p.name));
  if (duplicateNames.length > 0) {
    return {
      ok: false,
      error: `Duplicate participant name${duplicateNames.length > 1 ? "s" : ""} found (${duplicateNames.join(", ")}). Rename duplicates or auto-number them so nobody draws the wrong person.`,
    };
  }

  const n = cleanParticipants.length;
  const blockedMap = new Map<string, Set<string>>();
  for (const p of cleanParticipants) {
    blockedMap.set(p.id, new Set([p.id]));
  }
  for (const ex of exclusions) {
    blockedMap.get(ex.idA)?.add(ex.idB);
    blockedMap.get(ex.idB)?.add(ex.idA);
  }

  // Adjacency check: can every giver pick at least 1 receiver, and can every receiver be picked by at least 1 giver?
  const outgoing: number[][] = Array.from({ length: n }, () => []);
  const incomingCount = new Array<number>(n).fill(0);

  for (let i = 0; i < n; i++) {
    const blocked = blockedMap.get(cleanParticipants[i].id)!;
    for (let j = 0; j < n; j++) {
      if (!blocked.has(cleanParticipants[j].id)) {
        outgoing[i].push(j);
        incomingCount[j] += 1;
      }
    }
    if (outgoing[i].length === 0) {
      return {
        ok: false,
        error: `Impossible constraint: ${cleanParticipants[i].name} is excluded from every possible recipient. Remove at least one exclusion involving ${cleanParticipants[i].name}.`,
      };
    }
  }

  for (let j = 0; j < n; j++) {
    if (incomingCount[j] === 0) {
      return {
        ok: false,
        error: `Impossible constraint: nobody can be assigned to buy a gift for ${cleanParticipants[j].name}. Remove at least one exclusion involving ${cleanParticipants[j].name}.`,
      };
    }
  }

  // Randomized MRV backtracking search (guaranteed exact complete matching if one exists)
  const giverOrder = Array.from({ length: n }, (_, idx) => idx);
  const shuffledOptions = outgoing.map((opts) => shuffleArraySecure(opts));
  const assignedTo = new Array<number>(n).fill(-1);
  const usedReceiver = new Array<boolean>(n).fill(false);

  // Sort givers so most constrained people are assigned first, randomized for ties
  const mrvOrder = shuffleArraySecure(giverOrder).sort(
    (a, b) => shuffledOptions[a].length - shuffledOptions[b].length
  );

  let steps = 0;
  const MAX_STEPS = 50000;

  function backtrack(depth: number): boolean {
    if (depth === n) return true;
    steps += 1;
    if (steps > MAX_STEPS) return false;

    const giverIdx = mrvOrder[depth];
    const candidates = shuffledOptions[giverIdx];
    for (const recvIdx of candidates) {
      if (usedReceiver[recvIdx]) continue;
      assignedTo[giverIdx] = recvIdx;
      usedReceiver[recvIdx] = true;
      if (backtrack(depth + 1)) return true;
      usedReceiver[recvIdx] = false;
      assignedTo[giverIdx] = -1;
    }
    return false;
  }

  if (!backtrack(0)) {
    return {
      ok: false,
      error: "No valid Secret Santa matching exists with this combination of exclusions (two or more groups cannot swap without violating an exclusion rule). Remove one exclusion pair and try again.",
    };
  }

  const assignments: SecretSantaAssignment[] = cleanParticipants.map((giver, idx) => {
    const receiver = cleanParticipants[assignedTo[idx]];
    return {
      giverId: giver.id,
      giverName: giver.name,
      receiverId: receiver.id,
      receiverName: receiver.name,
    };
  });

  return { ok: true, assignments };
}

// ============================================================================
// CHRISTMAS PARTY CHALLENGE WHEEL (64 ORIGINAL CHALLENGES)
// ============================================================================

export type PartyAudience = "family" | "friends" | "office" | "kids";
export type PartyChallengeType = "trivia" | "charades" | "funny" | "icebreaker";

export interface ChristmasPartyChallenge {
  id: string;
  label: string;
  prompt: string;
  type: PartyChallengeType;
  audiences: PartyAudience[];
  triviaAnswer?: string;
  color: string;
}

export const CHRISTMAS_PARTY_CHALLENGES: ChristmasPartyChallenge[] = [
  // --- TRIVIA (16) ---
  {
    id: "cp-tr-1",
    label: "Eggnog Origin Trivia",
    prompt: "Christmas Trivia: Which country popularized eggnog in winter taverns before it became a North American holiday staple?",
    type: "trivia",
    audiences: ["family", "friends", "office"],
    triviaAnswer: "England (evolved from medieval 'posset', a warm spiced milk & ale drink).",
    color: "#DC2626",
  },
  {
    id: "cp-tr-2",
    label: "Jingle Bells History",
    prompt: "Christmas Trivia: Jingle Bells was originally written in 1857 for which holiday—Christmas or Thanksgiving?",
    type: "trivia",
    audiences: ["family", "friends", "office", "kids"],
    triviaAnswer: "Thanksgiving! James Lord Pierpont published it in 1857 for autumn sleigh rides.",
    color: "#15803D",
  },
  {
    id: "cp-tr-3",
    label: "Ninth Reindeer Question",
    prompt: "Christmas Trivia: Name all eight of Santa's original sleigh reindeer without including Rudolph!",
    type: "trivia",
    audiences: ["family", "kids"],
    triviaAnswer: "Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner, and Blitzen.",
    color: "#B45309",
  },
  {
    id: "cp-tr-4",
    label: "Candy Cane Shape",
    prompt: "Christmas Trivia: According to festive folklore, why were white peppermint sticks originally bent into a cane shape in Germany?",
    type: "trivia",
    audiences: ["family", "kids", "office"],
    triviaAnswer: "To resemble a shepherd's crook and hook easily onto evergreen branches.",
    color: "#1D4ED8",
  },
  {
    id: "cp-tr-5",
    label: "Home Alone Trap Count",
    prompt: "Movie Trivia: What fictional airline does the McCallister family fly in the first Home Alone movie?",
    type: "trivia",
    audiences: ["family", "friends", "office"],
    triviaAnswer: "American Airlines (Paris trip in Home Alone 1990).",
    color: "#9333EA",
  },
  {
    id: "cp-tr-6",
    label: "White Christmas Composer",
    prompt: "Music Trivia: Who wrote the best-selling single 'White Christmas', famously sung by Bing Crosby?",
    type: "trivia",
    audiences: ["family", "office"],
    triviaAnswer: "Irving Berlin (written for the 1942 musical film Holiday Inn).",
    color: "#0F766E",
  },
  {
    id: "cp-tr-7",
    label: "12 Days Gift Total",
    prompt: "Math & Carol Trivia: If someone received every verse gift cumulative across 'The 12 Days of Christmas', how many total gifts is that?",
    type: "trivia",
    audiences: ["friends", "office", "family"],
    triviaAnswer: "364 gifts total (practically one gift for nearly every day of the year!).",
    color: "#DC2626",
  },
  {
    id: "cp-tr-8",
    label: "Norway's Trafalgar Tree",
    prompt: "World Traditions Trivia: Which city gifts London the giant Norway spruce displayed in Trafalgar Square every December?",
    type: "trivia",
    audiences: ["family", "office", "friends"],
    triviaAnswer: "Oslo, Norway (gifted annually since 1947 in gratitude for WWII support).",
    color: "#15803D",
  },
  {
    id: "cp-tr-9",
    label: "Elf Syrup Meal",
    prompt: "Movie Trivia: Name all four main food groups according to Buddy the Elf in the 2003 movie 'Elf'.",
    type: "trivia",
    audiences: ["family", "friends", "kids"],
    triviaAnswer: "Candy, candy canes, candy corns, and syrup.",
    color: "#B45309",
  },
  {
    id: "cp-tr-10",
    label: "Snowflake Side Count",
    prompt: "Science Trivia: True snow crystals naturally grow in symmetry with how many sides/points?",
    type: "trivia",
    audiences: ["kids", "family", "office"],
    triviaAnswer: "Six sides (hexagonal lattice geometry of frozen water molecules).",
    color: "#1D4ED8",
  },
  {
    id: "cp-tr-11",
    label: "Poinsettia Color Secret",
    prompt: "Nature Trivia: Are the bright red parts of a Christmas poinsettia actually flower petals or specialized leaves?",
    type: "trivia",
    audiences: ["family", "office"],
    triviaAnswer: "Specialized leaves called bracts (the tiny yellow centers are the true flowers).",
    color: "#9333EA",
  },
  {
    id: "cp-tr-12",
    label: "Gingerbread House Origin",
    prompt: "Food Trivia: Which classic fairy tale sparked the European boom in baking decorative gingerbread houses?",
    type: "trivia",
    audiences: ["kids", "family"],
    triviaAnswer: "Hansel and Gretel by the Brothers Grimm in the early 1800s.",
    color: "#0F766E",
  },
  {
    id: "cp-tr-13",
    label: "Space Song First",
    prompt: "Space Trivia: Which famous holiday tune became the first song ever broadcast from outer space in December 1965?",
    type: "trivia",
    audiences: ["friends", "office", "kids"],
    triviaAnswer: "Jingle Bells (played on a miniature harmonica & sleigh bells aboard Gemini 6A).",
    color: "#DC2626",
  },
  {
    id: "cp-tr-14",
    label: "Grinch Heart Size",
    prompt: "Story Trivia: By how many sizes did the Grinch's heart grow at the end of Dr. Seuss's holiday classic?",
    type: "trivia",
    audiences: ["kids", "family", "friends"],
    triviaAnswer: "Three sizes that day!",
    color: "#15803D",
  },
  {
    id: "cp-tr-15",
    label: "Rudolph's 1939 Debut",
    prompt: "Brand History Trivia: Rudolph the Red-Nosed Reindeer was created as a coloring-book giveaway for which department store?",
    type: "trivia",
    audiences: ["office", "friends"],
    triviaAnswer: "Montgomery Ward (written by copywriter Robert L. May in 1939).",
    color: "#B45309",
  },
  {
    id: "cp-tr-16",
    label: "Tinsel Metal Roots",
    prompt: "Craft Trivia: In 1610 Germany, real shiny holiday tinsel was originally spun from thin strips of which precious metal?",
    type: "trivia",
    audiences: ["family", "office"],
    triviaAnswer: "Real hammered silver (which tarnished over time before aluminum replaced it).",
    color: "#1D4ED8",
  },

  // --- CHARADES (16) ---
  {
    id: "cp-ch-1",
    label: "Stuck in the Chimney",
    prompt: "Charades (No Sounds): Act out Santa getting wedged halfway down a narrow chimney while clutching a sack of toys!",
    type: "charades",
    audiences: ["family", "kids", "friends"],
    color: "#DC2626",
  },
  {
    id: "cp-ch-2",
    label: "Building a Snowman",
    prompt: "Charades (No Sounds): Roll three giant snowballs, lift the heavy middle onto the base, and place a carrot nose on top.",
    type: "charades",
    audiences: ["kids", "family"],
    color: "#15803D",
  },
  {
    id: "cp-ch-3",
    label: "Untangling Tree Lights",
    prompt: "Charades (No Sounds): Battle a hopelessly knotted string of holiday fairy lights only to find one bulb broken.",
    type: "charades",
    audiences: ["family", "friends", "office"],
    color: "#B45309",
  },
  {
    id: "cp-ch-4",
    label: "Silent Wrapping Panic",
    prompt: "Charades (No Sounds): Wrap an awkwardly shaped bicycle or guitar with almost no wrapping paper and empty tape.",
    type: "charades",
    audiences: ["friends", "office", "family"],
    color: "#1D4ED8",
  },
  {
    id: "cp-ch-5",
    label: "Ice Skating Wipeout",
    prompt: "Charades (No Sounds): Show an overconfident figure skater doing fancy spins before slipping cartoonishly on ice.",
    type: "charades",
    audiences: ["kids", "family", "friends"],
    color: "#9333EA",
  },
  {
    id: "cp-ch-6",
    label: "Baking Burnt Cookies",
    prompt: "Charades (No Sounds): Frost festive cookies, check the oven too late, wave away smoke, and hide them from Santa.",
    type: "charades",
    audiences: ["family", "kids", "office"],
    color: "#0F766E",
  },
  {
    id: "cp-ch-7",
    label: "Secret Santa Poker Face",
    prompt: "Charades (No Sounds): Unwrap a terrible knitted sweater from a coworker while smiling enthusiastically to look grateful.",
    type: "charades",
    audiences: ["office", "friends"],
    color: "#DC2626",
  },
  {
    id: "cp-ch-8",
    label: "Reindeer Takeoff",
    prompt: "Charades (No Sounds): Mime a rookie reindeer learning how to gallop, launch off a snowy roof, and land softly.",
    type: "charades",
    audiences: ["kids", "family"],
    color: "#15803D",
  },
  {
    id: "cp-ch-9",
    label: "Carrying Giant Pine Tree",
    prompt: "Charades (No Sounds): Haul an oversized 10-foot pine tree through a narrow front door without knocking over furniture.",
    type: "charades",
    audiences: ["family", "friends"],
    color: "#B45309",
  },
  {
    id: "cp-ch-10",
    label: "Gingerbread Collapse",
    prompt: "Charades (No Sounds): Carefully balance candy walls with icing until the whole gingerbread roof slides off in slow motion.",
    type: "charades",
    audiences: ["kids", "family", "office"],
    color: "#1D4ED8",
  },
  {
    id: "cp-ch-11",
    label: "Stealing Last Mince Pie",
    prompt: "Charades (No Sounds): Tiptoe past sleeping relatives at midnight to grab the very last Christmas cookie from the tin.",
    type: "charades",
    audiences: ["family", "friends"],
    color: "#9333EA",
  },
  {
    id: "cp-ch-12",
    label: "Nutcracker Robot Dance",
    prompt: "Charades (No Sounds): Act out a wooden toy nutcracker coming to life with stiff marching joints.",
    type: "charades",
    audiences: ["kids", "family"],
    color: "#0F766E",
  },
  {
    id: "cp-ch-13",
    label: "Snowball Ambush",
    prompt: "Charades (No Sounds): Duck behind a snowbank, pack three snowballs fast, dodge an incoming throw, and celebrate.",
    type: "charades",
    audiences: ["kids", "friends"],
    color: "#DC2626",
  },
  {
    id: "cp-ch-14",
    label: "Star Topper Stretch",
    prompt: "Charades (No Sounds): Stand on tiptoes atop a wobbly ladder reaching for the top of a swaying Christmas tree.",
    type: "charades",
    audiences: ["family", "office", "friends"],
    color: "#15803D",
  },
  {
    id: "cp-ch-15",
    label: "Sleigh Landing on Ice",
    prompt: "Charades (No Sounds): Pull sleigh reins hard to steer around chimney pots before braking right before a rooftop edge.",
    type: "charades",
    audiences: ["kids", "family"],
    color: "#B45309",
  },
  {
    id: "cp-ch-16",
    label: "Office Holiday Zoom Call",
    prompt: "Charades (No Sounds): Mime wearing a festive party sweater top while frantically shooing a pet off your desk on mute.",
    type: "charades",
    audiences: ["office", "friends"],
    color: "#1D4ED8",
  },

  // --- FUNNY DARES & PARTY TASKS (16) ---
  {
    id: "cp-fn-1",
    label: "Santa Voice Greetings",
    prompt: "Funny Dare: Speak in your jolliest 'Ho Ho Ho' Santa booming voice for the next two turns—stay in character!",
    type: "funny",
    audiences: ["family", "kids", "friends"],
    color: "#DC2626",
  },
  {
    id: "cp-fn-2",
    label: "One-Breath Carol Hum",
    prompt: "Funny Challenge: Hum a famous Christmas carol for 10 seconds while keeping a completely straight face—wait for the room to guess.",
    type: "funny",
    audiences: ["family", "friends", "office", "kids"],
    color: "#15803D",
  },
  {
    id: "cp-fn-3",
    label: "30-Second Holiday Sales Pitch",
    prompt: "Funny Challenge: Pick any ordinary household object nearby and pitch it as the #1 must-have Christmas gift of the season!",
    type: "funny",
    audiences: ["friends", "office", "family"],
    color: "#B45309",
  },
  {
    id: "cp-fn-4",
    label: "Alphabet Gift Chain",
    prompt: "Group Challenge: Name 5 Christmas gifts starting with the first letter of your name in under 15 seconds.",
    type: "funny",
    audiences: ["kids", "family", "office", "friends"],
    color: "#1D4ED8",
  },
  {
    id: "cp-fn-5",
    label: "Draw Santa Blindfolded",
    prompt: "Funny Dare: Sketch a quick Santa face or reindeer on paper (or in the air) with your eyes tightly closed in 20 seconds!",
    type: "funny",
    audiences: ["kids", "family", "friends"],
    color: "#9333EA",
  },
  {
    id: "cp-fn-6",
    label: "Slow-Motion Gift Reaction",
    prompt: "Funny Dare: Re-enact unwrapping socks with Oscar-winning tears of joy and slow-motion applause.",
    type: "funny",
    audiences: ["family", "friends", "office"],
    color: "#0F766E",
  },
  {
    id: "cp-fn-7",
    label: "Toymaker Compliment Toast",
    prompt: "Wholesome Dare: Give each person sitting next to you a cheerful Elf workshop nickname and explain their job.",
    type: "funny",
    audiences: ["kids", "family", "office"],
    color: "#DC2626",
  },
  {
    id: "cp-fn-8",
    label: "Movie Quote Impression",
    prompt: "Funny Challenge: Deliver a dramatic line from any holiday movie ('Keep the change, ya filthy animal!' or 'Son of a nutcracker!').",
    type: "funny",
    audiences: ["friends", "family", "office"],
    color: "#15803D",
  },
  {
    id: "cp-fn-9",
    label: "Freeze Pose Caroling",
    prompt: "Funny Challenge: Strike a dramatic Christmas choir pose and hold it completely frozen for 15 seconds while others try to make you laugh.",
    type: "funny",
    audiences: ["kids", "family", "friends"],
    color: "#B45309",
  },
  {
    id: "cp-fn-10",
    label: "Reverse Jingle Singer",
    prompt: "Funny Challenge: Recite the opening lines of 'Rudolph the Red-Nosed Reindeer' word-by-word without singing the melody.",
    type: "funny",
    audiences: ["friends", "office", "kids"],
    color: "#1D4ED8",
  },
  {
    id: "cp-fn-11",
    label: "Penguin Walk Relay",
    prompt: "Movement Challenge: Walk across the room like a snowy penguin balancing an imaginary cookie plate on your head.",
    type: "funny",
    audiences: ["kids", "family"],
    color: "#9333EA",
  },
  {
    id: "cp-fn-12",
    label: "Festive Jingle Rewrite",
    prompt: "Funny Challenge: Swap two words in 'Jingle Bells' to match what happened to you today (e.g., coffee, traffic, inbox).",
    type: "funny",
    audiences: ["office", "friends"],
    color: "#0F766E",
  },
  {
    id: "cp-fn-13",
    label: "Snowman Balance Test",
    prompt: "Balance Dare: Stand on one foot like a balanced ornament for 20 seconds while naming three holiday desserts.",
    type: "funny",
    audiences: ["kids", "family", "friends"],
    color: "#DC2626",
  },
  {
    id: "cp-fn-14",
    label: "Wrap Your Neighbor's Hand",
    prompt: "Team Silly Dare: Pretend to politely wrap the nearest person's hand with imaginary ribbon and bow in 10 seconds flat.",
    type: "funny",
    audiences: ["kids", "family", "friends"],
    color: "#15803D",
  },
  {
    id: "cp-fn-15",
    label: "News Anchor Weather Report",
    prompt: "Funny Challenge: Give a dramatic 20-second breaking weather forecast predicting '100% chance of hot cocoa and zero snow shoveling'.",
    type: "funny",
    audiences: ["office", "family", "friends"],
    color: "#B45309",
  },
  {
    id: "cp-fn-16",
    label: "Emoji Carol Puzzle",
    prompt: "Party Challenge: Describe your favorite holiday movie using only 3 exaggerated hand gestures—everyone shouts guesses!",
    type: "funny",
    audiences: ["kids", "friends", "office", "family"],
    color: "#1D4ED8",
  },

  // --- ICEBREAKERS & CONVERSATION (16) ---
  {
    id: "cp-ib-1",
    label: "Best Childhood Gift Memory",
    prompt: "Icebreaker: Tell the group the single childhood holiday gift you stayed excited about for months afterward.",
    type: "icebreaker",
    audiences: ["family", "friends", "office", "kids"],
    color: "#DC2626",
  },
  {
    id: "cp-ib-2",
    label: "Top Holiday Comfort Dish",
    prompt: "Icebreaker: If you could only keep ONE dish or dessert from the holiday table forever, which one wins?",
    type: "icebreaker",
    audiences: ["family", "friends", "office", "kids"],
    color: "#15803D",
  },
  {
    id: "cp-ib-3",
    label: "Holiday Movie Debate",
    prompt: "Icebreaker Debate: What is the greatest holiday movie ever made—and explain in one sentence why the runner-up loses.",
    type: "icebreaker",
    audiences: ["friends", "office", "family"],
    color: "#B45309",
  },
  {
    id: "cp-ib-4",
    label: "Secret Wrap Skill Confessional",
    prompt: "Icebreaker: Are you a meticulous corner-folder gift wrapper, a gift-bag loyalist, or a midnight tape emergency artist?",
    type: "icebreaker",
    audiences: ["office", "friends", "family"],
    color: "#1D4ED8",
  },
  {
    id: "cp-ib-5",
    label: "Dream Winter Trip",
    prompt: "Icebreaker: Cozy mountain cabin with crackling firewood, snowy European market, or sunny December beach getaway?",
    type: "icebreaker",
    audiences: ["friends", "office", "family"],
    color: "#9333EA",
  },
  {
    id: "cp-ib-6",
    label: "Favorite Year Highlight",
    prompt: "Icebreaker Toast: Share one small win or bright memory from this year that deserves a round of applause.",
    type: "icebreaker",
    audiences: ["office", "family", "friends"],
    color: "#0F766E",
  },
  {
    id: "cp-ib-7",
    label: "Elf Name Reveal",
    prompt: "Kid-Friendly Icebreaker: Invent your own North Pole Elf job (Cookie Tester, Sleigh Mechanic, Bow Tier) and tell us why!",
    type: "icebreaker",
    audiences: ["kids", "family"],
    color: "#DC2626",
  },
  {
    id: "cp-ib-8",
    label: "Tree Too Early Debate",
    prompt: "Friendly Debate: What is the earliest respectable date to start playing holiday music—November 1st or December 1st?",
    type: "icebreaker",
    audiences: ["friends", "office", "family"],
    color: "#15803D",
  },
  {
    id: "cp-ib-9",
    label: "Tradition Keeper",
    prompt: "Icebreaker: Describe one family or cultural winter tradition you hope people still do 50 years from now.",
    type: "icebreaker",
    audiences: ["family", "office", "friends"],
    color: "#B45309",
  },
  {
    id: "cp-ib-10",
    label: "Hot Drink Order",
    prompt: "Icebreaker: Pick your signature winter mug: peppermint hot chocolate, spiced chai, mulled cider, or gingerbread latte?",
    type: "icebreaker",
    audiences: ["kids", "family", "office", "friends"],
    color: "#1D4ED8",
  },
  {
    id: "cp-ib-11",
    label: "Snow Day Plan",
    prompt: "Icebreaker: If school or work suddenly canceled tomorrow for a giant snowstorm, what is your exact first hour plan?",
    type: "icebreaker",
    audiences: ["kids", "friends", "office", "family"],
    color: "#9333EA",
  },
  {
    id: "cp-ib-12",
    label: "Unexpected Thoughtful Gift",
    prompt: "Icebreaker: What is the best inexpensive ($10 or under) gift someone ever gave you?",
    type: "icebreaker",
    audiences: ["office", "friends", "family"],
    color: "#0F766E",
  },
  {
    id: "cp-ib-13",
    label: "Carol Singalong Choice",
    prompt: "Icebreaker: If the whole room had to sing one holiday classic together right now, which song would get everyone smiling?",
    type: "icebreaker",
    audiences: ["kids", "family", "friends"],
    color: "#DC2626",
  },
  {
    id: "cp-ib-14",
    label: "Real Pine vs Artificial",
    prompt: "Quick Poll Question: Real evergreen pine tree smell (and pine needles) or zero-mess artificial tree with built-in lights?",
    type: "icebreaker",
    audiences: ["family", "office", "friends"],
    color: "#15803D",
  },
  {
    id: "cp-ib-15",
    label: "Reindeer Superpower",
    prompt: "Icebreaker for All Ages: If Santa upgraded one everyday household item to fly like a sleigh, what would you pick?",
    type: "icebreaker",
    audiences: ["kids", "family", "friends"],
    color: "#B45309",
  },
  {
    id: "cp-ib-16",
    label: "Next-Door Gratitude",
    prompt: "Warm Icebreaker: Say one genuine thank-you or compliment to the person sitting directly across from you!",
    type: "icebreaker",
    audiences: ["family", "office", "friends", "kids"],
    color: "#1D4ED8",
  },
];

// ============================================================================
// NEW YEAR RESOLUTION WHEEL (60 PRACTICAL RESOLUTIONS)
// ============================================================================

export type ResolutionCategory =
  | "health"
  | "career"
  | "learning"
  | "relationships"
  | "creativity"
  | "lifestyle";

export type ResolutionDifficulty = "easy" | "medium" | "ambitious";

export interface NewYearResolution {
  id: string;
  title: string;
  category: ResolutionCategory;
  difficulty: ResolutionDifficulty;
  firstStep: string;
  sevenDayChallenge: string;
  thirtyDayChallenge: string;
  color: string;
}

export const TARGET_RESOLUTION_YEAR = 2027;

// 60 resolutions: 10 per category across Health, Career, Learning, Relationships, Creativity, Lifestyle
export const NEW_YEAR_RESOLUTIONS: NewYearResolution[] = [
  // --- HEALTH (10) ---
  {
    id: "res-hl-1",
    title: "20-Minute Daily Walk",
    category: "health",
    difficulty: "easy",
    firstStep: "Lace up walking shoes right after lunch or dinner and loop your block once.",
    sevenDayChallenge: "Walk at least 15–20 minutes outdoors for 7 straight days.",
    thirtyDayChallenge: "Complete 25+ daily walks this month and track your total distance.",
    color: "#059669",
  },
  {
    id: "res-hl-2",
    title: "Drink Water Before Morning Coffee",
    category: "health",
    difficulty: "easy",
    firstStep: "Fill a glass or bottle tonight and set it beside your kettle or phone.",
    sevenDayChallenge: "Drink 300–500ml of water first thing every morning for a week.",
    thirtyDayChallenge: "Keep your morning hydration streak alive for 30 mornings.",
    color: "#0D9488",
  },
  {
    id: "res-hl-3",
    title: "Fixed Wind-Down Bedtime",
    category: "health",
    difficulty: "medium",
    firstStep: "Set a 10:30 PM 'screens dim' alarm on your phone tonight.",
    sevenDayChallenge: "Get into bed within the same 30-minute window for 7 nights.",
    thirtyDayChallenge: "Hit your target sleep schedule 5+ nights per week all month.",
    color: "#10B981",
  },
  {
    id: "res-hl-4",
    title: "Strength Train 3x Weekly",
    category: "health",
    difficulty: "medium",
    firstStep: "Schedule three 30-minute calendar blocks for push, pull, and leg bodyweight or gym moves.",
    sevenDayChallenge: "Finish 3 full sessions using a simple beginner routine.",
    thirtyDayChallenge: "Complete 12 strength workouts in 30 days and log top weights/reps.",
    color: "#059669",
  },
  {
    id: "res-hl-5",
    title: "Cook 4 Dinners at Home Weekly",
    category: "health",
    difficulty: "medium",
    firstStep: "Bookmark 3 simple 20-minute one-pan recipes and buy ingredients tomorrow.",
    sevenDayChallenge: "Prepare 4 home-cooked dinners without ordering delivery.",
    thirtyDayChallenge: "Master 8 reliable homemade weeknight meals across the month.",
    color: "#0D9488",
  },
  {
    id: "res-hl-6",
    title: "10-Minute Morning Mobility",
    category: "health",
    difficulty: "easy",
    firstStep: "Do 5 cat-cows, hip openers, and shoulder rolls right beside your bed today.",
    sevenDayChallenge: "Stretch for 10 minutes each morning before opening work email.",
    thirtyDayChallenge: "Touch your toes or squat comfortably deeper after 30 days of mobility.",
    color: "#10B981",
  },
  {
    id: "res-hl-7",
    title: "Train for a 5K Fun Run",
    category: "health",
    difficulty: "ambitious",
    firstStep: "Alternate 2-minute jogs and 2-minute brisk walks for 20 minutes today.",
    sevenDayChallenge: "Finish 3 Couch-to-5K run/walk workouts.",
    thirtyDayChallenge: "Run 3 kilometers continuously by Day 30 and pick a local 5K date.",
    color: "#059669",
  },
  {
    id: "res-hl-8",
    title: "Zero Sugary Drinks Weekdays",
    category: "health",
    difficulty: "medium",
    firstStep: "Stock sparkling water with lemon or herbal tea at your desk today.",
    sevenDayChallenge: "Skip soda and sweetened energy drinks for Monday through Friday.",
    thirtyDayChallenge: "Cut liquid sugar across 22+ weekdays in a row.",
    color: "#0D9488",
  },
  {
    id: "res-hl-9",
    title: "Eat 1 Whole Vegetable Side Daily",
    category: "health",
    difficulty: "easy",
    firstStep: "Add spinach, carrots, roasted broccoli, or cucumber to today's next meal.",
    sevenDayChallenge: "Include one real vegetable serving on your plate every day this week.",
    thirtyDayChallenge: "Try at least 10 different seasonal vegetables over 30 days.",
    color: "#10B981",
  },
  {
    id: "res-hl-10",
    title: "No Phone First 30 Minutes Awake",
    category: "health",
    difficulty: "ambitious",
    firstStep: "Plug your phone charger across the bedroom tonight and use a cheap alarm.",
    sevenDayChallenge: "Spend your first 30 waking minutes completely offline for 7 mornings.",
    thirtyDayChallenge: "Protect calm phone-free mornings 25+ days this month.",
    color: "#059669",
  },

  // --- CAREER & FINANCE (10) ---
  {
    id: "res-ca-1",
    title: "90-Minute Morning Deep Work",
    category: "career",
    difficulty: "medium",
    firstStep: "Block 9:00–10:30 AM on tomorrow's calendar and close chat tabs during it.",
    sevenDayChallenge: "Complete 5 uninterrupted 90-minute focus blocks across one workweek.",
    thirtyDayChallenge: "Track 20 high-priority tasks shipped during protected morning hours.",
    color: "#2563EB",
  },
  {
    id: "res-ca-2",
    title: "Automate Monthly Savings Transfer",
    category: "career",
    difficulty: "easy",
    firstStep: "Log into banking tonight and set even a small automatic payday transfer.",
    sevenDayChallenge: "Audit recurring subscriptions and cancel one unused monthly charge.",
    thirtyDayChallenge: "Watch your first automated payday savings transfer clear painlessly.",
    color: "#1D4ED8",
  },
  {
    id: "res-ca-3",
    title: "Refresh Portfolio / CV Monthly",
    category: "career",
    difficulty: "easy",
    firstStep: "Open your resume and write down two measurable wins from the last 6 months.",
    sevenDayChallenge: "Update your LinkedIn/portfolio headline and polish one project case study.",
    thirtyDayChallenge: "Ask one trusted peer for crisp feedback on your updated profile.",
    color: "#3B82F6",
  },
  {
    id: "res-ca-4",
    title: "Ship 1 Public Side Project",
    category: "career",
    difficulty: "ambitious",
    firstStep: "Write a 3-sentence spec for a tiny helpful tool or showcase you can finish in weekends.",
    sevenDayChallenge: "Build a working prototype or outline by Sunday evening.",
    thirtyDayChallenge: "Publish v1 publicly and share it with 5 people for honest feedback.",
    color: "#2563EB",
  },
  {
    id: "res-ca-5",
    title: "No-Spend Weekend Twice Monthly",
    category: "career",
    difficulty: "medium",
    firstStep: "Plan two free local activities (park walk, library haul, game night) before Friday.",
    sevenDayChallenge: "Complete a full Saturday–Sunday buying only essential groceries.",
    thirtyDayChallenge: "Bank two no-spend weekends and move the saved amount into emergency savings.",
    color: "#1D4ED8",
  },
  {
    id: "res-ca-6",
    title: "Inbox Zero Every Friday",
    category: "career",
    difficulty: "easy",
    firstStep: "Archive newsletters older than 30 days and reply to 3 lingering quick threads.",
    sevenDayChallenge: "Clear pending action items before signing off this Friday at 4 PM.",
    thirtyDayChallenge: "Finish four consecutive Fridays with a clean weekend inbox.",
    color: "#3B82F6",
  },
  {
    id: "res-ca-7",
    title: "Earn 1 Industry Certification",
    category: "career",
    difficulty: "ambitious",
    firstStep: "Research the single highest-ROI credential in your field and download its syllabus.",
    sevenDayChallenge: "Finish the first two study modules and schedule your study slots.",
    thirtyDayChallenge: "Pass two full timed practice exams toward your certification.",
    color: "#2563EB",
  },
  {
    id: "res-ca-8",
    title: "Coffee Chat Once a Month",
    category: "career",
    difficulty: "medium",
    firstStep: "Send one polite 3-sentence catch-up note to someone whose work you admire.",
    sevenDayChallenge: "Revisit 3 dormant professional contacts and book one chat.",
    thirtyDayChallenge: "Complete your first insightful 20-minute industry conversation.",
    color: "#1D4ED8",
  },
  {
    id: "res-ca-9",
    title: "Track Every Expense for 30 Days",
    category: "career",
    difficulty: "medium",
    firstStep: "Create a simple 5-row note or spreadsheet tab for daily card taps.",
    sevenDayChallenge: "Log 7 days of spending without judging—just build awareness.",
    thirtyDayChallenge: "Identify your top 2 invisible money leaks after 30 days of logging.",
    color: "#3B82F6",
  },
  {
    id: "res-ca-10",
    title: "Say 'No' to Low-Impact Meetings",
    category: "career",
    difficulty: "medium",
    firstStep: "Check tomorrow's calendar and convert one status meeting into a concise async update.",
    sevenDayChallenge: "Ask for a clear agenda before accepting any optional call this week.",
    thirtyDayChallenge: "Reclaim at least 4 hours per month from unnecessary calendar clutter.",
    color: "#2563EB",
  },

  // --- LEARNING (10) ---
  {
    id: "res-le-1",
    title: "Read 12 Books (20 Mins Nightly)",
    category: "learning",
    difficulty: "medium",
    firstStep: "Pick one engaging book tonight and read 10 pages before checking sleep apps.",
    sevenDayChallenge: "Read 15–20 minutes for 7 consecutive evenings.",
    thirtyDayChallenge: "Finish your entire first book of 2027 within 30 days!",
    color: "#7C3AED",
  },
  {
    id: "res-le-2",
    title: "15 Minutes Daily New Language",
    category: "learning",
    difficulty: "medium",
    firstStep: "Pick your target language and learn 5 greeting + café phrases right now.",
    sevenDayChallenge: "Complete a 7-day listening and spaced-repetition streak.",
    thirtyDayChallenge: "Hold a 3-minute basic intro conversation or journal paragraph in your new language.",
    color: "#6D28D9",
  },
  {
    id: "res-le-3",
    title: "Learn 5 Go-To Dinner Recipes",
    category: "learning",
    difficulty: "easy",
    firstStep: "Choose one knife-skill video or easy stir-fry dish to try tonight.",
    sevenDayChallenge: "Cook two brand-new dishes from scratch this week.",
    thirtyDayChallenge: "Build a personalized 5-recipe quick dinner repertoire by memory.",
    color: "#8B5CF6",
  },
  {
    id: "res-le-4",
    title: "Practice Touch Typing Faster",
    category: "learning",
    difficulty: "easy",
    firstStep: "Take a 2-minute baseline typing speed & accuracy check right now.",
    sevenDayChallenge: "Practice clean finger placement for 10 minutes a day.",
    thirtyDayChallenge: "Boost accuracy above 97% and add +10 WPM cleanly.",
    color: "#7C3AED",
  },
  {
    id: "res-le-5",
    title: "Build Practical Spreadsheet & AI Fluencies",
    category: "learning",
    difficulty: "medium",
    firstStep: "Pick one repetitive weekly workflow and test automating parts of it today.",
    sevenDayChallenge: "Learn 3 new keyboard shortcuts or formulas you actually use daily.",
    thirtyDayChallenge: "Save 2+ hours weekly using your new toolkit templates.",
    color: "#6D28D9",
  },
  {
    id: "res-le-6",
    title: "Listen to 1 Educational Documentary Weekly",
    category: "learning",
    difficulty: "easy",
    firstStep: "Queue up a high-rated science, history, or biography episode for tonight.",
    sevenDayChallenge: "Share two surprising facts you learned with a friend.",
    thirtyDayChallenge: "Finish 4 deep-dive documentaries across different subjects this month.",
    color: "#8B5CF6",
  },
  {
    id: "res-le-7",
    title: "Learn Basic Guitar Chords / Instrument",
    category: "learning",
    difficulty: "ambitious",
    firstStep: "Leave your instrument out on a stand (never hidden in a closet) and tune it today.",
    sevenDayChallenge: "Practice clean chord transitions for 15 minutes daily.",
    thirtyDayChallenge: "Play one complete recognizable campfire song all the way through!",
    color: "#7C3AED",
  },
  {
    id: "res-le-8",
    title: "Master Basic Home Repairs",
    category: "learning",
    difficulty: "easy",
    firstStep: "Locate your home water shut-off valve and organize one tidy tool drawer.",
    sevenDayChallenge: "Fix one squeaky hinge, caulk seam, or loose handle properly.",
    thirtyDayChallenge: "Complete 3 DIY household fixes cleanly without hiring out.",
    color: "#6D28D9",
  },
  {
    id: "res-le-9",
    title: "Study World Geography & Capitals",
    category: "learning",
    difficulty: "easy",
    firstStep: "Pick one continent map quiz and score your starting baseline.",
    sevenDayChallenge: "Spend 5 minutes daily mastering European and South American capitals.",
    thirtyDayChallenge: "Name 100+ countries and capitals accurately from memory.",
    color: "#8B5CF6",
  },
  {
    id: "res-le-10",
    title: "Read Long-Form Journalism Instead of Doomscrolling",
    category: "learning",
    difficulty: "medium",
    firstStep: "Save 3 thoughtful magazine essays into a reading folder right now.",
    sevenDayChallenge: "Open saved essays first whenever waiting in line instead of short feeds.",
    thirtyDayChallenge: "Read 12+ long-form pieces across science, tech, culture, and history.",
    color: "#7C3AED",
  },

  // --- RELATIONSHIPS (10) ---
  {
    id: "res-re-1",
    title: "Weekly Call With Family Member",
    category: "relationships",
    difficulty: "easy",
    firstStep: "Send a text right now asking a grandparent, parent, or sibling when they're free for 15 mins.",
    sevenDayChallenge: "Complete one genuine unhurried voice or video call this week.",
    thirtyDayChallenge: "Keep 4 consecutive weekly family catch-ups.",
    color: "#E11D48",
  },
  {
    id: "res-re-2",
    title: "Host a Monthly Dinner or Game Night",
    category: "relationships",
    difficulty: "medium",
    firstStep: "Pick a Saturday two weeks out and message 3–5 friends to lock the date.",
    sevenDayChallenge: "Plan a low-stress potluck menu or board game stack.",
    thirtyDayChallenge: "Host your first memorable gathering without worrying about perfection!",
    color: "#BE123C",
  },
  {
    id: "res-re-3",
    title: "Send Weekly Appreciation Texts",
    category: "relationships",
    difficulty: "easy",
    firstStep: "Text one friend right now mentioning a specific memory or quality you appreciate.",
    sevenDayChallenge: "Send 2 thoughtful thank-you notes or voice memos this week.",
    thirtyDayChallenge: "Brighten 8+ people's weeks across the month.",
    color: "#F43F5E",
  },
  {
    id: "res-re-4",
    title: "Phone-Free Dinners With Loved Ones",
    category: "relationships",
    difficulty: "medium",
    firstStep: "Place phones face-down in another room before sitting down for dinner tonight.",
    sevenDayChallenge: "Hold 7 device-free evening meals focused on real conversation.",
    thirtyDayChallenge: "Make phone-free dinners your default household norm.",
    color: "#E11D48",
  },
  {
    id: "res-re-5",
    title: "Plan Surprise Micro-Dates Monthly",
    category: "relationships",
    difficulty: "medium",
    firstStep: "Pick an affordable local museum, sunrise coffee spot, or scenic trail to explore.",
    sevenDayChallenge: "Put one surprise outing on the calendar for next weekend.",
    thirtyDayChallenge: "Try two new neighborhood spots together this month.",
    color: "#BE123C",
  },
  {
    id: "res-re-6",
    title: "Remember Friends' Key Milestones",
    category: "relationships",
    difficulty: "easy",
    firstStep: "Add 10 birthdays, anniversaries, and major dates into recurring calendar alerts tonight.",
    sevenDayChallenge: "Check upcoming dates and order one simple card ahead of time.",
    thirtyDayChallenge: "Never miss a close friend's birthday alert all year.",
    color: "#F43F5E",
  },
  {
    id: "res-re-7",
    title: "Join One Local Hobby Club or Volunteer Group",
    category: "relationships",
    difficulty: "ambitious",
    firstStep: "Search local running groups, book clubs, food pantries, or community gardens near you.",
    sevenDayChallenge: "Sign up and RSVP to one beginner meetup or volunteer shift.",
    thirtyDayChallenge: "Attend at least 2 group sessions to start building familiar faces.",
    color: "#E11D48",
  },
  {
    id: "res-re-8",
    title: "Listen Without Interrupting First",
    category: "relationships",
    difficulty: "medium",
    firstStep: "In your next conversation, ask one curious follow-up question before sharing your own take.",
    sevenDayChallenge: "Practice patient listening in every tough chat for 7 days.",
    thirtyDayChallenge: "Notice deeper trust and calmer problem-solving with peers and family.",
    color: "#BE123C",
  },
  {
    id: "res-re-9",
    title: "Mail Handwritten Postcards Quarterly",
    category: "relationships",
    difficulty: "easy",
    firstStep: "Buy 5 stamps and nice blank cards on your next errand run.",
    sevenDayChallenge: "Mail your first handwritten note to someone who wouldn't expect it.",
    thirtyDayChallenge: "Send 3 handwritten cards sitting on friends' kitchen fridges!",
    color: "#F43F5E",
  },
  {
    id: "res-re-10",
    title: "Organize a Mini Reunion Trip",
    category: "relationships",
    difficulty: "ambitious",
    firstStep: "Start a poll in your old friend group chat with two realistic long-weekend dates.",
    sevenDayChallenge: "Lock the destination radius and rough budget everyone agrees on.",
    thirtyDayChallenge: "Confirm dates and book shared lodging before momentum fades.",
    color: "#E11D48",
  },

  // --- CREATIVITY (10) ---
  {
    id: "res-cr-1",
    title: "Write 200 Words Every Morning",
    category: "creativity",
    difficulty: "medium",
    firstStep: "Open a blank page and capture 3 quick observations from today without editing.",
    sevenDayChallenge: "Write 200+ words daily for 7 straight mornings.",
    thirtyDayChallenge: "Hit 6,000+ raw words collected into essays, stories, or scripts.",
    color: "#D97706",
  },
  {
    id: "res-cr-2",
    title: "One Photo Story Weekly",
    category: "creativity",
    difficulty: "easy",
    firstStep: "Look around during golden hour today and frame one intentional candid shot.",
    sevenDayChallenge: "Take 7 intentional light/shadow photos and pick your best 1.",
    thirtyDayChallenge: "Print or curate a 4-photo monthly visual album.",
    color: "#B45309",
  },
  {
    id: "res-cr-3",
    title: "10-Minute Daily Sketchbook",
    category: "creativity",
    difficulty: "easy",
    firstStep: "Grab a cheap pen and sketch your coffee mug or desk plant in under 5 minutes.",
    sevenDayChallenge: "Fill 7 pocket sketchbook pages—ugly doodles fully allowed!",
    thirtyDayChallenge: "Complete 30 daily drawings and compare Day 1 vs Day 30 lines.",
    color: "#F59E0B",
  },
  {
    id: "res-cr-4",
    title: "Record & Mix 1 Original Song / Beat",
    category: "creativity",
    difficulty: "ambitious",
    firstStep: "Hum a simple 4-bar chord loop or rhythm into voice memos right now.",
    sevenDayChallenge: "Build a rough Verse + Chorus demo inside any free DAW app.",
    thirtyDayChallenge: "Export a finished 2-minute mixed track you created completely.",
    color: "#D97706",
  },
  {
    id: "res-cr-5",
    title: "Bake Bread or Pastry From Scratch",
    category: "creativity",
    difficulty: "easy",
    firstStep: "Pick focaccia, cinnamon rolls, or sourdough starter and gather flour & yeast.",
    sevenDayChallenge: "Bake your first warm loaf or batch of homemade buns.",
    thirtyDayChallenge: "Refine hydration and crust across 4 weekend bakes.",
    color: "#B45309",
  },
  {
    id: "res-cr-6",
    title: "Start a Micro-Newsletter or Blog",
    category: "creativity",
    difficulty: "ambitious",
    firstStep: "Choose a narrow topic you genuinely love talking about and draft Issue #1 outline.",
    sevenDayChallenge: "Write and edit one concise 500-word issue ready to publish.",
    thirtyDayChallenge: "Ship 2–4 consistent issues without obsessing over subscriber numbers.",
    color: "#F59E0B",
  },
  {
    id: "res-cr-7",
    title: "Make Handmade Gifts This Year",
    category: "creativity",
    difficulty: "medium",
    firstStep: "Pick one craft—candles, spice blends, knitted scarves, framed prints, or jams.",
    sevenDayChallenge: "Test your first small handmade prototype batch.",
    thirtyDayChallenge: "Craft 3 finished gifts ready to store for upcoming birthdays.",
    color: "#D97706",
  },
  {
    id: "res-cr-8",
    title: "Film 1 Short 60-Second Travel Reel Monthly",
    category: "creativity",
    difficulty: "easy",
    firstStep: "Capture three 3-second landscape/ambient clips on your next walk.",
    sevenDayChallenge: "Cut together a 20-second weekend highlight clip on your phone.",
    thirtyDayChallenge: "Save one clean 60-second memory capsule video for your future self.",
    color: "#B45309",
  },
  {
    id: "res-cr-9",
    title: "Design a Mini Board or Card Game",
    category: "creativity",
    difficulty: "ambitious",
    firstStep: "Write a 5-bullet win condition on index cards and playtest solo once.",
    sevenDayChallenge: "Create a playable 30-card paper prototype.",
    thirtyDayChallenge: "Run two live game-night playtests with friends and balance the rules.",
    color: "#F59E0B",
  },
  {
    id: "res-cr-10",
    title: "Curate Thematic Spotify Playlists",
    category: "creativity",
    difficulty: "easy",
    firstStep: "Create a fresh 10-track 'Focus Flow' or 'Sunday Cooking' playlist today.",
    sevenDayChallenge: "Discover 5 independent artists outside your normal algorithm.",
    thirtyDayChallenge: "Build and share 3 mood-specific playlists with friends.",
    color: "#D97706",
  },

  // --- LIFESTYLE & MINDFULNESS (10) ---
  {
    id: "res-li-1",
    title: "15-Minute Evening Declutter Reset",
    category: "lifestyle",
    difficulty: "easy",
    firstStep: "Set a 15-minute timer tonight and clear kitchen counters + entryway clutter.",
    sevenDayChallenge: "Do a quick 15-minute tidy before bed for 7 nights straight.",
    thirtyDayChallenge: "Donate or sell 1 box/bag of unused items each weekend.",
    color: "#0891B2",
  },
  {
    id: "res-li-2",
    title: "5-Minute Morning Gratitude Journal",
    category: "lifestyle",
    difficulty: "easy",
    firstStep: "Write down 3 specific things you're glad for right now on a notepad.",
    sevenDayChallenge: "Keep your 3-bullet reflection streak going for 7 mornings.",
    thirtyDayChallenge: "Review 30 days of entries to notice recurring sources of joy.",
    color: "#0E7490",
  },
  {
    id: "res-li-3",
    title: "Cut Screen Time by 1 Hour Daily",
    category: "lifestyle",
    difficulty: "medium",
    firstStep: "Turn on built-in grayscale or set a 30-minute daily cap on your biggest time-sink app.",
    sevenDayChallenge: "Beat last week's daily average screen time every single day.",
    thirtyDayChallenge: "Save 30+ real waking hours this month for offline hobbies.",
    color: "#06B6D4",
  },
  {
    id: "res-li-4",
    title: "One Nature Excursion Every Month",
    category: "lifestyle",
    difficulty: "easy",
    firstStep: "Bookmark a trail, lake, conservatory, or botanical garden within 45 minutes of home.",
    sevenDayChallenge: "Check trail weather and invite a friend or bring a camera.",
    thirtyDayChallenge: "Spend 2+ uninterrupted hours outdoors surrounded by trees or water.",
    color: "#0891B2",
  },
  {
    id: "res-li-5",
    title: "One In, One Out Closet Rule",
    category: "lifestyle",
    difficulty: "medium",
    firstStep: "Hang all shirts backward today or pull out 5 pieces you haven't worn in 12 months.",
    sevenDayChallenge: "Drop off one bag of clean wearable clothes at a local charity.",
    thirtyDayChallenge: "Every new clothing purchase requires donating one older piece cleanly.",
    color: "#0E7490",
  },
  {
    id: "res-li-6",
    title: "Digital Photo Backup & Cleanup",
    category: "lifestyle",
    difficulty: "easy",
    firstStep: "Delete 50 blurry screenshots from your camera roll during TV commercials tonight.",
    sevenDayChallenge: "Clean up this month's photos and back up favorites cleanly.",
    thirtyDayChallenge: "Organize an entire calendar year into tidy cloud albums.",
    color: "#06B6D4",
  },
  {
    id: "res-li-7",
    title: "10-Minute Daily Calm Breathing / Meditation",
    category: "lifestyle",
    difficulty: "medium",
    firstStep: "Sit comfortably for 3 minutes right now focusing strictly on slow exhales.",
    sevenDayChallenge: "Practice 5–10 quiet minutes daily for 7 straight days.",
    thirtyDayChallenge: "Build an anchor mindfulness habit before stressful afternoons.",
    color: "#0891B2",
  },
  {
    id: "res-li-8",
    title: "Zero Single-Use Plastic Shopping Bags",
    category: "lifestyle",
    difficulty: "easy",
    firstStep: "Put two foldable tote bags straight into your backpack, purse, or car trunk today.",
    sevenDayChallenge: "Bring reusable bags on every grocery or corner-store stop.",
    thirtyDayChallenge: "Keep a 100% reusable tote streak all month.",
    color: "#0E7490",
  },
  {
    id: "res-li-9",
    title: "Explore One New Neighborhood Solo Weekly",
    category: "lifestyle",
    difficulty: "medium",
    firstStep: "Pick a street, café, park, or market in town you've never walked down.",
    sevenDayChallenge: "Take yourself on a relaxed 1-hour solo curiosity walk.",
    thirtyDayChallenge: "Visit 4 new local spots this month without headphones.",
    color: "#06B6D4",
  },
  {
    id: "res-li-10",
    title: "Full 24-Hour Digital Sabbath Monthly",
    category: "lifestyle",
    difficulty: "ambitious",
    firstStep: "Warn close family ahead and pick one Sunday to leave laptops & social feeds off.",
    sevenDayChallenge: "Try a 4-hour Sunday afternoon offline trial run.",
    thirtyDayChallenge: "Complete your first full sunrise-to-sunrise offline reset!",
    color: "#0891B2",
  },
];

export interface SavedResolutionEntry {
  id: string;
  title: string;
  category: ResolutionCategory;
  difficulty: ResolutionDifficulty;
  firstStep: string;
  sevenDayChallenge: string;
  thirtyDayChallenge: string;
  mode: "7-day" | "30-day";
  completed: boolean;
  savedAt: string;
}

/**
 * Picks a random Christmas challenge avoiding already-completed IDs cleanly.
 */
export function pickRandomPartyChallenge(
  pool: ChristmasPartyChallenge[],
  excludeIds: Set<string> = new Set()
): ChristmasPartyChallenge | null {
  const active = pool.filter((item) => !excludeIds.has(item.id));
  if (active.length === 0) return null;
  return active[getSecureRandomInt(active.length)];
}
