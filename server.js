require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'replace-this-with-a-long-random-string') {
  console.warn('\n⚠️  JWT_SECRET is not set (or still the placeholder) in your .env file.');
  console.warn('   Generate one with: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"\n');
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '8mb' })); // company logos arrive as base64 in JSON bodies

app.use('/api/auth', require('./routes/auth'));
app.use('/api/kv', require('./routes/kv'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/resumes', require('./routes/resumes'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/courses', require('./routes/courses'));

app.get('/api/health', (req, res) => res.json({ ok: true, time: Date.now() }));

// Serve the frontend (public/index.html + backend-adapter.js) as static files.
app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found.' });
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Job Search backend running at http://localhost:${PORT}`);
});
