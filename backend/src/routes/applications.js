const router = require('express').Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const { auth, allow } = require('../middleware/auth');
router.get('/applications/mine', auth, allow('candidate'), async (req, res) => {
  res.json({ applications: await Application.find({ candidate: req.user.id }).populate('job').sort({ createdAt: -1 }) });
});
router.get('/recruiter/jobs/:id/applications', auth, allow('recruiter'), async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, recruiter: req.user.id });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ applications: await Application.find({ job: job.id }).populate('candidate','name email headline location skills').sort({ createdAt: -1 }) });
});
router.patch('/applications/:id/status', auth, allow('recruiter'), async (req, res) => {
  const application = await Application.findById(req.params.id).populate('job');
  if (!application || String(application.job.recruiter) !== req.user.id) return res.status(404).json({ message: 'Application not found' });
  const allowed = ['reviewing','shortlisted','rejected','hired'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
  application.status = req.body.status; await application.save(); res.json({ application });
});
module.exports = router;