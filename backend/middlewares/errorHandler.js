// errorHandler.js - one place that answers every error

// runs when no route matched the URL
function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express knows this is an error middleware because it has FOUR parameters
function errorHandler(error, req, res, next) {
  let status = error.status || 500;
  let message = status === 500 ? "Something went wrong on the server" : error.message;

  if (error.name === "ValidationError") {
    status = 400; // the data broke a rule of the Mongoose schema
    message = Object.values(error.errors).map((item) => item.message).join(", ");
  }
  if (error.name === "CastError") {
    status = 400; // the id or a value has a wrong format
    message = "Invalid id or value";
  }
  if (error.type === "entity.too.large") message = "The upload is too large";
  if (error.code === 11000) {
    status = 409; // a unique field already has this value
    message = "This record already exists";
  }

  if (status === 500) console.error(error); // full details only in our terminal
  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
