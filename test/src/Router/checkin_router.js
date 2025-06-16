import express from 'express';
const router = express.Router();

// Route to serve the Checkin.html page
router.get('/checkin', (req, res) => {
  res.sendFile('Checkin.html', { root: 'public' });
});

export default router;
