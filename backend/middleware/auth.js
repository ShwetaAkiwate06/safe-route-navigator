const express = require('express');
const router = express.Router();

// Test route
router.get("/test", (req, res) => {
    res.json({ message: 'Auth route working' });
});

// Register route
router.post("/register", (req, res) => {
    // Registration logic here
    res.json({ message: 'Register route' });
});

// Login route
router.post("/login", (req, res) => {
    // Login logic here
    res.json({ message: 'Login route' });
});

module.exports = router;