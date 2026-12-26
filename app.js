const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Submissions are saved in one file inside the data directory
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'submissions.json');
fs.mkdirSync(DATA_DIR, { recursive: true });

function readSubmissions() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeSubmissions(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

// Helper function to validate URLs using standard URL constructor
function isValidUrl(string) {
  try {
    const parsed = new URL(string);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

// Route to serve frontend explicitly on GET /
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// GET Route: Fetch all saved submissions
app.get('/api/submissions', (req, res) => {
  return res.status(200).json({ success: true, data: readSubmissions() });
});

// POST Route: Submit assignment with validations
app.post('/api/submissions', (req, res) => {
  const { name, regNo, title, submissionUrl } = req.body;

  // Validation 1: Required fields check
  if (!name || !regNo || !title || !submissionUrl) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error: All fields (name, regNo, title, submissionUrl) are required.'
    });
  }

  // Validation 2: URL format check
  if (!isValidUrl(submissionUrl)) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error: Invalid submission URL provided.'
    });
  }

  // Save valid submission
  const submissions = readSubmissions();
  const newSubmission = {
    id: submissions.length + 1,
    name,
    regNo,
    title,
    submissionUrl,
    submittedAt: new Date().toISOString()
  };

  submissions.push(newSubmission);
  writeSubmissions(submissions);

  return res.status(200).json({
    success: true,
    message: 'Submission saved successfully!',
    data: newSubmission
  });
});

module.exports = app;
