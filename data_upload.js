const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./database');

const router = express.Router();

// API endpoint to save health metrics
router.post('/api/save-health-metric', (req, res) => {
  const { userId, metricName, value } = req.body;

  if (!userId || !metricName || !value) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.run(`INSERT INTO health_metrics (user_id, metric_name, value) VALUES (?, ?, ?)`, [userId, metricName, value], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, userId, metricName, value });
  });
});

// API endpoint to save exercise logs
router.post('/api/save-exercise-log', (req, res) => {
  const { userId, activityType, durationMinutes } = req.body;

  if (!userId || !activityType || !durationMinutes) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.run(`INSERT INTO exercise_logs (user_id, activity_type, duration_minutes) VALUES (?, ?, ?)`, [userId, activityType, durationMinutes], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, userId, activityType, durationMinutes });
  });
});

// API endpoint to save diet logs
router.post('/api/save-diet-log', (req, res) => {
  const { userId, foodName, quantity } = req.body;

  if (!userId || !foodName || !quantity) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.run(`INSERT INTO diet_logs (user_id, food_name, quantity) VALUES (?, ?, ?)`, [userId, foodName, quantity], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, userId, foodName, quantity });
  });
});

// API endpoint to save weight logs
router.post('/api/save-weight-log', (req, res) => {
  const { userId, weightKg } = req.body;

  if (!userId || !weightKg) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.run(`INSERT INTO weight_logs (user_id, weight_kg) VALUES (?, ?)`, [userId, weightKg], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, userId, weightKg });
  });
});

module.exports = router;
