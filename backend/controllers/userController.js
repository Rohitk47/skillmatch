const User = require('../models/User');
const path = require('path');
const fs = require('fs');

// GET /api/users/profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const allowed = ['name','bio','location','phone','skills','desiredRole','desiredSalary',
      'workType','githubUrl','linkedinUrl','portfolioUrl','preferences','company','industry','website'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true, runValidators: true });
    res.json({ success: true, message: 'Profile updated!', user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/users/experience
const addExperience = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { experience: req.body }, $inc: { points: 10 } },
      { new: true }
    );
    res.json({ success: true, experience: user.experience });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/users/experience/:id
const deleteExperience = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { experience: { _id: req.params.id } } },
      { new: true }
    );
    res.json({ success: true, experience: user.experience });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/users/project
const addProject = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { projects: req.body }, $inc: { points: 15 } },
      { new: true }
    );
    if (user.projects.length === 3) {
      await User.findByIdAndUpdate(req.user.id, {
        $push: { badges: { name: 'Project Builder', icon: '🏗️', description: 'Added 3 projects!' } }
      });
    }
    res.json({ success: true, projects: user.projects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/users/project/:id
const deleteProject = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { projects: { _id: req.params.id } } },
      { new: true }
    );
    res.json({ success: true, projects: user.projects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/users/resume
const uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const user = await User.findById(req.user.id);
    if (user.resume?.path) {
      const oldPath = path.join(__dirname, '..', user.resume.path);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const resumeData = { filename: req.file.originalname, path: `/uploads/${req.file.filename}`, uploadedAt: new Date() };
    await User.findByIdAndUpdate(req.user.id, { $set: { resume: resumeData }, $inc: { points: 25 } });

    if (!user.badges.find(b => b.name === 'Resume Ready')) {
      await User.findByIdAndUpdate(req.user.id, {
        $push: { badges: { name: 'Resume Ready', icon: '📄', description: 'Uploaded resume!' } }
      });
    }
    res.json({ success: true, message: 'Resume uploaded!', resume: resumeData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/users/leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ role: 'jobseeker', isActive: true })
      .select('name avatar points level badges streak')
      .sort('-points').limit(20);
    res.json({ success: true, leaderboard: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/users/dashboard
const getDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const fields = [user.name, user.bio, user.location, user.phone,
      user.skills?.length > 0, user.experience?.length > 0, user.projects?.length > 0,
      user.resume?.path, user.githubUrl, user.linkedinUrl];
    const profileCompletion = Math.round((fields.filter(Boolean).length / fields.length) * 100);

    res.json({
      success: true,
      stats: {
        profileCompletion, points: user.points, level: user.level,
        streak: user.streak, badges: user.badges.length,
        appliedJobs: user.appliedJobs.length, skills: user.skills.length,
        nextLevelPoints: (user.level * 100) - user.points
      },
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getProfile, updateProfile, addExperience, deleteExperience, addProject, deleteProject, uploadResume, getLeaderboard, getDashboard };
