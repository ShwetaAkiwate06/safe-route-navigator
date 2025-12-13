const SafetyZone = require('../models/SafetyZone');
const Report = require('../models/Report');

exports.getSafetyScore = async (req, res) => {
  try {
    const { lng, lat, radius = 1000 } = req.query;
    
    if (!lng || !lat) {
      return res.status(400).json({
        success: false,
        message: 'Please provide longitude and latitude'
      });
    }
    
    // Get recent reports in area
    const reports = await Report.find({
      'location.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      },
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
    });
    
    // Calculate safety score
    let baseScore = 70; // Default score
    
    // Adjust based on reports
    if (reports.length > 0) {
      const severitySum = reports.reduce((sum, report) => {
        const severityValue = {
          'low': 1,
          'medium': 2,
          'high': 3,
          'critical': 4
        }[report.severity] || 2;
        return sum + severityValue;
      }, 0);
      
      const avgSeverity = severitySum / reports.length;
      baseScore -= (avgSeverity - 2) * 15; // Adjust score based on severity
    }
    
    // Check if in safety zone
    const safetyZone = await SafetyZone.findOne({
      location: {
        $geoIntersects: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          }
        }
      }
    });
    
    if (safetyZone) {
      baseScore = safetyZone.safetyScore;
    }
    
    // Ensure score is between 0-100
    const finalScore = Math.max(0, Math.min(100, baseScore));
    
    // Determine risk level
    let riskLevel = 'medium';
    if (finalScore >= 80) riskLevel = 'low';
    else if (finalScore >= 60) riskLevel = 'medium';
    else if (finalScore >= 40) riskLevel = 'high';
    else riskLevel = 'critical';
    
    res.json({
      success: true,
      data: {
        safetyScore: finalScore,
        riskLevel,
        reportCount: reports.length,
        lastUpdated: new Date(),
        factors: {
          recentReports: reports.length,
          averageSeverity: reports.length > 0 ? 
            reports.reduce((sum, r) => sum + (['low', 'medium', 'high', 'critical'].indexOf(r.severity) + 1), 0) / reports.length : 0,
          inSafetyZone: !!safetyZone
        }
      }
    });
  } catch (error) {
    console.error('Safety score error:', error);
    res.status(500).json({
      success: false,
      message: 'Error calculating safety score',
      error: error.message
    });
  }
};

exports.getSafetyZones = async (req, res) => {
  try {
    const { bounds } = req.query;
    
    let query = {};
    
    if (bounds) {
      const [swLng, swLat, neLng, neLat] = bounds.split(',').map(parseFloat);
      
      query = {
        location: {
          $geoIntersects: {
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
        }
      };
    }
    
    const zones = await SafetyZone.find(query);
    
    res.json({
      success: true,
      count: zones.length,
      data: zones
    });
  } catch (error) {
    console.error('Safety zones error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching safety zones',
      error: error.message
    });
  }
};

exports.getRouteSafety = async (req, res) => {
  try {
    const { waypoints } = req.body; // Array of [lng, lat] coordinates
    
    if (!waypoints || waypoints.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least 2 waypoints'
      });
    }
    
    const safetyAnalysis = [];
    let totalScore = 0;
    
    // Analyze each waypoint
    for (const [lng, lat] of waypoints) {
      // Simplified: Get safety score for each point
      const score = await this._calculatePointSafety(lng, lat);
      safetyAnalysis.push({
        coordinates: [lng, lat],
        safetyScore: score,
        riskLevel: this._getRiskLevel(score)
      });
      totalScore += score;
    }
    
    const averageScore = totalScore / waypoints.length;
    
    res.json({
      success: true,
      data: {
        waypoints: safetyAnalysis,
        overallSafety: averageScore,
        overallRisk: this._getRiskLevel(averageScore),
        safestSegment: safetyAnalysis.reduce((max, segment) => 
          segment.safetyScore > max.safetyScore ? segment : max
        ),
        riskiestSegment: safetyAnalysis.reduce((min, segment) => 
          segment.safetyScore < min.safetyScore ? segment : min
        )
      }
    });
  } catch (error) {
    console.error('Route safety error:', error);
    res.status(500).json({
      success: false,
      message: 'Error analyzing route safety',
      error: error.message
    });
  }
};

// Helper methods
exports._calculatePointSafety = async (lng, lat) => {
  // Simplified calculation - in production, use ML model
  const reports = await Report.countDocuments({
    'location.coordinates': {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: 500
      }
    },
    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
  });
  
  let score = 80 - (reports * 10);
  return Math.max(20, Math.min(100, score));
};

exports._getRiskLevel = (score) => {
  if (score >= 80) return 'low';
  if (score >= 60) return 'medium';
  if (score >= 40) return 'high';
  return 'critical';
};