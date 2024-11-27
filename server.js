const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./database');
const dataUploadRouter = require('./data_upload');

const app = express();
const port = 3000;

app.use(cors({
  origin: 'http://localhost:8080',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));
app.use(bodyParser.json());

// API endpoint to register a new user
app.post('/api/register', (req, res) => {
  const { username, password, name, gender, birthdate, contact } = req.body;

  if (!username || !password || !name || !gender || !birthdate || !contact) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.run(`INSERT INTO users (name, gender, birthdate, contact) VALUES (?, ?, ?, ?)`, [name, gender, birthdate, contact], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    const userId = this.lastID;

    db.run(`INSERT INTO user_credentials (username, password, user_id) VALUES (?, ?, ?)`, [username, password, userId], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, username, name, gender, birthdate, contact });
    });
  });
});

// API endpoint to save user profile
app.post('/api/save-profile', (req, res) => {
  const { userId, name, gender, birthdate, contact } = req.body;

  if (!userId || !name || !gender || !birthdate || !contact) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.run(`UPDATE users SET name = ?, gender = ?, birthdate = ?, contact = ? WHERE id = ?`, [name, gender, birthdate, contact, userId], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, name, gender, birthdate, contact });
  });
});

// API endpoint to login a user
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  db.get(`SELECT * FROM user_credentials WHERE username = ? AND password = ?`, [username, password], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    db.get(`SELECT * FROM users WHERE id = ?`, [row.user_id], (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: row.id, username, name: user.name, gender: user.gender, birthdate: user.birthdate, contact: user.contact });
    });
  });
});

// Use data_upload.js routes
app.use(dataUploadRouter);

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});
