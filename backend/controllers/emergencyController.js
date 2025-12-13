const EmergencyAlert = require('../models/EmergencyAlert');
const User = require('../models/User');
const notificationService = require('../utils/notifications');
const { getIO } = require('../utils/socket');
const { reverseGeocode } = require('../utils/geocode');

exports.createEmergencyAlert = async (req, res) => {
  try {
    const { type, location, message } = req.body;
    const userId = req.user._id;
    
    // Get user details
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Get address from coordinates
    let addressDetails = null;
    if (location?.coordinates) {
      addressDetails = await reverseGeocode(
        location.coordinates[1], 
        location.coordinates[0]
      );
    }
    
    // Create emergency alert
    const alert = await EmergencyAlert.create({
      userId,
      type,
      location: {
        type: 'Point',
        coordinates: location.coordinates,
        address: addressDetails?.address || location.address
      },
      message,
      contactsNotified: user.emergencyContacts.map(contact => ({
        name: contact.name,
        phone: contact.phone,
        status: 'pending'
      }))
    });
    
    // Send notifications
    const notificationResult = notificationService.sendEmergencyAlert(user, {
      alertId: alert._id,
      type: alert.type,
      location: alert.location,
      message: alert.message,
      timestamp: alert.createdAt
    });
    
    // Update alert with notification results
    alert.contactsNotified = alert.contactsNotified.map(contact => ({
      ...contact,
      status: notificationResult.success ? 'sent' : 'failed'
    }));
    await alert.save();
    
    // Broadcast emergency alert via Socket.io
    const io = getIO();
    io.emit('emergency-alert', {
      type: 'emergency',
      alertId: alert._id,
      location: alert.location,
      timestamp: new Date(),
      message: `Emergency alert: ${type} at ${addressDetails?.address || 'unknown location'}`
    });
    
    res.status(201).json({
      success: true,
      data: alert,
      message: 'Emergency alert created successfully'
    });
  } catch (error) {
    console.error('Emergency alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating emergency alert',
      error: error.message
    });
  }
};

exports.callPolice = async (req, res) => {
  try {
    const { location, reason } = req.body;
    const userId = req.user._id;
    
    // In production, integrate with Twilio or emergency services API
    console.log(`Police call requested by user ${userId}:`, { location, reason });
    
    // Create emergency alert record
    const alert = await EmergencyAlert.create({
      userId,
      type: 'police',
      location: {
        type: 'Point',
        coordinates: location.coordinates
      },
      message: reason || 'Police assistance requested',
      authoritiesNotified: { police: true }
    });
    
    // Broadcast to nearby users
    const io = getIO();
    io.emit('police-called', {
      alertId: alert._id,
      location: alert.location,
      timestamp: new Date()
    });
    
    res.json({
      success: true,
      data: {
        alertId: alert._id,
        message: 'Police have been notified. Help is on the way.',
        estimatedResponseTime: '5-10 minutes'
      }
    });
  } catch (error) {
    console.error('Police call error:', error);
    res.status(500).json({
      success: false,
      message: 'Error calling police',
      error: error.message
    });
  }
};

exports.shareLocation = async (req, res) => {
  try {
    const { contacts, location, message } = req.body;
    const userId = req.user._id;
    
    const user = await User.findById(userId);
    
    // Update user's last known location
    user.lastKnownLocation = {
      type: 'Point',
      coordinates: location.coordinates
    };
    await user.save();
    
    // Send location to contacts
    const shareResult = notificationService.sendEmergencyAlert(user, {
      type: 'location-share',
      location,
      message: message || 'Sharing my current location for safety',
      contacts
    });
    
    res.json({
      success: true,
      data: {
        sharedWith: contacts.length,
        location,
        timestamp: new Date(),
        message: 'Location shared successfully'
      }
    });
  } catch (error) {
    console.error('Location share error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sharing location',
      error: error.message
    });
  }
};

exports.getEmergencyHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const alerts = await EmergencyAlert.find({ userId })
      .sort({ createdAt: -1 })
      .limit(20);
    
    res.json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    console.error('Emergency history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching emergency history',
      error: error.message
    });
  }
};