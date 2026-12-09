/**
 * Character data for Tekken Dojo AI.
 * DEMO DATA: stats, strengths, charts and most move lists are placeholder values.
 * King, Law, Claudio and Xiaoyu move names (and labelled clip counts) are copied
 * from the project's own labelled dataset exports (data/exports/share/<id>/class_list.csv).
 * When the backend is connected, replace `getCharacters()` with an API call
 * returning the same `Character` shape.
 */

export type Difficulty = "Beginner" | "Intermediate" | "Advanced" | "Expert";
export type Archetype =
  | "Grappler"
  | "Rushdown"
  | "Mix-up"
  | "Poke & Punish"
  | "Stance"
  | "All-rounder"
  | "Counter-hitter"
  | "Zoner";

export interface Move {
  name: string;
  category: "Punch" | "Kick" | "Throw" | "Combo" | "Stance" | "Special";
  /** labelled clips in the project dataset (only for characters with real data) */
  clips?: number;
}

export interface Character {
  id: string;
  name: string;
  archetype: Archetype;
  playStyle: string;
  difficulty: Difficulty;
  accent: string; // crimson / ember / gold / steel family only
  hasImage: boolean;
  hasRealMoves: boolean;
  stats: { range: number; speed: number; power: number; defense: number };
  strengths: string[];
  weaknesses: string[];
  moves: Move[];
  recommendedPlaystyle: string;
  counterTips: string[];
  tagline: string;
}

export const ACCENTS = {
  crimson: "#b3122e",
  blood: "#8e0f22",
  ember: "#e2571e",
  orange: "#f07a2a",
  gold: "#c9a24a",
  oldgold: "#a8842f",
  steel: "#9aa4ae",
  bone: "#d8cfc0",
} as const;

const m = (name: string, category: Move["category"], clips?: number): Move => ({ name, category, clips });

/** move-name → category guess for the real dataset moves */
function cat(name: string): Move["category"] {
  const n = name.toLowerCase();
  if (/(throw|slam|ddt|breaker|stretch|lock|crab|twist|suplex|headlock|press|frankensteiner|chupacabra|tackle|punishment)/.test(n)) return "Throw";
  if (/(combo|rush|onslaught|>|storm|flock)/.test(n)) return "Combo";
  if (/(kick|heel|knee|shin|claw|toe|fang|cracker|crusher)/.test(n)) return "Kick";
  if (/(stance|step|sprint|armor|flight|abyss|fan|hare|fortune|phoenix)/.test(n)) return "Stance";
  if (/(fist|punch|knuckle|hook|uppercut|palm|elbow|chop|jab|hammer|cannon|lance|bites|arrow|guns|ray|edge|needle)/.test(n)) return "Punch";
  return "Special";
}
const real = (list: [string, number][]) => list.map(([n, c]) => m(n, cat(n), c));

