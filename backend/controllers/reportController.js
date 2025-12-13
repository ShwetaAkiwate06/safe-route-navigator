const Report = require('../models/Report');
const { getIO } = require('../utils/socket');
const { reverseGeocode } = require('../utils/geocode');

exports.createReport = async (req, res) => {
  try {
    const { type, severity, title, description, location, anonymous, images } = req.body;
    
    // Get address from coordinates
    let addressDetails = null;
    if (location?.coordinates) {
      addressDetails = await reverseGeocode(
        location.coordinates[1], 
        location.coordinates[0]
      );
    }
    
    const reportData = {
      type,
      severity,
      title,
      description,
      location: {
        type: 'Point',
        coordinates: location.coordinates,
        address: addressDetails?.address || location.address,
        city: addressDetails?.city,
        country: addressDetails?.country
      },
      anonymous,
      images,
      category: this._determineCategory(type)
    };
    
    // Add user ID if not anonymous
    if (!anonymous && req.user) {
      reportData.userId = req.user._id;
    }
    
    const report = await Report.create(reportData);
    
    // Emit real-time update via Socket.io
    const io = getIO();
    io.emit('new-report', {
      type: 'report-added',
      data: report,
      timestamp: new Date()
    });
    
    res.status(201).json({
      success: true,
      data: report,
      message: 'Report submitted successfully'
    });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating report',
      error: error.message
    });
  }
};

exports.getReportsInArea = async (req, res) => {
  try {
    const { lng, lat, radius = 5000, types, limit = 50 } = req.query;
    
    if (!lng || !lat) {
      return res.status(400).json({
        success: false,
        message: 'Please provide longitude and latitude'
      });
    }
    
    const query = {
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      },
      status: { $in: ['pending', 'verified'] }
    };
    
    // Filter by types if provided
    if (types) {
      const typeArray = types.split(',');
      query.type = { $in: typeArray };
    }
    
    const reports = await Report.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching reports',
      error: error.message
    });
  }
};

exports.getHeatmapData = async (req, res) => {
  try {
    const { bounds, days = 30 } = req.query;
    
    let query = {
      createdAt: { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) }
    };
    
    if (bounds) {
      const [swLng, swLat, neLng, neLat] = bounds.split(',').map(parseFloat);
      
      query['location.coordinates'] = {
        $geoWithin: {
          $geometry: {
            type: 'Polygon',
            coordinates: [[
              [swLng, swLat],
              [neLng, swLat],
              [neLng, neLat],
              [swLng, neLat],
              [swLng, swLat]
            ]]
          }
        }
      };
    }
    
    // Aggregate reports for heatmap
    const heatmapData = await Report.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            $floor: {
              $divide: [
                { $arrayElemAt: ['$location.coordinates', 0] },
                0.005 // Grid size ~500m
              ]
            }
          },
          count: { $sum: 1 },
          avgSeverity: {
            $avg: {
              $switch: {
                branches: [
                  { case: { $eq: ['$severity', 'low'] }, then: 1 },
                  { case: { $eq: ['$severity', 'medium'] }, then: 2 },
                  { case: { $eq: ['$severity', 'high'] }, then: 3 },
                  { case: { $eq: ['$severity', 'critical'] }, then: 4 }
                ],
                default: 2
              }
            }
          },
          coordinates: {
            $first: '$location.coordinates'
          }
        }
      },
      {
        $project: {
          _id: 0,
          gridId: '$_id',
          count: 1,
          safetyIndex: {
            $subtract: [100, { $multiply: ['$avgSeverity', 25] }]
          },
          coordinates: 1
        }
      },
      { $sort: { safetyIndex: 1 } }
    ]);
    
    // Convert to GeoJSON format for Mapbox
    const geoJsonData = {
      type: 'FeatureCollection',
      features: heatmapData.map(item => ({
        type: 'Feature',
        properties: {
          safetyIndex: item.safetyIndex,
          count: item.count,
          gridId: item.gridId
        },
        geometry: {
          type: 'Point',
          coordinates: item.coordinates
        }
      }))
    };
    
    res.json({
      success: true,
      data: geoJsonData
    });
  } catch (error) {
    console.error('Heatmap error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating heatmap',
      error: error.message
    });
  }
};

exports.voteReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { vote } = req.body; // 'up' or 'down'
    const userId = req.user._id;
    
    const report = await Report.findById(id);
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    
    if (vote === 'up') {
      report.upvotes += 1;
    } else if (vote === 'down') {
      report.downvotes += 1;
    }
    
    await report.save();
    
    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({
      success: false,
      message: 'Error voting on report',
      error: error.message
    });
  }
};

exports.getReportStats = async (req, res) => {
  try {
    const { days = 7 } = req.query;
    
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const stats = await Report.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          avgSeverity: {
            $avg: {
              $switch: {
                branches: [
                  { case: { $eq: ['$severity', 'low'] }, then: 1 },
                  { case: { $eq: ['$severity', 'medium'] }, then: 2 },
                  { case: { $eq: ['$severity', 'high'] }, then: 3 },
                  { case: { $eq: ['$severity', 'critical'] }, then: 4 }
                ],
                default: 2
              }
            }
          }
        }
      },
      {
        $project: {
          type: '$_id',
          count: 1,
          avgSeverity: 1,
          _id: 0
        }
      }
    ]);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

// Helper method
exports._determineCategory = (type) => {
  const categoryMap = {
    incident: 'safety',
    harassment: 'safety',
    suspicious: 'safety',
    hazard: 'infrastructure',
    hotel: 'community',
    positive: 'community',
    general: 'other'
  };
  
  return categoryMap[type] || 'other';
};