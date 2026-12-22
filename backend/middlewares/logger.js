// logger.js - custom middleware that prints and times every request
function logger(req, res, next) {
  const start = Date.now();

  // res.json is called when we answer, so we add our timing header just before it runs
  const originalJson = res.json.bind(res);
  res.json = (data) => {
    const time = Date.now() - start;
    res.set("X-Response-Time", `${time}ms`);
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${time}ms)`);
    return originalJson(data);
  };

  next(); // pass the request to the next middleware
}

module.exports = logger;