export const characters: Character[] = [
  {
    id: "king", name: "King", archetype: "Grappler", difficulty: "Advanced", accent: ACCENTS.oldgold,
    playStyle: "Close-range grappler built around chain throws and heavy punishers.",
    tagline: "The jaguar that wrestles for the orphans.",
    hasImage: true, hasRealMoves: true,
    stats: { range: 55, speed: 58, power: 92, defense: 74 },
    strengths: ["Huge throw damage and chain-throw pressure", "Strong mid punishers", "Jaguar Step mix-ups"],
    weaknesses: ["Chain throws need precise inputs", "Lower range than zoners", "Vulnerable to sidestep at mid range"],
    moves: real([["Arm Breaker",8],["Atlas' Hammer",6],["Burning Knuckle",5],["Capital Punishment",5],["Chupacabra > Head Butt",6],["Chupacabra > Olympia Slam",6],["Chupacabra > Spinning Back Elbow",5],["Cobra Twist",7],["Diving Body Press",7],["Elbow Impact",12],["Figure Four Leg Lock",6],["Frankensteiner",6],["Front Kick > DDT",6],["Half Boston Crab",10],["Jaguar Step > High Kick",4],["Konvict Kick",5],["Muscle Armor > Emerald Elbow",6],["Muscle Armor > Jaguar Sprint",5],["Palm Strike Uppercut",4],["Quick Hook > Heel Kick",5],["Quick Hook > Uppercut",6],["Rapid King Onslaught",10],["Reverse Special Stretch Bomb",10],["Strong Knee",6],["Toll Kick",5],["Ultimate Tackle",6],["Water Parting Chop",5]]),
    recommendedPlaystyle: "Condition the opponent with mids, then cash in with command throws once they freeze on defence.",
    counterTips: ["Learn throw-break inputs for the chain throws", "Sidestep Jaguar Step follow-ups", "Keep him at mid range with long pokes"],
  },
  {
    id: "law", name: "Marshall Law", archetype: "Rushdown", difficulty: "Intermediate", accent: ACCENTS.ember,
    playStyle: "Fast rushdown with flips, frame traps and Dragon Charge pressure.",
    tagline: "Martial arts chef with a flip-kick finish.",
    hasImage: true, hasRealMoves: true,
    stats: { range: 62, speed: 88, power: 70, defense: 60 },
    strengths: ["Excellent frame data on strings", "Flip-kick launch punishers", "Relentless forward pressure"],
    weaknesses: ["Somersault is unsafe on block", "Few long-range options", "Predictable if string-heavy"],
    moves: real([["Blazing Fist Combo",7],["Dragon Bites",7],["Dragon Cannon",7],["Dragon Hammer",7],["Dragon Lance",7],["Dragon Low > Hook Kick",8],["Dragon Raise",8],["Dragon Rush Combo",6],["Dragon Storm",7],["Dragon Uppercut",8],["Dragon's Leap Shot",8],["Flash Fist",8],["Furious Rush",7],["Headlock Punch",7],["Junkyard Kick",7],["Knuckle Rush",5],["Left Right Combo",4],["Left Right Combo > Somersault Feint",7],["Left Right > Knee",6],["Low Crush",7],["Poison Arrow",12],["Rave War Combo",6],["Shaolin Spin Kicks",6],["Shin Crusher",7],["Tornado Claw",12],["Wild Dragon's Flight",8],["Wolf Fang",7]]),
    recommendedPlaystyle: "Stay in the opponent's face with safe strings, mix in lows and punish with somersault.",
    counterTips: ["Block and punish the somersault", "Duck high string enders", "Backdash out of Dragon Charge range"],
  },
  {
    id: "steve-fox", name: "Steve Fox", archetype: "Counter-hitter", difficulty: "Expert", accent: ACCENTS.steel,
    playStyle: "Boxer: no kicks, heavy weaving, ducking and counter-hit punches.",
    tagline: "Pure boxing. No kicks needed.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 58, speed: 90, power: 72, defense: 70 },
    strengths: ["Evasive stances (Peekaboo, Flicker)", "Strong counter-hit damage", "Fast jab pressure"],
    weaknesses: ["Weak low game", "Stance-heavy learning curve", "Hard to punish lows"],
    moves: [m("Flicker Jab","Punch"),m("Peekaboo Weave","Stance"),m("Lion Heart Hook","Punch"),m("Ducking Uppercut","Punch"),m("Sway Back Cross","Stance"),m("Hammer Body Blow","Punch"),m("Lightning Combo","Combo"),m("Clinch Knee Strike","Special")],
    recommendedPlaystyle: "Bait whiffs from stance, then counter-hit with hooks and uppercuts.",
    counterTips: ["Use low attacks against stances", "Avoid mashing into his counter-hits", "Throw him out of passive stances"],
  },
  {
    id: "claudio", name: "Claudio Serafino", archetype: "All-rounder", difficulty: "Intermediate", accent: ACCENTS.steel,
    playStyle: "Straightforward all-rounder with Starburst power-ups and strong whiff punishers.",
    tagline: "Exorcist with a starburst blessing.",
    hasImage: true, hasRealMoves: true,
    stats: { range: 70, speed: 72, power: 76, defense: 72 },
    strengths: ["Simple, solid fundamentals", "Starburst buffs damage", "Reliable mid tools"],
    weaknesses: ["Linear attacks lose to sidesteps", "Few tricky mix-ups", "Low range options limited"],
    moves: real([["Above the Storm",5],["Absolve",5],["Acedia",5],["Battle Scars",5],["Blue Moon",6],["Bringer of Justice",6],["Chaos Fist",6],["Circle of Judgment",6],["Crescent Heel",6],["Delayed Rising Toe Kick",5],["Dual Guns",5],["Eternal Moon",6],["Gravity Hole",6],["Into the Abyss",5],["Judgment Claw",5],["Lagrange Needle",6],["Meteor Storm",12],["Pollux",6],["Requiescat",12],["Sacred Edge",4],["Scattered Ashes",4],["Shining Ray",12],["Sky's Arc",5],["Spinning Skies",4],["Superbia",6],["Twin Claws",6],["Vanishing Storm",5]]),
    recommendedPlaystyle: "Play patient mid-range footsies, build Starburst and convert counter-hits.",
    counterTips: ["Step his linear mids", "Respect Starburst state", "Pressure him on wake-up"],
  },
  {
    id: "xiaoyu", name: "Ling Xiaoyu", archetype: "Stance", difficulty: "Advanced", accent: ACCENTS.crimson,
    playStyle: "Evasive stance character who ducks highs in Phoenix and spins in Art of Phoenix.",
    tagline: "Small target, endless evasion.",
    hasImage: true, hasRealMoves: true,
    stats: { range: 50, speed: 86, power: 62, defense: 82 },
    strengths: ["Phoenix stance ducks highs", "Hard to read movement", "Small hurtbox"],
    weaknesses: ["Low damage per hit", "Stance moves are punishable", "Weak at long range"],
    moves: real([["Bayonet",6],["Bayonet Thruster",5],["Belly Chop",5],["Bolting Rabbit",5],["Cloud Kick",5],["Clouded Peak",6],["Crescent Moon Kick",6],["Cross Lifting Palms",6],["Delayed Rising Toe Kick",6],["Eclipsing Moon",5],["Fan Dance",4],["Fan Dance > Birds Flock",6],["Feathered Fan",4],["Flare Kick",4],["Fortune",6],["Fortune Cookie",6],["Great Wall Left",3],["Knee Cracker",5],["Moonhare Palm",10],["Nutcracker",5],["Peacock Kick",6],["Phoenix Flight",6],["Poison Flower",4],["Storming Flower",12],["Sunset Fan",6],["Swivel Kick",5],["Wings of Fury",6]]),
    recommendedPlaystyle: "Duck under highs in stance and frustrate the opponent into whiffs.",
    counterTips: ["Use mids against Phoenix stance", "Block and punish stance exits", "Don't throw out random highs"],
  },
  {
    id: "paul-phoenix", name: "Paul Phoenix", archetype: "Poke & Punish", difficulty: "Intermediate", accent: ACCENTS.ember,
    playStyle: "Big-damage brawler with famous one-hit power punches and crouch-dash pressure.",
    tagline: "One punch can end a round.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 66, speed: 60, power: 95, defense: 64 },
    strengths: ["Massive single-hit damage", "Strong low/mid mix", "Good punishers"],
    weaknesses: ["Big moves are slow", "Predictable at wall", "Weak sidestep coverage"],
    moves: [m("Phoenix Smasher","Punch"),m("Deathfist","Punch"),m("Shredder","Combo"),m("Falling Leaf","Kick"),m("Sway Dash","Stance"),m("Hammer of the Gods","Punch"),m("Demolition Man","Combo"),m("Neutron Bomb","Throw")],
    recommendedPlaystyle: "Keep the opponent guessing with crouch-dash, then fire the big punch.",
    counterTips: ["Block the big punch and punish", "Sidestep straight-line attacks", "Don't panic on wake-up"],
  },
  {
    id: "bryan-fury", name: "Bryan Fury", archetype: "Counter-hitter", difficulty: "Advanced", accent: ACCENTS.blood,
    playStyle: "Aggressive cyborg kickboxer with strong counter-hits and taunt mind games.",
    tagline: "Counter-hit monster.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 64, speed: 70, power: 88, defense: 66 },
    strengths: ["Huge counter-hit rewards", "Strong wall carry", "Good low punishers"],
    weaknesses: ["Poor mobility", "Needs reads to get damage", "Vulnerable to patient play"],
    moves: [m("Mach Breaker","Punch"),m("Taunt","Special"),m("Snake Edge","Kick"),m("Jet Upper","Punch"),m("Fisherman's Slam","Throw"),m("Chopping Elbow","Punch"),m("Slash Kick","Kick"),m("Orbital Heel","Kick")],
    recommendedPlaystyle: "Stay close, wait for buttons, and counter-hit into big damage.",
    counterTips: ["Don't press buttons into his frame traps", "Block low on Snake Edge reads", "Keep distance and whiff-punish"],
  },
  {
    id: "alisa", name: "Alisa Bosconovitch", archetype: "Zoner", difficulty: "Intermediate", accent: ACCENTS.crimson,
    playStyle: "Android with chainsaws, rocket boosts and long-range harassment.",
    tagline: "Gentle android, chainsaw arms.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 84, speed: 70, power: 68, defense: 60 },
    strengths: ["Great long-range keep-out", "Plus-frame chainsaws", "Mobile airborne options"],
    weaknesses: ["Lower damage up close", "Some stances are unsafe", "Limited low game"],
    moves: [m("Destructive Form","Stance"),m("Boot","Stance"),m("Spinning Saw","Special"),m("Hover Boost","Special"),m("Shuffle Jab","Punch"),m("Death Spark","Kick"),m("Double Rocket Punch","Punch"),m("Grand Lift","Throw")],
    recommendedPlaystyle: "Keep the opponent out with long pokes and chainsaw pressure.",
    counterTips: ["Close the distance quickly", "Sidestep chainsaw strings", "Punish Boot stance"],
  },
  {
    id: "jin-kazama", name: "Jin Kazama", archetype: "All-rounder", difficulty: "Intermediate", accent: ACCENTS.crimson,
    playStyle: "Karate all-rounder with strong electric moves and a deep toolkit.",
    tagline: "The balanced fundamental fighter.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 72, speed: 78, power: 80, defense: 76 },
    strengths: ["Answers for every situation", "Strong electric punishers", "Good wall game"],
    weaknesses: ["Jack of all trades", "Execution for optimal damage", "Predictable when overused"],
    moves: [m("Electric Wind Hook Fist","Punch"),m("Demon's Paw","Punch"),m("Left Splits Kick","Kick"),m("Corpse Thrust","Punch"),m("Zanshin Stance","Stance"),m("Breaking Step","Special"),m("Double Face Kick","Kick"),m("Spinning Lariat","Throw")],
    recommendedPlaystyle: "Play solid fundamentals and punish everything precisely.",
    counterTips: ["Watch for Zanshin parry", "Sidestep straight mids", "Punish unsafe enders"],
  },
  {
    id: "kazuya", name: "Kazuya Mishima", archetype: "Mix-up", difficulty: "Expert", accent: ACCENTS.blood,
    playStyle: "Mishima wavedash mix-ups with electric launchers and devastating lows.",
    tagline: "Wavedash, guess, or lose.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 68, speed: 76, power: 90, defense: 62 },
    strengths: ["Scary mid/low mix-up", "Huge damage launchers", "Strong wall carry"],
    weaknesses: ["Very execution heavy", "Weak if wavedash is not used", "Some unsafe lows"],
    moves: [m("Electric Wind God Fist","Punch"),m("Hellsweep","Kick"),m("Twin Pistons","Punch"),m("Demon God Fist","Punch"),m("Spinning Demon","Combo"),m("Wind God Step","Stance"),m("Tsunami Kick","Kick"),m("Stonehead","Throw")],
    recommendedPlaystyle: "Approach with wavedash and force 50/50 guesses up close.",
    counterTips: ["Learn to block Hellsweep", "Keep him out of wavedash range", "Punish unsafe launchers"],
  },
  {
    id: "asuka-kazama", name: "Asuka Kazama", archetype: "Counter-hitter", difficulty: "Beginner", accent: ACCENTS.ember,
    playStyle: "Defensive style with parries, reversals and strong counter-hits.",
    tagline: "Parry first, ask later.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 60, speed: 72, power: 70, defense: 88 },
    strengths: ["Reversals and parries", "Solid punishers", "Easy to learn"],
    weaknesses: ["Lower mobility", "Short range", "Predictable reversal timing"],
    moves: [m("Spinning Back Fist","Punch"),m("Reversal","Special"),m("Leg Cutter","Kick"),m("Whirlwind Palm","Punch"),m("Naniwa Gust","Stance"),m("Earth Shaker","Throw"),m("Stun Palm","Punch"),m("Demolition Combo","Combo")],
    recommendedPlaystyle: "Let them attack, read their timing, and punish with parries.",
    counterTips: ["Use throws against her parries", "Don't swing predictably", "Keep her at range"],
  },
  {
    id: "lili", name: "Emilie 'Lili' De Rochefort", archetype: "Mix-up", difficulty: "Intermediate", accent: ACCENTS.gold,
    playStyle: "Elegant evasive fighter with backturn tricks and wall pressure.",
    tagline: "Graceful, evasive, ruthless at the wall.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 70, speed: 80, power: 66, defense: 70 },
    strengths: ["Evasive moves", "Backturn mix-ups", "Strong wall pressure"],
    weaknesses: ["Lower damage", "Some moves high-crushable", "Requires spacing knowledge"],
    moves: [m("Dendrobium","Combo"),m("Rose Arrow","Kick"),m("Matterhorn Ascent","Kick"),m("Backturn Feint","Stance"),m("Feather Fan Kick","Kick"),m("Rondo Pirouette","Special"),m("Swan Rose","Punch"),m("Grand Finale","Throw")],
    recommendedPlaystyle: "Dance around linear attacks and catch whiffs with long kicks.",
    counterTips: ["Use homing moves", "Punish backturn exits", "Avoid wall situations"],
  },
  {
    id: "nina-williams", name: "Nina Williams", archetype: "Rushdown", difficulty: "Expert", accent: ACCENTS.crimson,
    playStyle: "Assassin rushdown with fast strings, chain throws and tricky lows.",
    tagline: "Fast strings, cold mix-ups.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 60, speed: 92, power: 70, defense: 58 },
    strengths: ["Very fast strings", "Strong mix-ups", "Chain throws"],
    weaknesses: ["Execution heavy", "Low health conversion", "Weak defence options"],
    moves: [m("Divine Cannon","Kick"),m("Ivory Cutter","Combo"),m("Bad Habit","Kick"),m("Can Opener","Throw"),m("Blonde Bomb","Punch"),m("Geyser Cannon","Kick"),m("Sidestep Stab","Special"),m("Double Explosion","Combo")],
    recommendedPlaystyle: "Overwhelm with speed and keep the opponent guessing.",
    counterTips: ["Interrupt long strings", "Learn chain-throw breaks", "Duck high string enders"],
  },
  {
    id: "hwoarang", name: "Hwoarang", archetype: "Stance", difficulty: "Advanced", accent: ACCENTS.ember,
    playStyle: "Taekwondo stance flamingo pressure with endless kick strings.",
    tagline: "Stance-switching kick storm.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 76, speed: 84, power: 72, defense: 60 },
    strengths: ["Relentless kick pressure", "Multiple stances", "Great frame advantage"],
    weaknesses: ["Low damage per hit", "Stance knowledge needed", "Weak to sidesteps"],
    moves: [m("Flamingo Sidekick","Stance"),m("Sky Rocket","Kick"),m("Hunting Hawk","Kick"),m("Right Flamingo Feint","Stance"),m("Backlash","Combo"),m("Dynamite Heel","Kick"),m("Firecracker","Combo"),m("Hot Feet","Kick")],
    recommendedPlaystyle: "Keep pressure with stance transitions and never let the opponent breathe.",
    counterTips: ["Sidestep linear kicks", "Interrupt stance transitions", "Punish unsafe heel kicks"],
  },
  {
    id: "yoshimitsu", name: "Yoshimitsu", archetype: "Stance", difficulty: "Expert", accent: ACCENTS.oldgold,
    playStyle: "Unorthodox swordsman with many stances, self-damage and teleports.",
    tagline: "The strangest blade in the arena.",
    hasImage: true, hasRealMoves: false,
    stats: { range: 80, speed: 70, power: 78, defense: 66 },
    strengths: ["Unpredictable tools", "Long sword range", "Strong mind games"],
    weaknesses: ["Very hard to learn", "Self-damaging moves", "Some moves very unsafe"],
    moves: [m("Sword Sweep","Special"),m("Manji Dragonfly","Stance"),m("Flea Stance","Stance"),m("Indian Stance","Stance"),m("Poison Wind","Kick"),m("Gehosen","Special"),m("Sword Poke","Punch"),m("Spinning Fist","Punch")],
    recommendedPlaystyle: "Confuse the opponent with stances and punish their panic.",
    counterTips: ["Learn his stance tells", "Punish unsafe sword moves", "Stay patient, he loses health"],
  },
];

