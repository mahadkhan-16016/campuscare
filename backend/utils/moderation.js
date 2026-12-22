// moderation.js - community guidelines: checks the text before it is saved.
// It is rule based: it searches the text for words that are not allowed.

const BLOCKED = [
  {
    reason: "abusive language",
    words: [
      "fuck", "fucker", "fucking", "shit", "bitch", "bastard", "asshole", "dickhead", "slut", "whore", "moron", "idiot", "stupid",
      "harami", "haramzada", "haramzadi", "kamina", "kamine", "kameena", "kanjar", "kanjri", "chutiya", "chutiye", "gandu",
      "bkl", "bsdk", "sala", "saala", "loro", "lora", "lauda", "bhenchod", "behenchod", "madarchod", "bhosdike", "bhosdi", "lanat", "gadha", "kuttay", "kutte ka bacha", "ullu ka patha", "suar",
      "حرامی", "کمینہ", "کنجر",
    ],
  },
  {
    reason: "hateful or threatening language",
    words: [
      "nigger", "faggot", "retard", "kafir", "kill you", "i will kill", "death to", "shoot you", "i hate you",
      "i hate girls", "i hate boys", "i hate sir", "i hate teacher", "i hate teachers", "maar dunga", "jaan se maar", "qatal kar",
    ],
  },
  {
    reason: "romantic or personal content",
    words: [
      "love you", "i love", "luv u", "i miss you", "my crush", "girlfriend", "boyfriend", "marry me", "date me", "go on a date",
      "kiss", "sexy", "hot girl", "hot boy", "beautiful girl", "handsome boy", "propose", "pyar", "pyaar", "mohabbat", "muhabbat",
      "ishq", "meri jaan", "shadi karo", "پیار", "محبت", "عشق",
    ],
  },
];

// a complaint must talk about at least one campus thing or problem
const CAMPUS_WORDS = [
  // electricity and internet
  "fan", "light", "bulb", "switch", "socket", "wire", "wiring", "electric", "electricity", "power", "generator", "projector", "ac",
  "air condition", "air conditioner", "heater", "computer", "pc", "monitor", "keyboard", "mouse", "printer", "speaker", "mic",
  "wifi", "wi-fi", "internet", "network", "lan", "router", "cable",
  // water and washroom
  "water", "tap", "pipe", "leak", "leaking", "leakage", "washroom", "bathroom", "toilet", "drain", "flush", "sink", "cooler", "geyser", "tank",
  // furniture and building
  "chair", "desk", "table", "bench", "door", "window", "glass", "board", "cupboard", "locker", "lock", "handle", "curtain",
  "roof", "ceiling", "wall", "floor", "tile", "stair", "stairs", "lift", "elevator", "paint", "gate", "road", "parking",
  // cleaning, safety and other services
  "dirty", "dust", "garbage", "trash", "clean", "cleaning", "smell", "dustbin", "mosquito", "insect", "rat", "dog", "pest",
  "canteen", "cafeteria", "mess", "food", "bus", "extinguisher",
  // problem words
  "broken", "damaged", "damage", "repair", "fix", "fault", "faulty", "not working", "working", "stopped", "crack", "cracked",
  "smoke", "fire", "spark", "sparks", "shock", "noise", "blocked", "overflow", "missing",
  // Roman Urdu
  "pankha", "pankhay", "bijli", "batti", "pani", "paani", "nalka", "kursi", "mez", "darwaza", "khirki", "safai", "kachra",
  "ganda", "gandi", "gande", "kharab", "toota", "tooti", "tootay", "machar",
];

// "fuuuck" and "f@ck" style tricks are cleaned before checking
function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/(?<=[a-z])[@](?=[a-z])/g, "a")
    .replace(/(?<=[a-z])[$](?=[a-z])/g, "s")
    .replace(/(?<=[a-z])0(?=[a-z])/g, "o")
    .replace(/(?<=[a-z])[1!](?=[a-z])/g, "i")
    .replace(/(?<=[a-z])3(?=[a-z])/g, "e")
    .replace(/\b(?:[a-z][.\-_*]){2,}[a-z]\b/g, (match) => match.replace(/[^a-z]/g, "")) // f.u.c.k
    .replace(/\s+/g, " ");
}

// a whole word only, so "ac" does not match inside "place". Repeated letters are allowed.
function toPattern(word, plural) {
  const body = word.replace(/(.)\1*/gu, (run, letter) => {
    const safe = letter === " " ? "[^\\p{L}]+" : letter.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return `(?:${safe}){${run.length},}`;
  });
  return new RegExp(`(?<![\\p{L}\\p{M}])${body}${plural ? "(?:s|es)?" : ""}(?![\\p{L}\\p{M}])`, "u");
}

const BLOCKED_PATTERNS = BLOCKED.map((group) => ({ reason: group.reason, patterns: group.words.map((word) => toPattern(word)) }));
const CAMPUS_PATTERNS = CAMPUS_WORDS.map((word) => toPattern(word, true));

// returns the reason when the text breaks the guidelines, otherwise null
function blockedReason(text) {
  const clean = normalize(text);
  const found = BLOCKED_PATTERNS.find((group) => group.patterns.some((pattern) => pattern.test(clean)));
  return found ? found.reason : null;
}

const isCampusRelated = (text) => CAMPUS_PATTERNS.some((pattern) => pattern.test(normalize(text)));

module.exports = { blockedReason, isCampusRelated };
