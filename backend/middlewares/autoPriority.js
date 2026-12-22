// autoPriority.js - the "smart assistant": it reads the text and suggests priority and category.
// It is rule based: it searches the complaint text for important words.
const RULES = [
  { priority: "High", hours: 24, words: ["fire", "spark", "smoke", "shock", "leak", "flood", "gas", "danger", "burst"] },
  { priority: "Medium", hours: 72, words: ["broken", "not working", "wifi", "internet", "projector", "fan", "light", "slow"] },
];
const DEFAULT_RULE = { priority: "Low", hours: 168 }; // 168 hours = 7 days

const CATEGORY_WORDS = {
  Internet: ["wifi", "wi-fi", "internet", "network", "lan"],
  Electrical: ["light", "fan", "switch", "socket", "spark", "shock", "wire", "projector", "ac ", "air condition", "power"],
  Plumbing: ["water", "tap", "leak", "pipe", "washroom", "toilet", "drain", "flush"],
  Furniture: ["chair", "desk", "table", "bench", "door", "window", "board", "cupboard"],
  Cleaning: ["dirty", "dust", "garbage", "trash", "clean", "smell", "dustbin"],
};

// \b means "start of a word", so "gas" does not match inside "Vegas"
const hasWord = (text, word) => new RegExp(`\\b${word}`).test(text);

function findRule(text) {
  const lowerText = String(text).toLowerCase();
  return RULES.find((rule) => rule.words.some((word) => hasWord(lowerText, word))) || DEFAULT_RULE;
}

// the category with the most matching words wins
function findCategory(text) {
  const lowerText = `${String(text).toLowerCase()} `;
  let best = "";
  let bestCount = 0;
  Object.entries(CATEGORY_WORDS).forEach(([category, words]) => {
    const count = words.filter((word) => hasWord(lowerText, word)).length;
    if (count > bestCount) {
      best = category;
      bestCount = count;
    }
  });
  return best;
}

function autoPriority(req, res, next) {
  const { title = "", description = "" } = req.body || {};
  const rule = findRule(`${title} ${description}`);

  req.priority = rule.priority;
  req.deadline = new Date(Date.now() + rule.hours * 60 * 60 * 1000);
  next();
}

module.exports = { autoPriority, findRule, findCategory };
