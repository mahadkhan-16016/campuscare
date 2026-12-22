// security.js - safety headers and protection against password guessing

function securityHeaders(req, res, next) {
  res.set({
    "X-Content-Type-Options": "nosniff", // the browser must not guess the file type
    "X-Frame-Options": "DENY", // other websites cannot show the API inside a frame
    "Referrer-Policy": "no-referrer",
  });
  next();
}

// after 8 wrong passwords for one email from one address, wait 15 minutes.
// The count is kept in memory, so it is a basic protection (it resets when the server restarts)
const attempts = new Map();
const WINDOW = 15 * 60 * 1000;

function limitLogin(req, res, next) {
  const key = `${req.ip}|${String(req.body?.email || "").toLowerCase().trim()}`;
  const record = attempts.get(key);
  if (record && record.count >= 8 && Date.now() - record.start < WINDOW) {
    return res.status(429).json({ message: "Too many wrong tries. Please wait 15 minutes." });
  }

  res.on("finish", () => {
    if (res.statusCode === 200) return attempts.delete(key);
    if (res.statusCode !== 401) return;
    const old = attempts.get(key);
    if (!old || Date.now() - old.start >= WINDOW) attempts.set(key, { count: 1, start: Date.now() });
    else old.count += 1;
  });
  next();
}

module.exports = { securityHeaders, limitLogin };
