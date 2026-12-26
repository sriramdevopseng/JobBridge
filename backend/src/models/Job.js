const mongoose = require('mongoose');
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  company: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, required: true, trim: true },
  industry: { type: String, trim: true, default: 'IT & Software', maxlength: 100 },
  type: { type: String, enum: ['Full-time','Part-time','Contract','Internship','Remote'], default: 'Full-time' },
  salary: { type: String, default: 'Not disclosed' },
  description: { type: String, required: true, maxlength: 8000 },
  skills: [{ type: String, trim: true }],
  status: { type: String, enum: ['published','closed'], default: 'published' },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
module.exports = mongoose.model('Job', jobSchema);