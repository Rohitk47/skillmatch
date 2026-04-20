const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getTests, getTest, submitTest, createTest, seedTests } = require('../controllers/testController');
const router = express.Router();

router.get('/', protect, getTests);
router.get('/:id', protect, getTest);
router.post('/:id/submit', protect, authorize('jobseeker'), submitTest);
router.post('/', protect, authorize('recruiter', 'admin'), createTest);
router.post('/seed/demo', protect, seedTests);

module.exports = router;
