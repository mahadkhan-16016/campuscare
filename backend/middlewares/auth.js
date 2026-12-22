// auth.js - custom middlewares that protect routes
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function readToken(req) {
  const header = req.headers.authorization || ""; // "Bearer eyJhbGci..."
  return header.startsWith("Bearer ") ? header.split(" ")[1] : null;
}

// finds the user of a token. The role comes from the database, so a role change works at once
function findUser(token) {
  const data = jwt.verify(token, process.env.JWT_SECRET); // throws if fake or expired
  return User.findById(data.id).then((user) => user && { id: String(user._id), name: user.name, role: user.role, email: user.email });
}

// protect: is the user logged in?
function protect(req, res, next) {
  const token = readToken(req);
  if (!token) return res.status(401).json({ message: "Please log in first" });

  Promise.resolve()
    .then(() => findUser(token))
    .then((user) => {
      if (!user) return res.status(401).json({ message: "This account no longer exists" });
      req.user = user;
      next();
    })
    .catch(() => res.status(401).json({ message: "Your login has expired, please log in again" }));
}

// optionalUser: the page is public, but a logged in user may see more
function optionalUser(req, res, next) {
  const token = readToken(req);
  if (!token) return next();

  Promise.resolve()
    .then(() => findUser(token))
    .then((user) => {
      req.user = user;
      next();
    })
    .catch(() => next());
}

// allow("admin", "technician"): only these roles may continue (always used after protect)
function allow(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Only ${roles.join(" or ")} can do this` });
    }
    next();
  };
}

module.exports = { protect, optionalUser, allow };
