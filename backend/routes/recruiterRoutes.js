const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { createJob, getMyJobs, getApplicants, updateApplicantStatus, updateJob, deleteJob, getDashboard } = require('../controllers/recruiterController');
const router = express.Router();

router.use(protect, authorize('recruiter', 'admin'));
router.get('/dashboard', getDashboard);
router.post('/jobs', createJob);
router.get('/jobs', getMyJobs);
router.put('/jobs/:id', updateJob);
router.delete('/jobs/:id', deleteJob);
router.get('/jobs/:id/applicants', getApplicants);
router.put('/jobs/:jobId/applicants/:userId', updateApplicantStatus);

module.exports = router;
