const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  skill: { type: String, required: true },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
  questions: [{
    question: { type: String, required: true },
    options: [String],
    correctAnswer: { type: String, required: true },
    type: { type: String, enum: ['mcq', 'text'], default: 'mcq' },
    points: { type: Number, default: 10 },
    explanation: String
  }],
  timeLimit: { type: Number, default: 30 },
  passingScore: { type: Number, default: 60 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isPublic: { type: Boolean, default: true },
  attempts: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    answers: [{ questionId: mongoose.Schema.Types.ObjectId, answer: String, isCorrect: Boolean, pointsEarned: Number }],
    score: Number,
    totalPoints: Number,
    percentage: Number,
    timeTaken: Number,
    passed: Boolean,
    completedAt: { type: Date, default: Date.now }
  }],
  tags: [String],
  badgeOnCompletion: String
}, { timestamps: true });

module.exports = mongoose.model('Test', testSchema);
