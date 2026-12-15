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

function adminBeharra(req, res, next) {
  if (req.session && req.session.role === 'admin') return next();
  res.status(403).json({
    success: false,
    error: { code: 'FORBIDDEN', message: 'Administratzaile baimena behar da' }
  });
}

function orriaAdminBeharra(req, res, next) {
  if (!req.session || !req.session.userId) return res.redirect('/login');
  if (req.session.role === 'admin') return next();
  res.status(403).send('Ez duzu baimenik orri hau ikusteko');
}

module.exports = { saioaBeharra, orriaBabestu, adminBeharra, orriaAdminBeharra };