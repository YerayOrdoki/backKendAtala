function logger(req, res, next) {
  const hasiera = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - hasiera}ms`);
  });
  next();
}

module.exports = logger;