const config = require('../config');

const BASE = `http://127.0.0.1:${config.port}/api`;
const ORRI_TAMAINA = 25;
const PLATAFORMAK = ['PC (Windows)', 'Web Browser', 'PC (Windows), Web Browser'];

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

async function apiFitxategiarekin(req, metodoa, bidea, eremuak, fitxategia) {
  const form = new FormData();
  for (const [izena, balioa] of Object.entries(eremuak)) {
    if (balioa !== undefined) form.append(izena, balioa);
  }
  if (fitxategia) {
    form.append('irudia', new Blob([fitxategia.buffer], { type: fitxategia.mimetype }), fitxategia.originalname);
  }
  const erantzuna = await fetch(BASE + bidea, {
    method: metodoa,
    headers: { cookie: req.headers.cookie || '' },
    body: form
  });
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

function berriztatuItemak(res, mezua) {
  return res.redirect('/admin/items?mezua=' + encodeURIComponent(mezua));
}

async function hasiera(req, res, next) {
  try {
    const [erabiltzaileak, itemak] = await Promise.all([
      api(req, 'GET', '/users'),
      api(req, 'GET', '/items?limit=1')
    ]);
    if (!erabiltzaileak.ok || !itemak.ok) return next(new Error('API errorea'));
    res.render('admin/index', {
      erabiltzaileak: erabiltzaileak.json.total,
      itemak: itemak.json.total,
      mezua: mezuaIrakurri(req)
    });
  } catch (e) { next(e); }
}

/* ---------- Erabiltzaileak ---------- */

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

/* ---------- Itemak ---------- */

function itemEremuak(body) {
  const b = body || {};
  const datuak = {
    izena: b.izena,
    generoa: b.generoa,
    plataforma: b.plataforma,
    deskribapena: b.deskribapena,
    garatzailea: b.garatzailea,
    argitaratzailea: b.argitaratzailea
  };
  if (b.argitaratzeData) datuak.argitaratzeData = b.argitaratzeData;
  return datuak;
}

function itemFormaErakutsi(res, status, item, berria, akatsak) {
  return res.status(status).render('admin/itemForm', { item, berria, akatsak, PLATAFORMAK });
}

async function itemZerrenda(req, res, next) {
  const { q = '', generoa = '' } = req.query;
  const orria = Math.max(parseInt(req.query.orria, 10) || 1, 1);
  const params = new URLSearchParams({ ordena: 'izena', limit: String(ORRI_TAMAINA), page: String(orria) });
  if (q) params.set('q', q);
  if (generoa) params.set('generoa', generoa);
  try {
    const r = await api(req, 'GET', '/items?' + params.toString());
    if (!r.ok) return next(new Error('API errorea: ' + r.status));
    res.render('admin/items', {
      itemak: r.json.data,
      guztira: r.json.total,
      orria,
      orriKopurua: Math.max(Math.ceil(r.json.total / ORRI_TAMAINA), 1),
      q, generoa, mezua: mezuaIrakurri(req)
    });
  } catch (e) { next(e); }
}

function itemFormularioBerria(req, res) {
  itemFormaErakutsi(res, 200, {}, true, []);
}

async function itemFormularioEdizioa(req, res, next) {
  try {
    const r = await api(req, 'GET', '/items/' + encodeURIComponent(req.params.id));
    if (r.status === 404 || r.status === 400) return ez404(res);
    if (!r.ok) return next(new Error('API errorea: ' + r.status));
    itemFormaErakutsi(res, 200, r.json.data, false, []);
  } catch (e) { next(e); }
}

async function itemaSortu(req, res, next) {
  const datuak = itemEremuak(req.body);
  if (req.igoAkatsa) return itemFormaErakutsi(res, 400, datuak, true, [req.igoAkatsa]);
  try {
    const r = await apiFitxategiarekin(req, 'POST', '/items', datuak, req.file);
    if (r.ok) return berriztatuItemak(res, 'Itema sortuta');
    if (r.status >= 500) return next(new Error('API errorea: ' + r.status));
    itemFormaErakutsi(res, r.status, datuak, true, akatsakAtera(r.json));
  } catch (e) { next(e); }
}

async function itemaEguneratu(req, res, next) {
  const datuak = itemEremuak(req.body);
  const bidea = '/items/' + encodeURIComponent(req.params.id);
  const itemErrorea = { _id: req.params.id, ...datuak };
  if (req.igoAkatsa) return itemFormaErakutsi(res, 400, itemErrorea, false, [req.igoAkatsa]);
  try {
    const r = req.file
      ? await apiFitxategiarekin(req, 'PUT', bidea, datuak, req.file)
      : await api(req, 'PATCH', bidea, datuak);
    if (r.ok) return berriztatuItemak(res, 'Itema eguneratuta');
    if (r.status === 404) return ez404(res);
    if (r.status >= 500) return next(new Error('API errorea: ' + r.status));
    itemFormaErakutsi(res, r.status, itemErrorea, false, akatsakAtera(r.json));
  } catch (e) { next(e); }
}

async function itemaEzabatu(req, res, next) {
  try {
    const r = await api(req, 'DELETE', '/items/' + encodeURIComponent(req.params.id));
    if (r.status === 404) return ez404(res);
    if (r.ok) {
      return berriztatuItemak(res, `Itema ezabatuta (${r.json.data.bildumaSarreraEzabatuak} bilduma sarrera)`);
    }
    if (r.status >= 500) return next(new Error('API errorea: ' + r.status));
    berriztatuItemak(res, akatsakAtera(r.json).join('. '));
  } catch (e) { next(e); }
}

module.exports = {
  hasiera,
  erabiltzaileZerrenda, erabiltzaileFormularioBerria, erabiltzaileXehetasuna,
  erabiltzaileFormularioEdizioa, erabiltzaileaSortu, erabiltzaileaEguneratu, erabiltzaileaEzabatu,
  itemZerrenda, itemFormularioBerria, itemFormularioEdizioa, itemaSortu, itemaEguneratu, itemaEzabatu
};