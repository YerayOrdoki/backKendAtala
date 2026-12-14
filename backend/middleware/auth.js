function saioaBeharra(req, res, next) {
  if (req.session && req.session.userId) return next();
  res.status(401).json({
    success: false,
    error: { code: 'UNAUTHORIZED', message: 'Saioa hasi behar duzu' }
  });
}

function orriaBabestu(req, res, next) {
  if (req.session && req.session.userId) return next();
  res.redirect('/login');
}

module.exports = { saioaBeharra, orriaBabestu };