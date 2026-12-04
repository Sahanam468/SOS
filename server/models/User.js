const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'volunteer'], default: 'user' },
  available: { type: Boolean, default: true },

  // Patient details (from your signup screen)
  gender: String,
  dob: String,
  address: String,
  bloodGroup: String,
  emergencyContact: String,
  medicalConditions: String,

  // Volunteer details
  languages: String,
  transport: String,
  medicalTraining: String,
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);