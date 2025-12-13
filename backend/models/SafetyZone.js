const mongoose = require('mongoose');

const safetyZoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Polygon'],
      default: 'Polygon'
    },
    coordinates: {
      type: [[[Number]]], // Array of arrays of [lng, lat] pairs
      required: true
    }
  },
  safetyScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  riskLevel: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  factors: {
    crimeRate: Number,
    lightingScore: Number,
    policePresence: Number,
    cctvCoverage: Number,
    publicTransport: Number,
    populationDensity: Number
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  source: {
    type: String,
    enum: ['ml', 'manual', 'community'],
    default: 'ml'
  }
});

// Create geospatial index
safetyZoneSchema.index({ location: '2dsphere' });
safetyZoneSchema.index({ safetyScore: 1 });
safetyZoneSchema.index({ riskLevel: 1 });

module.exports = mongoose.model('SafetyZone', safetyZoneSchema);