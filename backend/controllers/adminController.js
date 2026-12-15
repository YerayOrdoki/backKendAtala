const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
require('../models/Item');
const UserItem = require('../models/UserItem');

function regexa(q) {
  return new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

function ez404(res) {
  return res.status(404).send('Ez da aurkitu');
}

function mezuaIrakurri(req) {
  return req.query.mezua || null;
}

function hasiera(req, res, next) {
  Promise.all([User.countDocuments(), UserItem.countDocuments()])
    .then(([erabiltzaileak, bildumaSarrerak]) =>
      res.render('admin/index', { erabiltzaileak, bildumaSarrerak, mezua: mezuaIrakurri(req) }))
    .catch(next);
}

/* ---------- Erabiltzaileak ---------- */

function erabiltzaileZerrenda(req, res, next) {
  const { q = '', role = '' } = req.query;
  const iragazkia = {};
  if (role === 'user' || role === 'admin') iragazkia.role = role;
  if (q) {
    const r = regexa(q);
    iragazkia.$or = [{ name: r }, { lastName: r }, { email: r }];
  }
  User.find(iragazkia).select('-password').sort({ createdAt: -1 })
    .then((erabiltzaileak) => res.render('admin/users', {
      erabiltzaileak, q, role, mezua: mezuaIrakurri(req), uneko: req.session.userId
    }))
    .catch(next);
}

function erabiltzaileFormularioBerria(req, res) {
  res.render('admin/userForm', { erabiltzailea: {}, berria: true, akatsak: [] });
}

async function erabiltzaileXehetasuna(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return ez404(res);
    const erabiltzailea = await User.findById(req.params.id).select('-password');
    if (!erabiltzailea) return ez404(res);
    const bilduma = (await UserItem.find({ user: erabiltzailea._id }).populate('item'))
      .filter((d) => d.item);
    res.render('admin/user', { erabiltzailea, bilduma, uneko: req.session.userId });
  } catch (e) { next(e); }
}

async function erabiltzaileFormularioEdizioa(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return ez404(res);
    const erabiltzailea = await User.findById(req.params.id).select('-password');
    if (!erabiltzailea) return ez404(res);
    res.render('admin/userForm', { erabiltzailea, berria: false, akatsak: [] });
  } catch (e) { next(e); }
}

async function erabiltzaileaSortu(req, res, next) {
  const { name, lastName, email, password, role } = req.body;
  const datuak = { name, lastName, email, role: role === 'admin' ? 'admin' : 'user' };
  if (!password || password.length < 8) {
    return res.status(400).render('admin/userForm', {
      erabiltzailea: datuak, berria: true, akatsak: ['Pasahitzak gutxienez 8 karaktere behar ditu']
    });
  }
  try {
    await User.create({ ...datuak, password: await bcrypt.hash(password, 12) });
    res.redirect('/admin/users?mezua=' + encodeURIComponent('Erabiltzailea sortuta'));
  } catch (e) {
    if (e.code === 11000 || e.name === 'ValidationError') {
      const akatsak = e.code === 11000
        ? ['Email hori jada erregistratuta dago']
        : Object.values(e.errors).map((x) => x.message);
      return res.status(400).render('admin/userForm', { erabiltzailea: datuak, berria: true, akatsak });
    }
    next(e);
  }
}

async function erabiltzaileaEguneratu(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return ez404(res);
    const erabiltzailea = await User.findById(req.params.id);
    if (!erabiltzailea) return ez404(res);

    const { name, lastName, email, password, role } = req.body;
    const akatsak = [];

    if (role && role !== erabiltzailea.role) {
      if (erabiltzailea._id.toString() === req.session.userId) akatsak.push('Ezin duzu zeure rola aldatu');
      else if (!['user', 'admin'].includes(role)) akatsak.push('Rol baliogabea');
      else erabiltzailea.role = role;
    }
    if (password) {
      if (password.length < 8) akatsak.push('Pasahitza laburregia da');
      else erabiltzailea.password = await bcrypt.hash(password, 12);
    }
    erabiltzailea.name = name;
    erabiltzailea.lastName = lastName;
    erabiltzailea.email = email;

    if (akatsak.length === 0) {
      try { await erabiltzailea.save(); }
      catch (e) {
        if (e.code === 11000) akatsak.push('Email hori beste erabiltzaile batek erabiltzen du');
        else if (e.name === 'ValidationError') akatsak.push(...Object.values(e.errors).map((x) => x.message));
        else throw e;
      }
    }
    if (akatsak.length) {
      return res.status(400).render('admin/userForm', { erabiltzailea, berria: false, akatsak });
    }
    res.redirect('/admin/users?mezua=' + encodeURIComponent('Erabiltzailea eguneratuta'));
  } catch (e) { next(e); }
}

async function erabiltzaileaEzabatu(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return ez404(res);
    if (req.params.id === req.session.userId) {
      return res.redirect('/admin/users?mezua=' + encodeURIComponent('Ezin duzu zeure burua ezabatu'));
    }
    const ezabatua = await User.findByIdAndDelete(req.params.id);
    if (!ezabatua) return ez404(res);
    const bilduma = await UserItem.deleteMany({ user: ezabatua._id });
    res.redirect('/admin/users?mezua=' + encodeURIComponent(
      `Erabiltzailea ezabatuta (${bilduma.deletedCount} bilduma sarrera)`));
  } catch (e) { next(e); }
}

module.exports = {
  hasiera,
  erabiltzaileZerrenda, erabiltzaileFormularioBerria, erabiltzaileXehetasuna,
  erabiltzaileFormularioEdizioa, erabiltzaileaSortu, erabiltzaileaEguneratu, erabiltzaileaEzabatu
};