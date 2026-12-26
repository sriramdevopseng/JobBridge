require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const client = require('prom-client');
const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs');
const applicationRoutes = require('./routes/applications');
const userRoutes = require('./routes/users');
const app = express();
// Render runs behind a reverse proxy; trust its forwarded client IP header.
app.set('trust proxy', 1);
const register = new client.Registry();
client.collectDefaultMetrics({ register });
const requests = new client.Counter({ name: 'http_requests_total', help: 'Total HTTP requests', labelNames: ['method','route','status'], registers: [register] });
const duration = new client.Histogram({ name: 'http_request_duration_seconds', help: 'Total HTTP request duration in seconds', labelNames: ['method','route'], buckets: [0.05,0.1,0.25,0.5,1,2,5], registers: [register] });
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:8080').split(',').map(value => value.trim()).filter(Boolean);
app.use(cors({ origin: (origin, callback) => {
  if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return callback(null, true);
  const isJobBridgePreview = /^https:\/\/job-bridge-[a-z0-9-]+-spark-573d\\.vercel\\.app$/i.test(origin);
  if (isJobBridgePreview) return callback(null, true);
  return callback(new Error('Origin not allowed by CORS'));
} }));
app.use(express.json({ limit: '1mb' }));
app.use((req,res,next) => {
  const end = duration.startTimer({ method: req.method, route: req.path });
  res.on('finish', () => { requests.inc({ method: req.method, route: req.route?.path || req.path, status: String(res.statusCode) }); end(); });
  next();
});
app.use('/api/auth', rateLimit({ windowMs: 15*60*1000, limit: 100 }), authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api', applicationRoutes);
app.use('/api/users', userRoutes);
app.get('/api/health', (req,res) => res.json({ status: 'ok', service: 'jobbridge-api' }));
app.get('/api/ready', (req,res) => res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({ database: mongoose.connection.readyState === 1 ? 'connected' : 'not-ready' }));
app.get('/api/metrics', async (req,res) => { res.set('Content-Type', register.contentType); res.end(await register.metrics()); });
app.use((err,req,res,next) => { console.error(err); res.status(500).json({ message: 'Internal server error' }); });
const port = process.env.PORT || 4000;
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/jobbridge')
  .then(() => app.listen(port, '0.0.0.0', () => console.log(`JobBridge API listening on ${port}`)))
  .catch(err => { console.error('MongoDB connection failed', err); process.exit(1); });