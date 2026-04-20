const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getJobs, getJob, applyJob, seedJobs } = require('../controllers/jobController');
const router = express.Router();

router.get('/', getJobs);
router.get('/:id', getJob);
router.post('/:id/apply', protect, authorize('jobseeker'), applyJob);
router.post('/seed', protect, seedJobs); // Dev only

module.exports = router;
