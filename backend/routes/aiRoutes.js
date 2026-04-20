const express = require('express');
const { protect } = require('../middleware/auth');
const { analyzeSkillGap, mockInterview, improveResume, predictCareerPath, chatAssistant, getJobMatches, generatePortfolio } = require('../controllers/aiController');
const router = express.Router();

router.use(protect);
router.post('/skill-gap', analyzeSkillGap);
router.post('/mock-interview', mockInterview);
router.post('/resume-improve', improveResume);
router.post('/career-path', predictCareerPath);
router.post('/chat', chatAssistant);
router.get('/job-matches', getJobMatches);
router.post('/generate-portfolio', generatePortfolio);

module.exports = router;
