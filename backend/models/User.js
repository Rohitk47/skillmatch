const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['jobseeker', 'recruiter', 'admin'], default: 'jobseeker' },
  avatar: { type: String, default: '' },
  bio: { type: String, maxlength: 500 },
  location: { type: String },
  phone: { type: String },

  // Job Seeker Fields
  skills: [String],
  experience: [{
    company: String, role: String, startDate: Date,
    endDate: Date, current: { type: Boolean, default: false }, description: String
  }],
  projects: [{
    name: String, description: String,
    techStack: [String], link: String, github: String
  }],
  education: [{
    institution: String, degree: String, field: String, year: Number, grade: String
  }],
  resume: { filename: String, path: String, uploadedAt: Date },
  desiredRole: String,
  desiredSalary: Number,
  workType: { type: String, enum: ['remote', 'onsite', 'hybrid', 'any'], default: 'any' },
  githubUrl: String,
  linkedinUrl: String,
  portfolioUrl: String,

  // Recruiter Fields
  company: String,
  companySize: String,
  industry: String,
  website: String,

  // Gamification
  points: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  badges: [{
    name: String, icon: String, description: String,
    earnedAt: { type: Date, default: Date.now }
  }],
  streak: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },
  completedTests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Test' }],
  appliedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],

  // Notifications
  notifications: [{
    message: String,
    type: { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }],

  preferences: {
    darkMode: { type: Boolean, default: true },
    emailNotifications: { type: Boolean, default: true }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.updateLevel = function () {
  this.level = Math.floor(this.points / 100) + 1;
};

module.exports = mongoose.model('User', userSchema);
