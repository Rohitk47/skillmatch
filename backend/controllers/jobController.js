const Job = require('../models/Job');
const User = require('../models/User');

// GET /api/jobs
const getJobs = async (req, res) => {
  try {
    const { search, location, workType, jobType, skills, salaryMin, salaryMax, isFreelance, category, page = 1, limit = 12, sort = '-createdAt' } = req.query;
    const query = { isActive: true };

    if (search) query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
    if (location) query.location = { $regex: location, $options: 'i' };
    if (workType) query.workType = workType;
    if (jobType) query.jobType = jobType;
    if (category) query.category = { $regex: category, $options: 'i' };
    if (isFreelance !== undefined) query.isFreelance = isFreelance === 'true';
    if (skills) query.requiredSkills = { $in: skills.split(',').map(s => new RegExp(s.trim(), 'i')) };
    if (salaryMin) query.salaryMin = { $gte: parseInt(salaryMin) };
    if (salaryMax) query.salaryMax = { $lte: parseInt(salaryMax) };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('recruiter', 'name company avatar')
      .sort(sort).skip(skip).limit(parseInt(limit))
      .select('-applicants');

    res.json({ success: true, jobs, pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/jobs/:id
const getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiter', 'name company avatar website industry');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    job.views += 1;
    await job.save();
    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/jobs/:id/apply
const applyJob = async (req, res) => {
  try {
    const { coverLetter } = req.body;
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (job.applicants.find(a => a.user.toString() === req.user.id))
      return res.status(400).json({ success: false, message: 'Already applied!' });

    const user = await User.findById(req.user.id);
    const userSkills = user.skills.map(s => s.toLowerCase());
    const reqSkills = job.requiredSkills.map(s => s.toLowerCase());
    const matched = reqSkills.filter(s => userSkills.some(us => us.includes(s) || s.includes(us)));
    const matchScore = reqSkills.length > 0 ? Math.round((matched.length / reqSkills.length) * 100) : 50;

    job.applicants.push({ user: req.user.id, matchScore, coverLetter: coverLetter || '' });
    await job.save();
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { appliedJobs: job._id }, $inc: { points: 20 } });

    const io = req.app.get('io');
    if (io) io.emit(`notification:${job.recruiter}`, { type: 'new_applicant', message: `${user.name} applied to ${job.title}` });

    res.json({ success: true, message: 'Application submitted!', matchScore });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/jobs/seed  (Dev/Demo only)
const seedJobs = async (req, res) => {
  try {
    const jobs = [
      { title: 'Senior React Developer', company: 'TechCorp India', recruiter: req.user.id, description: 'Build scalable React web apps for millions of users. Work with a world-class engineering team.', requirements: ['3+ years React', 'TypeScript', 'REST APIs'], requiredSkills: ['React', 'JavaScript', 'TypeScript', 'Node.js', 'REST APIs'], niceToHaveSkills: ['GraphQL', 'Docker', 'AWS'], location: 'Bangalore, India', workType: 'hybrid', jobType: 'full-time', category: 'Engineering', salaryMin: 1200000, salaryMax: 2000000, experience: { min: 3, max: 6 }, benefits: ['Health Insurance', 'Stock Options', 'Remote Fridays'], tags: ['react', 'frontend'], difficultyLevel: 'senior' },
      { title: 'Python ML Engineer', company: 'AI Innovations Ltd', recruiter: req.user.id, description: 'Build production ML systems and pipelines. Work on cutting-edge NLP and computer vision projects.', requiredSkills: ['Python', 'TensorFlow', 'PyTorch', 'SQL', 'Docker'], location: 'Remote', workType: 'remote', jobType: 'full-time', category: 'Data Science', salaryMin: 1500000, salaryMax: 2500000, experience: { min: 2, max: 5 }, tags: ['python', 'ml', 'ai'], difficultyLevel: 'mid' },
      { title: 'UI/UX Designer', company: 'DesignHub', recruiter: req.user.id, description: 'Design beautiful, accessible user experiences for B2C apps.', requiredSkills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'], location: 'Mumbai, India', workType: 'onsite', jobType: 'full-time', category: 'Design', salaryMin: 800000, salaryMax: 1400000, experience: { min: 1, max: 4 }, tags: ['design', 'figma', 'ux'], difficultyLevel: 'mid' },
      { title: 'Full Stack Developer (Freelance)', company: 'StartupX', recruiter: req.user.id, description: 'Build an e-commerce platform from scratch. 3-month contract with possibility of extension.', requiredSkills: ['React', 'Node.js', 'MongoDB', 'Express'], location: 'Remote', workType: 'remote', jobType: 'freelance', category: 'Engineering', isFreelance: true, budget: { min: 80000, max: 150000, type: 'fixed' }, duration: '3 months', tags: ['react', 'nodejs', 'freelance'], difficultyLevel: 'mid' },
      { title: 'DevOps Engineer', company: 'CloudScale Tech', recruiter: req.user.id, description: 'Manage and optimize cloud infrastructure. CI/CD, Kubernetes, and AWS experience required.', requiredSkills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Terraform'], location: 'Hyderabad, India', workType: 'hybrid', jobType: 'full-time', category: 'Infrastructure', salaryMin: 1400000, salaryMax: 2200000, experience: { min: 2, max: 5 }, tags: ['devops', 'aws', 'cloud'], difficultyLevel: 'senior' },
      { title: 'Android Developer', company: 'MobileFirst Apps', recruiter: req.user.id, description: 'Build Android apps with millions of daily active users.', requiredSkills: ['Kotlin', 'Java', 'Android SDK', 'REST APIs', 'Firebase'], location: 'Pune, India', workType: 'onsite', jobType: 'full-time', category: 'Mobile', salaryMin: 900000, salaryMax: 1600000, experience: { min: 1, max: 4 }, tags: ['android', 'kotlin', 'mobile'], difficultyLevel: 'mid' },
      { title: 'Backend Node.js Developer', company: 'FinTech Solutions', recruiter: req.user.id, description: 'Design and develop scalable REST APIs for fintech products.', requiredSkills: ['Node.js', 'Express', 'MongoDB', 'Redis', 'PostgreSQL'], location: 'Gurgaon, India', workType: 'hybrid', jobType: 'full-time', category: 'Engineering', salaryMin: 1000000, salaryMax: 1800000, experience: { min: 2, max: 5 }, tags: ['nodejs', 'backend', 'api'], difficultyLevel: 'mid' },
      { title: 'Data Analyst Intern', company: 'Analytics Co', recruiter: req.user.id, description: 'Analyze large datasets and present insights to business stakeholders.', requiredSkills: ['Python', 'SQL', 'Excel', 'Tableau', 'Statistics'], location: 'Bangalore, India', workType: 'onsite', jobType: 'internship', category: 'Data Science', salaryMin: 20000, salaryMax: 35000, experience: { min: 0, max: 1 }, tags: ['data', 'analytics', 'intern'], difficultyLevel: 'entry' }
    ];
    await Job.insertMany(jobs);
    res.json({ success: true, message: `${jobs.length} demo jobs seeded!` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getJobs, getJob, applyJob, seedJobs };
