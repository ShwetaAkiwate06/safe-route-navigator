// routes/sosRoutes.js
const express = require('express');
const router = express.Router();
const sosController = require('../controllers/sosController');

// Import auth middleware (optional for testing)
let auth;
try {
  auth = require('../middleware/auth');
} catch (error) {
  console.log('⚠️ Auth middleware not found, using test mode');
  // Create a mock auth middleware for testing
  auth = (req, res, next) => {
    req.user = { _id: 'test_user_id', name: 'Test User' };
    next();
  };
}

// Public routes (no auth required)
router.get('/test-setup', auth, sosController.testSetup);
const requireSOSReady = require('../middleware/requireSOSReady');

// router.get('/health', sosController.healthCheck);

// Twilio webhooks (public)
router.post('/call-response', sosController.handleCallResponse);
router.post('/call-status', sosController.handleStatusCallback);

// Protected routes (with auth)
router.post('/trigger', auth, requireSOSReady, sosController.triggerSOS);

router.post('/test', auth, requireSOSReady, sosController.testSOS);
router.get('/history', auth, requireSOSReady, sosController.getSOSHistory);

router.put('/settings', auth, sosController.updateSOSSettings);
router.post('/cancel/:alertId', auth, sosController.cancelSOS);
router.post('/confirm/:alertId', auth, sosController.confirmSOS);
router.get('/status/:alertId', auth, sosController.getSOSStatus);

// Debug route to show all registered routes
router.get('/debug-routes', (req, res) => {
  const routes = [];
  router.stack.forEach((layer) => {
    if (layer.route) {
      const methods = Object.keys(layer.route.methods).join(', ').toUpperCase();
      routes.push({
        method: methods,
        path: layer.route.path
      });
    }
  });
  
  res.json({
    success: true,
    message: 'SOS Routes Debug',
    routes: routes,
    mountPath: '/api/sos',
    fullPaths: routes.map(r => `${r.method} /api/sos${r.path}`)
  });
});



module.exports = router;