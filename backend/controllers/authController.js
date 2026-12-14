const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { formularioAkatsak } = require('../middleware/validators');

function erregistroaErakutsi(req, res) {
  res.render('register', { akatsak: [], balioak: {} });
}

function loginaErakutsi(req, res) {
  res.render('login', { akatsak: [], balioak: {} });
}

async function erregistratu(req, res) {
  const { name, lastName, email } = req.body;
  const akatsak = formularioAkatsak(req);
  if (akatsak.length > 0) {
    return res.status(400).render('register', { akatsak, balioak: { name, lastName, email } });
  }

  const hash = await bcrypt.hash(req.body.password, 12);
  try {
    await User.create({ name, lastName, email, password: hash });
  } catch (errorea) {
    if (errorea.code === 11000) {
      return res.status(409).render('register', {
        akatsak: ['Email hori jada erregistratuta dago'],
        balioak: { name, lastName, email }
      });
    }
    throw errorea;
  }
  res.redirect('/login');
}

async function saioaHasi(req, res, next) {
  const { email } = req.body;
  const akatsak = formularioAkatsak(req);
  if (akatsak.length > 0) {
    return res.status(400).render('login', { akatsak, balioak: { email } });
  }

  const erabiltzailea = await User.findOne({ email });
  const zuzena = erabiltzailea && await bcrypt.compare(req.body.password, erabiltzailea.password);
  if (!zuzena) {
    return res.status(401).render('login', { akatsak: ['Email edo pasahitz okerra'], balioak: { email } });
  }

  req.session.regenerate((errorea) => {
    if (errorea) return next(errorea);
    req.session.userId = erabiltzailea._id.toString();
    req.session.role = erabiltzailea.role;
    res.redirect('/');
  });
}

function saioaItxi(req, res, next) {
  req.session.destroy((errorea) => {
    if (errorea) return next(errorea);
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
}

module.exports = { erregistroaErakutsi, loginaErakutsi, erregistratu, saioaHasi, saioaItxi };