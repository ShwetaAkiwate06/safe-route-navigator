const express = require('express');
const router = express.Router();

// Safety score
router.get('/score', (req, res) => {
  res.json({ 
    success: true, 
    safetyScore: 85, 
    riskLevel: 'low' 
  });
});

module.exports = router;