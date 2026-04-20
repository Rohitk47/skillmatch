import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('skillmatch_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('skillmatch_token');
      localStorage.removeItem('skillmatch_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ──────────────────────────────────────────────
export const authAPI = {
  signup: (data) => API.post('/auth/signup', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

// ─── Users ─────────────────────────────────────────────
export const userAPI = {
  getDashboard: () => API.get('/users/dashboard'),
  getProfile: () => API.get('/users/profile'),
  updateProfile: (data) => API.put('/users/profile', data),
  addExperience: (data) => API.post('/users/experience', data),
  deleteExperience: (id) => API.delete(`/users/experience/${id}`),
  addProject: (data) => API.post('/users/project', data),
  deleteProject: (id) => API.delete(`/users/project/${id}`),
  uploadResume: (formData) => API.post('/users/resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getLeaderboard: () => API.get('/users/leaderboard'),
};

// ─── Jobs ──────────────────────────────────────────────
export const jobAPI = {
  getJobs: (params) => API.get('/jobs', { params }),
  getJob: (id) => API.get(`/jobs/${id}`),
  applyJob: (id, data) => API.post(`/jobs/${id}/apply`, data),
  seedJobs: () => API.post('/jobs/seed'),
};

// ─── AI ────────────────────────────────────────────────
export const aiAPI = {
  analyzeSkillGap: (data) => API.post('/ai/skill-gap', data),
  mockInterview: (data) => API.post('/ai/mock-interview', data),
  improveResume: (data) => API.post('/ai/resume-improve', data),
  predictCareerPath: () => API.post('/ai/career-path', {}),
  chat: (data) => API.post('/ai/chat', data),
  getJobMatches: () => API.get('/ai/job-matches'),
  generatePortfolio: () => API.post('/ai/generate-portfolio', {}),
};

// ─── Recruiter ─────────────────────────────────────────
export const recruiterAPI = {
  getDashboard: () => API.get('/recruiter/dashboard'),
  createJob: (data) => API.post('/recruiter/jobs', data),
  getMyJobs: () => API.get('/recruiter/jobs'),
  updateJob: (id, data) => API.put(`/recruiter/jobs/${id}`, data),
  deleteJob: (id) => API.delete(`/recruiter/jobs/${id}`),
  getApplicants: (jobId) => API.get(`/recruiter/jobs/${jobId}/applicants`),
  updateApplicantStatus: (jobId, userId, status) => API.put(`/recruiter/jobs/${jobId}/applicants/${userId}`, { status }),
};

// ─── Tests ─────────────────────────────────────────────
export const testAPI = {
  getTests: (params) => API.get('/tests', { params }),
  getTest: (id) => API.get(`/tests/${id}`),
  submitTest: (id, data) => API.post(`/tests/${id}/submit`, data),
  createTest: (data) => API.post('/tests', data),
  seedTests: () => API.post('/tests/seed/demo'),
};

// ─── Notifications ─────────────────────────────────────
export const notificationAPI = {
  getAll: () => API.get('/notifications'),
  readAll: () => API.put('/notifications/read-all'),
  delete: (id) => API.delete(`/notifications/${id}`),
};

export default API;
