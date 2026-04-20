const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { validationResult } = require('express-validator');

// POST /api/auth/signup
const signup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { name, email, password, role, company } = req.body;

    if (await User.findOne({ email }))
      return res.status(400).json({ success: false, message: 'Email already registered.' });

    const user = await User.create({
      name, email, password,
      role: role || 'jobseeker',
      company: role === 'recruiter' ? company : undefined,
      points: 50,
      badges: [{ name: 'Welcome Explorer', icon: '🚀', description: 'Joined SkillMatch!' }]
    });

    const token = generateToken(user._id);
    res.status(201).json({
      success: true, message: 'Account created!', token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, points: user.points, badges: user.badges, level: user.level }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });

    // Streak logic
    const today = new Date();
    const daysDiff = Math.floor((today - new Date(user.lastActive)) / (1000 * 60 * 60 * 24));
    if (daysDiff === 1) { user.streak += 1; user.points += 10; }
    else if (daysDiff > 1) user.streak = 1;
    user.lastActive = today;
    user.updateLevel();
    await user.save();

    const token = generateToken(user._id);
    res.json({
      success: true, message: 'Login successful!', token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, points: user.points, level: user.level, streak: user.streak, badges: user.badges, skills: user.skills, company: user.company, preferences: user.preferences }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { signup, login, getMe };
