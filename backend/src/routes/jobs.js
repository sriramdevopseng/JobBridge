const router = require('express').Router();
const Job = require('../models/Job');
const Application = require('../models/Application');
const { auth, allow } = require('../middleware/auth');
router.get('/', async (req, res) => {
  const q = String(req.query.q || '').trim();
  const role = String(req.query.role || '').trim();
  const industry = String(req.query.industry || '').trim();
  const filter = { status: 'published' };
  if (industry) filter.industry = industry;
  const safeRegex = value => value.replace(/[.*+?^$\{\}()|[\]\\]/g, '\\const q = String(req.query.q || '').trim();
  const filter = { status: 'published' };
  if (q) filter.$or = ['title','company','location','description','skills'].map(k => ({ [k]: { $regex: q.replace(/[.*+?^\$\{\}()|[\]\\]/g, '\\$&'), $options: 'i' } }));');
  if (q) filter.$or = ['title','company','location','description','skills'].map(k => ({ [k]: { $regex: safeRegex(q), $options: 'i' } }));
  if (role) filter.title = { $regex: safeRegex(role), $options: 'i' };
  res.json({ jobs: await Job.find(filter).populate('recruiter','name').sort({ createdAt: -1 }).limit(100) });
});
router.get('/mine', auth, allow('recruiter'), async (req, res) => {
  res.json({ jobs: await Job.find({ recruiter: req.user.id }).sort({ createdAt: -1 }) });
});
router.get('/:id', async (req, res) => {
  const job = await Job.findById(req.params.id).populate('recruiter','name');
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ job });
});
router.post('/', auth, allow('recruiter'), async (req, res) => {
  const { title, company, location, industry, type, salary, description, skills } = req.body;
  if (!title || !company || !location || !description) return res.status(400).json({ message: 'Title, company, location and description are required' });
  const job = await Job.create({ title, company, location, industry, type, salary, description, skills: Array.isArray(skills) ? skills : [], recruiter: req.user.id });
  res.status(201).json({ job });
});
router.put('/:id', auth, allow('recruiter'), async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, recruiter: req.user.id });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  ['title','company','location','industry','type','salary','description','skills','status'].forEach(k => { if (req.body[k] !== undefined) job[k] = req.body[k]; });
  await job.save(); res.json({ job });
});
router.delete('/:id', auth, allow('recruiter'), async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, recruiter: req.user.id });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  await Application.deleteMany({ job: job.id }); res.json({ message: 'Job and its applications deleted' });
});
router.post('/:id/apply', auth, allow('candidate'), async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, status: 'published' });
  if (!job) return res.status(404).json({ message: 'Published job not found' });
  try {
    const application = await Application.create({ job: job.id, candidate: req.user.id, coverLetter: req.body.coverLetter || '' });
    res.status(201).json({ application });
  } catch (e) { if (e.code === 11000) return res.status(409).json({ message: 'You already applied to this job' }); throw e; }
});
module.exports = router;