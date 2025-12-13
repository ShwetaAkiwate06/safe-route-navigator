/**
 * Simplified validation middleware
 * We'll skip express-validator for now to get it working
 */

const validateReport = (req, res, next) => {
  const { type, title, description, location } = req.body;
  const errors = [];

  // Validate type
  const validTypes = ['incident', 'hazard', 'harassment', 'suspicious', 'positive', 'hotel', 'general'];
  if (!type || !validTypes.includes(type)) {
    errors.push({
      field: 'type',
      message: `Type must be one of: ${validTypes.join(', ')}`
    });
  }

  // Validate title
  if (!title || title.length < 5) {
    errors.push({
      field: 'title',
      message: 'Title must be at least 5 characters'
    });
  }

  // Validate description
  if (!description || description.length < 10) {
    errors.push({
      field: 'description',
      message: 'Description must be at least 10 characters'
    });
  }

  // Validate location coordinates
  if (!location || !location.coordinates || !Array.isArray(location.coordinates)) {
    errors.push({
      field: 'location',
      message: 'Valid coordinates [longitude, latitude] are required'
    });
  } else {
    const [lng, lat] = location.coordinates;
    if (typeof lng !== 'number' || typeof lat !== 'number' || 
        lng < -180 || lng > 180 || lat < -90 || lat > 90) {
      errors.push({
        field: 'location.coordinates',
        message: 'Invalid coordinates. Longitude must be between -180 and 180, Latitude between -90 and 90'
      });
    }
  }

  // If there are errors, return them
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      errors
    });
  }

  next();
};

const validateUser = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  // Validate name
  if (!name || name.length < 2) {
    errors.push({
      field: 'name',
      message: 'Name must be at least 2 characters'
    });
  }

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.push({
      field: 'email',
      message: 'Please provide a valid email address'
    });
  }

  // Validate password
  if (!password || password.length < 8) {
    errors.push({
      field: 'password',
      message: 'Password must be at least 8 characters'
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      errors
    });
  }

  next();
};

// Optional: Add validation for emergency alerts
const validateEmergency = (req, res, next) => {
  const { type, location } = req.body;
  const errors = [];

  const validTypes = ['police', 'medical', 'fire', 'sos', 'general'];
  if (!type || !validTypes.includes(type)) {
    errors.push({
      field: 'type',
      message: `Emergency type must be one of: ${validTypes.join(', ')}`
    });
  }

  if (!location || !location.coordinates) {
    errors.push({
      field: 'location',
      message: 'Location coordinates are required for emergency alerts'
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      errors
    });
  }

  next();
};

module.exports = { validateReport, validateUser, validateEmergency };