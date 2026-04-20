const express = require('express');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { getProfile, updateProfile, addExperience, deleteExperience, addProject, deleteProject, uploadResume, getLeaderboard, getDashboard } = require('../controllers/userController');
const router = express.Router();

router.use(protect);
router.get('/dashboard', getDashboard);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/experience', addExperience);
router.delete('/experience/:id', deleteExperience);
router.post('/project', addProject);
router.delete('/project/:id', deleteProject);
router.post('/resume', upload.single('resume'), uploadResume);
router.get('/leaderboard', getLeaderboard);

module.exports = router;
