// database.js - connects to MongoDB one time and reuses the connection
const mongoose = require("mongoose");

let connection = null; // the promise of the connection

function connectDB() {
  if (!connection) {
    connection = mongoose.connect(process.env.MONGO_URI).catch((error) => {
      connection = null; // forget the failed try, so the next request can try again
      throw error;
    });
  }
  return connection;
}

// custom middleware: continue only when the database is connected
function requireDB(req, res, next) {
  connectDB()
    .then(() => next())
    .catch(next);
}

module.exports = { connectDB, requireDB };
