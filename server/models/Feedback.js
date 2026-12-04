const mongoose = require('mongoose');

module.exports = mongoose.model('feedback', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  note: String,
}, { timestamps: true }));
