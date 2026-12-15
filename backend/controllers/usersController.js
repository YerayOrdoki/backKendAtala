const bcrypt = require('bcryptjs');
const User = require('../models/User');
const UserItem = require('../models/UserItem');

function errorea(res, status, code, message, details) {
  const error = { code, message };
  if (details) error.details = details;
  return res.status(status).json({ success: false, error });
}

function lortuErabiltzaileak(req, res, next) {
  const { q, role } = req.query;
  const iragazkia = {};

  if (role === 'user' || role === 'admin') iragazkia.role = role;
  if (q) {
    const testua = String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(testua, 'i');
    iragazkia.$or = [{ name: regex }, { lastName: regex }, { email: regex }];
  }

  User.find(iragazkia).select('-password').sort({ createdAt: -1 })
    .then((erabiltzaileak) => res.status(200).json({
      success: true, data: erabiltzaileak, total: erabiltzaileak.length, message: 'Erabiltzaileak lortuta'
    }))
    .catch(next);
}

async function lortuErabiltzailea(req, res, next) {
  try {
    const erabiltzailea = await User.findById(req.params.id).select('-password');
    if (!erabiltzailea) return errorea(res, 404, 'NOT_FOUND', 'Erabiltzailea ez da aurkitu');

    const bilduma = await UserItem.find({ user: erabiltzailea._id }).populate('item');
    return res.status(200).json({
      success: true,
      data: { erabiltzailea, bilduma: bilduma.filter((d) => d.item) },
      message: 'Erabiltzailea lortuta'
    });
  } catch (e) {
    next(e);
  }
}

async function sortuErabiltzailea(req, res, next) {
  const { name, lastName, email, password, role } = req.body;
  if (!name || !lastName || !email || !password || password.length < 8) {
    return errorea(res, 400, 'VALIDATION_ERROR', 'Datu baliogabeak',
      ['name, lastName, email eta password (gutxienez 8 karaktere) beharrezkoak dira']);
  }

  try {
    const hash = await bcrypt.hash(password, 12);
    const sortua = await User.create({
      name, lastName, email, password: hash, role: role === 'admin' ? 'admin' : 'user'
    });
    const emaitza = sortua.toObject();
    delete emaitza.password;
    return res.status(201).json({ success: true, data: emaitza, message: 'Erabiltzailea sortuta' });
  } catch (e) {
    if (e.code === 11000) return errorea(res, 409, 'CONFLICT', 'Email hori jada erregistratuta dago');
    if (e.name === 'ValidationError') return errorea(res, 400, 'VALIDATION_ERROR', 'Datu baliogabeak', Object.values(e.errors).map((x) => x.message));
    next(e);
  }
}

async function eguneratuErabiltzailea(req, res, next) {
  try {
    const erabiltzailea = await User.findById(req.params.id);
    if (!erabiltzailea) return errorea(res, 404, 'NOT_FOUND', 'Erabiltzailea ez da aurkitu');

    const { name, lastName, email, password, role } = req.body;

    if (role !== undefined && role !== erabiltzailea.role) {
      if (erabiltzailea._id.toString() === req.session.userId) {
        return errorea(res, 400, 'VALIDATION_ERROR', 'Ezin duzu zeure rola aldatu');
      }
      if (!['user', 'admin'].includes(role)) {
        return errorea(res, 400, 'VALIDATION_ERROR', 'Rol baliogabea');
      }
      erabiltzailea.role = role;
    }
    if (name !== undefined) erabiltzailea.name = name;
    if (lastName !== undefined) erabiltzailea.lastName = lastName;
    if (email !== undefined) erabiltzailea.email = email;
    if (password) {
      if (password.length < 8) return errorea(res, 400, 'VALIDATION_ERROR', 'Pasahitza laburregia da');
      erabiltzailea.password = await bcrypt.hash(password, 12);
    }

    await erabiltzailea.save();
    const emaitza = erabiltzailea.toObject();
    delete emaitza.password;
    return res.status(200).json({ success: true, data: emaitza, message: 'Erabiltzailea eguneratuta' });
  } catch (e) {
    if (e.code === 11000) return errorea(res, 409, 'CONFLICT', 'Email hori beste erabiltzaile batek erabiltzen du');
    if (e.name === 'ValidationError') return errorea(res, 400, 'VALIDATION_ERROR', 'Datu baliogabeak', Object.values(e.errors).map((x) => x.message));
    next(e);
  }
}

async function ezabatuErabiltzailea(req, res, next) {
  try {
    if (req.params.id === req.session.userId) {
      return errorea(res, 400, 'VALIDATION_ERROR', 'Ezin duzu zeure burua ezabatu');
    }
    const ezabatua = await User.findByIdAndDelete(req.params.id);
    if (!ezabatua) return errorea(res, 404, 'NOT_FOUND', 'Erabiltzailea ez da aurkitu');

    const bilduma = await UserItem.deleteMany({ user: ezabatua._id });
    return res.status(200).json({
      success: true,
      data: { id: ezabatua._id, bildumaSarreraEzabatuak: bilduma.deletedCount },
      message: 'Erabiltzailea eta bere bilduma ezabatuta'
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  lortuErabiltzaileak, lortuErabiltzailea, sortuErabiltzailea,
  eguneratuErabiltzailea, ezabatuErabiltzailea
};