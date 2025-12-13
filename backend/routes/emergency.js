const express = require('express');
const router = express.Router();

// Emergency alert
router.post('/alert', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Emergency alert sent' 
  });
});

module.exports = router;