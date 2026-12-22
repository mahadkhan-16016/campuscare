// server.js - the starting point of the backend
require("dotenv").config(); // loads the values from the .env file

const express = require("express");
const cors = require("cors");

const { connectDB, requireDB } = require("./middlewares/database");
const logger = require("./middlewares/logger");
const { securityHeaders } = require("./middlewares/security");
const { notFound, errorHandler } = require("./middlewares/errorHandler");
const authRoutes = require("./routes/authRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const userRoutes = require("./routes/userRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// ---------- MIDDLEWARES (they run from top to bottom for every request) ----------
app.disable("x-powered-by"); // do not tell others which framework we use
app.set("trust proxy", 1); // on Vercel the real visitor address comes through a proxy
app.use(securityHeaders);
app.use(
  cors({
    origin: (process.env.CLIENT_URL || "http://localhost:3000").split(","), // only our frontend is allowed
    exposedHeaders: ["X-Response-Time"], // lets the API Inspector read this header
  })
);
app.use(express.json({ limit: "1mb" })); // converts the JSON body into req.body (1mb for photos)
app.use(logger); // our custom middleware: prints and times every request

// ---------- ROUTES ----------
app.get("/", (req, res) => {
  res.json({ message: "CampusCare API is running" });
});
app.use("/api", requireDB); // every API route needs the database
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);

// ---------- ERROR HANDLING (must stay after the routes) ----------
app.use(notFound);
app.use(errorHandler);

// ---------- START ----------
// On our computer we open a port. On Vercel this part is skipped,
// because Vercel starts the exported app by itself.
if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      console.log("MongoDB connected");
      app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
    })
    .catch((error) => {
      console.log("MongoDB connection failed:", error.message);
      process.exit(1);
    });
}

module.exports = app;
