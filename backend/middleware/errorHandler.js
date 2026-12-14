function ez404(req, res, next) {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Ruta ez da aurkitu' }
    });
  }
  next();
}

function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  if (status === 400) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Datu baliogabeak', details: ['JSON baliogabea'] }
    });
  }
  return res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'Zerbitzariko errorea' }
  });
}

module.exports = { ez404, errorHandler };