export const archetypes: Archetype[] = Array.from(new Set(characters.map((c) => c.archetype)));
export const difficulties: Difficulty[] = ["Beginner", "Intermediate", "Advanced", "Expert"];

export function getCharacters() {
  return characters;
}
export function getCharacter(id: string) {
  return characters.find((c) => c.id === id);
}

/** deterministic pseudo-random so demo charts are stable between builds */
function seeded(id: string) {
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
    return ((h >>> 0) % 1000) / 1000;
  };
}

/** Demo chart: move category frequency (uses real move list for categories) */
export function categoryFrequency(c: Character) {
  const cats: Move["category"][] = ["Punch", "Kick", "Throw", "Combo", "Stance", "Special"];
  const rnd = seeded(c.id);
  return cats.map((k) => {
    const real = c.moves.filter((mv) => mv.category === k).reduce((s, mv) => s + (mv.clips ?? 4), 0);
    return { category: k, uses: Math.round(real * 1.5 + rnd() * 10) };
  });
}

/** Demo chart: top transitions move A → move B */
export function topTransitions(c: Character) {
  const rnd = seeded(c.id + "tx");
  const mv = c.moves;
  const out: { from: string; to: string; count: number }[] = [];
  for (let i = 0; i < 5; i++) {
    const a = mv[Math.floor(rnd() * mv.length)];
    const b = mv[Math.floor(rnd() * mv.length)];
    out.push({ from: a.name, to: b.name, count: Math.round(8 + rnd() * 30) });
  }
  return out.sort((x, y) => y.count - x.count);
}
