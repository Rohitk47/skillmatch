const User = require('../models/User');
const Job = require('../models/Job');

// Helper: call Anthropic Claude API
const callClaude = async (system, userMsg, maxTokens = 1500) => {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: userMsg }]
    })
  });
  if (!res.ok) { const e = await res.json(); throw new Error(e.error?.message || 'Claude API failed'); }
  const data = await res.json();
  return data.content[0].text;
};

const parseJSON = (text) => {
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(clean);
};

// POST /api/ai/skill-gap
const analyzeSkillGap = async (req, res) => {
  try {
    const { jobId, customJob } = req.body;
    const user = await User.findById(req.user.id);

    let jobDesc = '', reqSkills = [];
    if (jobId) {
      const job = await Job.findById(jobId);
      if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
      jobDesc = job.description; reqSkills = job.requiredSkills;
    } else if (customJob) {
      jobDesc = customJob.description; reqSkills = customJob.skills || [];
    } else return res.status(400).json({ success: false, message: 'Job info required' });

    const system = `You are a professional career advisor and technical recruiter. Analyze skill gaps accurately. Respond ONLY with valid JSON.`;
    const msg = `
Candidate: ${user.name}
Skills: ${user.skills.join(', ')}
Experience: ${JSON.stringify(user.experience)}
Projects: ${JSON.stringify(user.projects)}

Job Description: ${jobDesc}
Required Skills: ${reqSkills.join(', ')}

Return JSON:
{
  "matchPercentage": <0-100>,
  "matchedSkills": [],
  "missingSkills": [],
  "partialSkills": [],
  "strengths": [],
  "weaknesses": [],
  "learningRoadmap": [{ "skill": "", "priority": "high|medium|low", "estimatedWeeks": 0, "resources": [], "reason": "" }],
  "overallAssessment": "",
  "interviewReadiness": <0-100>
}`;

    const result = parseJSON(await callClaude(system, msg, 2000));
    await User.findByIdAndUpdate(req.user.id, { $inc: { points: 15 } });
    res.json({ success: true, analysis: result });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/ai/mock-interview
const mockInterview = async (req, res) => {
  try {
    const { jobRole, techStack, answers, phase } = req.body;

    if (phase === 'generate') {
      const system = `You are an expert technical interviewer. Respond ONLY with valid JSON.`;
      const msg = `Generate 5 interview questions for a ${jobRole} role (tech: ${techStack?.join(', ') || 'general'}).
Return JSON: { "questions": [{ "id": 1, "question": "", "type": "technical|behavioral|situational", "difficulty": "easy|medium|hard", "hint": "", "timeLimit": 120 }], "tips": [] }`;
      return res.json({ success: true, ...parseJSON(await callClaude(system, msg, 1500)) });
    }

    if (phase === 'evaluate') {
      const system = `You are an expert interviewer evaluating answers constructively. Respond ONLY with valid JSON.`;
      const msg = `Evaluate these ${jobRole} interview answers:
${answers.map((a, i) => `Q${i+1}: ${a.question}\nAnswer: ${a.answer}`).join('\n\n')}

Return JSON: {
  "overallScore": <0-100>,
  "feedback": [{ "questionIndex": 0, "score": 0, "grammar": 0, "technicalAccuracy": 0, "confidence": 0, "positives": [], "improvements": [], "modelAnswer": "" }],
  "interviewSummary": "",
  "hireRecommendation": "strong_yes|yes|maybe|no",
  "topStrengths": [],
  "areasToImprove": []
}`;
      const evaluation = parseJSON(await callClaude(system, msg, 2000));
      const pts = Math.floor(evaluation.overallScore / 10) * 5;
      await User.findByIdAndUpdate(req.user.id, { $inc: { points: pts } });
      return res.json({ success: true, evaluation, pointsEarned: pts });
    }

    res.status(400).json({ success: false, message: 'Invalid phase' });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/ai/resume-improve
const improveResume = async (req, res) => {
  try {
    const { resumeText, targetRole } = req.body;
    const user = await User.findById(req.user.id);
    const system = `You are a professional resume writer and ATS expert. Respond ONLY with valid JSON.`;
    const msg = `Analyze and improve resume for ${targetRole || 'Software Developer'} role:
Skills: ${user.skills.join(', ')}
Experience: ${JSON.stringify(user.experience)}
Projects: ${JSON.stringify(user.projects)}
Resume Text: ${resumeText || 'Not provided'}

Return JSON: {
  "atsScore": <0-100>,
  "improvementSuggestions": [{ "section": "", "issue": "", "fix": "", "priority": "high|medium|low" }],
  "missingKeywords": [],
  "suggestedSummary": "",
  "skillsToAdd": [],
  "formattingTips": [],
  "improvedBulletPoints": [{ "original": "", "improved": "" }],
  "overallFeedback": ""
}`;
    res.json({ success: true, improvements: parseJSON(await callClaude(system, msg, 2000)) });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/ai/career-path
const predictCareerPath = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const system = `You are a career counselor with deep tech industry knowledge. Respond ONLY with valid JSON.`;
    const msg = `Predict career paths for:
Skills: ${user.skills.join(', ')}
Experience entries: ${user.experience.length}
Desired Role: ${user.desiredRole || 'Not specified'}
Education: ${JSON.stringify(user.education)}
Projects tech: ${user.projects.map(p => p.techStack?.join(', ')).join(' | ')}

Return JSON: {
  "currentLevel": "junior|mid|senior|lead",
  "careerPaths": [{
    "path": "", "description": "", "fitScore": 0, "reason": "",
    "timeline": [{ "role": "", "timeframe": "", "salaryRange": { "min": 0, "max": 0, "currency": "INR" }, "requiredSkills": [], "milestones": [] }],
    "skillsToLearn": [], "topCompanies": []
  }],
  "salaryPrediction": { "current": 0, "in1Year": 0, "in3Years": 0, "in5Years": 0, "currency": "INR" },
  "marketDemand": "high|medium|low",
  "futureProofRating": <0-100>,
  "recommendedCertifications": []
}`;
    res.json({ success: true, prediction: parseJSON(await callClaude(system, msg, 2500)) });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/ai/chat
const chatAssistant = async (req, res) => {
  try {
    const { message, history } = req.body;
    const user = await User.findById(req.user.id);

    const system = `You are SkillBot, an AI career assistant for SkillMatch job portal. 
Help with career advice, job search, skill development, interview prep, and salary negotiation.
Be friendly, encouraging, and data-driven. Keep responses concise (2-4 paragraphs).
User: ${user.name} | Skills: ${user.skills.join(', ')} | Role: ${user.role}`;

    const messages = [];
    if (history?.length) history.slice(-8).forEach(h => messages.push({ role: h.role, content: h.content }));
    messages.push({ role: 'user', content: message });

    const apiRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: 'claude-opus-4-5', max_tokens: 800, system, messages })
    });
    const data = await apiRes.json();
    res.json({ success: true, reply: data.content[0].text });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// GET /api/ai/job-matches
const getJobMatches = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user.skills?.length) return res.json({ success: true, matches: [], message: 'Add skills to get matches' });

    const jobs = await Job.find({ isActive: true }).limit(30);
    const userSkills = user.skills.map(s => s.toLowerCase());

    const matches = jobs.map(job => {
      const reqSkills = job.requiredSkills.map(s => s.toLowerCase());
      const matched = reqSkills.filter(s => userSkills.some(us => us.includes(s) || s.includes(us)));
      const score = reqSkills.length > 0 ? Math.round((matched.length / reqSkills.length) * 100) : 50;
      return {
        job: { _id: job._id, title: job.title, company: job.company, location: job.location, workType: job.workType, jobType: job.jobType, salaryMin: job.salaryMin, salaryMax: job.salaryMax, requiredSkills: job.requiredSkills, isFreelance: job.isFreelance, createdAt: job.createdAt },
        matchScore: score, matchedSkills: matched, missingSkills: reqSkills.filter(s => !userSkills.some(us => us.includes(s) || s.includes(us)))
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    res.json({ success: true, matches });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// POST /api/ai/generate-portfolio
const generatePortfolio = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const system = `You are a creative web developer. Generate a stunning portfolio HTML. Respond ONLY with valid JSON.`;
    const msg = `Create a modern dark-themed portfolio HTML page for:
Name: ${user.name} | Bio: ${user.bio || 'Passionate developer'} | Skills: ${user.skills.join(', ')}
Experience: ${JSON.stringify(user.experience)} | Projects: ${JSON.stringify(user.projects)}
GitHub: ${user.githubUrl || '#'} | LinkedIn: ${user.linkedinUrl || '#'}

Return JSON: { "html": "<complete self-contained HTML with inline CSS/JS, dark modern theme>", "suggestions": [] }`;
    res.json({ success: true, portfolio: parseJSON(await callClaude(system, msg, 4000)) });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

module.exports = { analyzeSkillGap, mockInterview, improveResume, predictCareerPath, chatAssistant, getJobMatches, generatePortfolio };
