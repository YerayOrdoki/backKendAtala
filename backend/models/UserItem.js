const mongoose = require('mongoose');

const userItemSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  item:      { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  rating:    { type: Number, min: 1, max: 5 },
  comment:   { type: String, maxlength: 500, trim: true },
  dateSaved: { type: Date, default: Date.now }
});

userItemSchema.index({ user: 1, item: 1 }, { unique: true });

module.exports = mongoose.model('UserItem', userItemSchema);