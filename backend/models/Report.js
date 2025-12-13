const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, required: true },
  description: String,
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  severity: { type: Number, default: 1, min: 1, max: 10 },
  userId: String,
  userName: String,
  anonymous: { type: Boolean, default: true },
  images: [String],
  status: { type: String, default: 'active', enum: ['active', 'resolved', 'closed'] },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Add index for geospatial queries
reportSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Report', reportSchema);