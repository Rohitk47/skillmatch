const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  companyLogo: { type: String, default: '' },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  requirements: [String],
  requiredSkills: [String],
  niceToHaveSkills: [String],
  location: { type: String, required: true },
  workType: { type: String, enum: ['remote', 'onsite', 'hybrid'], default: 'onsite' },
  jobType: { type: String, enum: ['full-time', 'part-time', 'contract', 'freelance', 'internship'], default: 'full-time' },
  category: String,
  salaryMin: Number,
  salaryMax: Number,
  currency: { type: String, default: 'INR' },
  experience: { min: { type: Number, default: 0 }, max: Number },
  education: String,
  benefits: [String],
  tags: [String],
  applicants: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    appliedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['applied', 'shortlisted', 'interview', 'rejected', 'hired'], default: 'applied' },
    matchScore: Number,
    coverLetter: String
  }],
  isFreelance: { type: Boolean, default: false },
  budget: { min: Number, max: Number, type: { type: String, enum: ['fixed', 'hourly'] } },
  duration: String,
  isActive: { type: Boolean, default: true },
  deadline: Date,
  views: { type: Number, default: 0 },
  difficultyLevel: { type: String, enum: ['entry', 'mid', 'senior', 'lead', 'executive'] }
}, { timestamps: true });

jobSchema.index({ title: 'text', description: 'text', requiredSkills: 'text' });

module.exports = mongoose.model('Job', jobSchema);
