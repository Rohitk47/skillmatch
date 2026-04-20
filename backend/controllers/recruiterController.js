const Job = require('../models/Job');
const User = require('../models/User');

// POST /api/recruiter/jobs
const createJob = async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, recruiter: req.user.id, company: req.body.company || req.user.company });
    await User.findByIdAndUpdate(req.user.id, { $inc: { points: 30 } });
    res.status(201).json({ success: true, message: 'Job posted!', job });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/recruiter/jobs
const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user.id }).sort('-createdAt');
    res.json({ success: true, jobs: jobs.map(j => ({ ...j.toObject(), applicantCount: j.applicants.length })) });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/recruiter/jobs/:id/applicants
const getApplicants = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('applicants.user', 'name email avatar skills experience projects points level badges resume location');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.recruiter.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Unauthorized' });

    const ranked = [...job.applicants].sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
      .map((ap, i) => ({ ...ap.toObject(), rank: i + 1 }));

    res.json({ success: true, job: { title: job.title, _id: job._id }, applicants: ranked });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PUT /api/recruiter/jobs/:jobId/applicants/:userId
const updateApplicantStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    const applicant = job.applicants.find(a => a.user.toString() === req.params.userId);
    if (!applicant) return res.status(404).json({ success: false, message: 'Applicant not found' });

    applicant.status = status;
    await job.save();

    const msgs = { shortlisted: '🎉 You were shortlisted for', interview: '📅 Interview scheduled for', hired: '🎊 You were hired for', rejected: 'Application update for' };
    const io = req.app.get('io');
    if (io) io.emit(`notification:${req.params.userId}`, { type: status === 'hired' ? 'success' : 'info', message: `${msgs[status] || 'Status updated for'} ${job.title}` });

    res.json({ success: true, message: `Status updated to ${status}` });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// PUT /api/recruiter/jobs/:id
const updateJob = async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate({ _id: req.params.id, recruiter: req.user.id }, req.body, { new: true });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, job });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// DELETE /api/recruiter/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, recruiter: req.user.id });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, message: 'Job deleted' });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/recruiter/dashboard
const getDashboard = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user.id });
    const totalApplicants = jobs.reduce((sum, j) => sum + j.applicants.length, 0);
    const totalViews = jobs.reduce((sum, j) => sum + j.views, 0);
    const activeJobs = jobs.filter(j => j.isActive).length;
    res.json({ success: true, stats: { totalJobs: jobs.length, activeJobs, totalApplicants, totalViews }, recentJobs: jobs.slice(0, 5) });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

module.exports = { createJob, getMyJobs, getApplicants, updateApplicantStatus, updateJob, deleteJob, getDashboard };
