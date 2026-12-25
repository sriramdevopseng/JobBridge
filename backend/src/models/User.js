const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['candidate', 'recruiter'], default: 'candidate' },
  headline: { type: String, default: '' },
  location: { type: String, default: '' },
  skills: [{ type: String, trim: true }]
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);