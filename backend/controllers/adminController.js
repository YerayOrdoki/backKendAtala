const config = require('../config');

const BASE = `http://127.0.0.1:${config.port}/api`;

function ez404(res) {
  return res.status(404).send('Ez da aurkitu');
}

function mezuaIrakurri(req) {
  return req.query.mezua || null;
}

async function api(req, metodoa, bidea, gorputza) {
  const aukerak = { method: metodoa, headers: { cookie: req.headers.cookie || '' } };
  if (gorputza) {
    aukerak.headers['Content-Type'] = 'application/json';
    aukerak.body = JSON.stringify(gorputza);
  }
  const erantzuna = await fetch(BASE + bidea, aukerak);
  const json = await erantzuna.json().catch(() => null);
  return { ok: erantzuna.ok, status: erantzuna.status, json };
}

function akatsakAtera(json) {
  const e = json && json.error;
  if (!e) return ['Errore ezezaguna'];
  return e.details && e.details.length ? e.details : [e.message];
}

function berriztatu(res, mezua) {
  return res.redirect('/admin/users?mezua=' + encodeURIComponent(mezua));
}

async function hasiera(req, res, next) {
  try {
    const r = await api(req, 'GET', '/users');
    if (!r.ok) return next(new Error('API errorea: ' + r.status));
    res.render('admin/index', { erabiltzaileak: r.json.total, mezua: mezuaIrakurri(req) });
  } catch (e) { next(e); }
}

async function erabiltzaileZerrenda(req, res, next) {
  const { q = '', role = '' } = req.query;
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (role) params.set('role', role);
  try {
    const r = await api(req, 'GET', '/users?' + params.toString());
    if (!r.ok) return next(new Error('API errorea: ' + r.status));
    res.render('admin/users', {
      erabiltzaileak: r.json.data, q, role,
      mezua: mezuaIrakurri(req), uneko: req.session.userId
    });
  } catch (e) { next(e); }
}

function erabiltzaileFormularioBerria(req, res) {
  res.render('admin/userForm', { erabiltzailea: {}, berria: true, akatsak: [] });
}

async function erabiltzaileXehetasuna(req, res, next) {
  try {
    const r = await api(req, 'GET', '/users/' + encodeURIComponent(req.params.id));
    if (r.status === 404 || r.status === 400) return ez404(res);
    if (!r.ok) return next(new Error('API errorea: ' + r.status));
    res.render('admin/user', {
      erabiltzailea: r.json.data.erabiltzailea,
      bilduma: r.json.data.bilduma,
      uneko: req.session.userId
    });
  } catch (e) { next(e); }
}

async function erabiltzaileFormularioEdizioa(req, res, next) {
  try {
    const r = await api(req, 'GET', '/users/' + encodeURIComponent(req.params.id));
    if (r.status === 404 || r.status === 400) return ez404(res);
    if (!r.ok) return next(new Error('API errorea: ' + r.status));
    res.render('admin/userForm', {
      erabiltzailea: r.json.data.erabiltzailea, berria: false, akatsak: []
    });
  } catch (e) { next(e); }
}

async function erabiltzaileaSortu(req, res, next) {
  const { name, lastName, email, password, role } = req.body;
  const datuak = { name, lastName, email, password, role };
  try {
    const r = await api(req, 'POST', '/users', datuak);
    if (r.ok) return berriztatu(res, 'Erabiltzailea sortuta');
    if (r.status >= 500) return next(new Error('API errorea: ' + r.status));
    res.status(r.status).render('admin/userForm', {
      erabiltzailea: { name, lastName, email, role }, berria: true, akatsak: akatsakAtera(r.json)
    });
  } catch (e) { next(e); }
}

async function erabiltzaileaEguneratu(req, res, next) {
  const { name, lastName, email, password, role } = req.body;
  const datuak = { name, lastName, email, role };
  if (password) datuak.password = password;
  try {
    const r = await api(req, 'PUT', '/users/' + encodeURIComponent(req.params.id), datuak);
    if (r.ok) return berriztatu(res, 'Erabiltzailea eguneratuta');
    if (r.status === 404) return ez404(res);
    if (r.status >= 500) return next(new Error('API errorea: ' + r.status));
    res.status(r.status).render('admin/userForm', {
      erabiltzailea: { _id: req.params.id, name, lastName, email, role },
      berria: false, akatsak: akatsakAtera(r.json)
    });
  } catch (e) { next(e); }
}

async function erabiltzaileaEzabatu(req, res, next) {
  try {
    const r = await api(req, 'DELETE', '/users/' + encodeURIComponent(req.params.id));
    if (r.status === 404) return ez404(res);
    if (r.ok) {
      return berriztatu(res, `Erabiltzailea ezabatuta (${r.json.data.bildumaSarreraEzabatuak} bilduma sarrera)`);
    }
    if (r.status >= 500) return next(new Error('API errorea: ' + r.status));
    berriztatu(res, akatsakAtera(r.json).join('. '));
  } catch (e) { next(e); }
}

module.exports = {
  hasiera,
  erabiltzaileZerrenda, erabiltzaileFormularioBerria, erabiltzaileXehetasuna,
  erabiltzaileFormularioEdizioa, erabiltzaileaSortu, erabiltzaileaEguneratu, erabiltzaileaEzabatu
};