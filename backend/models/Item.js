const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  apiId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  izena: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 200
  },
  irudia: {
    type: String,
    required: true,
    trim: true
  },
  generoa: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  plataforma: {
    type: String,
    required: true,
    trim: true,
    enum: ['PC (Windows)', 'Web Browser', 'PC (Windows), Web Browser']
  },
  deskribapena: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  },
  garatzailea: {
    type: String,
    trim: true,
    maxlength: 200,
    default: ''
  },
  argitaratzailea: {
    type: String,
    trim: true,
    maxlength: 200,
    default: ''
  },
  argitaratzeData: {
    type: Date,
    min: new Date('1990-01-01'),
    max: Date.now
  }
});

module.exports = mongoose.model('Item', itemSchema);