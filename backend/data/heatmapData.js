const mongoose = require('mongoose');
const Report = require('../models/Report');

/**
 * Generate sample heatmap data for testing
 * This creates realistic safety data for Bengaluru area
 */
const generateHeatmapData = async () => {
  try {
    const bengaluruBounds = {
      minLng: 77.4,
      maxLng: 77.8,
      minLat: 12.8,
      maxLat: 13.2
    };

    const heatmapPoints = [];
    
    // Generate 1000 random points in Bengaluru
    for (let i = 0; i < 1000; i++) {
      const lng = bengaluruBounds.minLng + Math.random() * (bengaluruBounds.maxLng - bengaluruBounds.minLng);
      const lat = bengaluruBounds.minLat + Math.random() * (bengaluruBounds.maxLat - bengaluruBounds.minLat);
      
      // Create different safety zones
      let safetyScore;
      
      // MG Road area - generally safe
      if (lng > 77.59 && lng < 77.61 && lat > 12.97 && lat < 12.99) {
        safetyScore = 85 + Math.random() * 10;
      }
      // Majestic area - moderate safety
      else if (lng > 77.55 && lng < 77.57 && lat > 12.97 && lat < 12.99) {
        safetyScore = 60 + Math.random() * 20;
      }
      // Whitefield - generally safe
      else if (lng > 77.72 && lng < 77.74 && lat > 12.96 && lat < 12.98) {
        safetyScore = 80 + Math.random() * 15;
      }
      // Outer areas - lower safety
      else {
        safetyScore = 40 + Math.random() * 30;
      }
      
      // Add some randomness
      safetyScore += (Math.random() - 0.5) * 20;
      safetyScore = Math.max(10, Math.min(100, safetyScore)); // Clamp between 10-100
      
      // Determine risk level
      let riskLevel;
      if (safetyScore >= 80) riskLevel = 'low';
      else if (safetyScore >= 60) riskLevel = 'medium';
      else if (safetyScore >= 40) riskLevel = 'high';
      else riskLevel = 'critical';
      
      // Generate random report count based on safety score
      const reportCount = Math.floor((100 - safetyScore) / 10) + Math.floor(Math.random() * 3);
      
      heatmapPoints.push({
        coordinates: [lng, lat],
        safetyScore: Math.round(safetyScore),
        riskLevel,
        reportCount,
        factors: {
          streetLights: Math.round(safetyScore / 20 + Math.random() * 3),
          policePresence: Math.round(safetyScore / 25 + Math.random() * 2),
          cctvCoverage: Math.round(safetyScore / 30 + Math.random() * 3),
          populationDensity: Math.round(5000 + Math.random() * 5000)
        }
      });
    }
    
    return heatmapPoints;
  } catch (error) {
    console.error('Error generating heatmap data:', error);
    throw error;
  }
};

/**
 * Convert to GeoJSON format for Mapbox
 */
const generateGeoJSONHeatmap = (heatmapData) => {
  const features = heatmapData.map(point => ({
    type: 'Feature',
    properties: {
      safetyIndex: point.safetyScore,
      riskLevel: point.riskLevel,
      reportCount: point.reportCount,
      factors: point.factors
    },
    geometry: {
      type: 'Point',
      coordinates: point.coordinates
    }
  }));
  
  return {
    type: 'FeatureCollection',
    features
  };
};

/**
 * Generate safety zones (polygons) for areas
 */
const generateSafetyZones = () => {
  return [
    {
      name: 'MG Road Safe Zone',
      location: {
        type: 'Polygon',
        coordinates: [[
          [77.590, 12.970],
          [77.600, 12.970],
          [77.600, 12.980],
          [77.590, 12.980],
          [77.590, 12.970]
        ]]
      },
      safetyScore: 88,
      riskLevel: 'low',
      factors: {
        crimeRate: 1.2,
        lightingScore: 9.2,
        policePresence: 8.5,
        cctvCoverage: 8.8,
        publicTransport: 9.5,
        populationDensity: 9200
      }
    },
    {
      name: 'Indiranagar Residential Zone',
      location: {
        type: 'Polygon',
        coordinates: [[
          [77.630, 12.975],
          [77.640, 12.975],
          [77.640, 12.985],
          [77.630, 12.985],
          [77.630, 12.975]
        ]]
      },
      safetyScore: 82,
      riskLevel: 'low',
      factors: {
        crimeRate: 1.8,
        lightingScore: 8.0,
        policePresence: 7.2,
        cctvCoverage: 7.5,
        publicTransport: 8.2,
        populationDensity: 7800
      }
    },
    {
      name: 'Majestic High Risk Zone',
      location: {
        type: 'Polygon',
        coordinates: [[
          [77.555, 12.975],
          [77.565, 12.975],
          [77.565, 12.985],
          [77.555, 12.985],
          [77.555, 12.975]
        ]]
      },
      safetyScore: 45,
      riskLevel: 'high',
      factors: {
        crimeRate: 4.5,
        lightingScore: 5.2,
        policePresence: 6.0,
        cctvCoverage: 4.8,
        publicTransport: 8.5,
        populationDensity: 12500
      }
    },
    {
      name: 'Koramangala Mixed Zone',
      location: {
        type: 'Polygon',
        coordinates: [[
          [77.620, 12.925],
          [77.630, 12.925],
          [77.630, 12.935],
          [77.620, 12.935],
          [77.620, 12.925]
        ]]
      },
      safetyScore: 68,
      riskLevel: 'medium',
      factors: {
        crimeRate: 2.8,
        lightingScore: 6.8,
        policePresence: 6.5,
        cctvCoverage: 6.2,
        publicTransport: 7.8,
        populationDensity: 9500
      }
    }
  ];
};

/**
 * API endpoint handler for heatmap data
 */
const getHeatmapData = async (req, res) => {
  try {
    const { bounds, days = 30 } = req.query;
    
    // If bounds provided, generate data for that area
    if (bounds) {
      const [swLng, swLat, neLng, neLat] = bounds.split(',').map(parseFloat);
      
      // Generate data for the bounded area
      const heatmapData = await generateHeatmapData();
      
      // Filter by bounds
      const filteredData = heatmapData.filter(point => {
        const [lng, lat] = point.coordinates;
        return lng >= swLng && lng <= neLng && lat >= swLat && lat <= neLat;
      });
      
      const geoJsonData = generateGeoJSONHeatmap(filteredData);
      
      return res.json({
        success: true,
        data: geoJsonData,
        count: filteredData.length,
        bounds: { swLng, swLat, neLng, neLat }
      });
    }
    
    // Get real data from database for last X days
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const reports = await Report.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          'location.coordinates': { $exists: true }
        }
      },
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
            $subtract: [100, { $multiply: ['$avgSeverity', 20] }]
          },
          coordinates: 1
        }
      }
    ]);
    
    // Convert to GeoJSON
    const geoJsonData = {
      type: 'FeatureCollection',
      features: reports.map(item => ({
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
      data: geoJsonData,
      count: reports.length,
      generatedAt: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Heatmap data error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating heatmap data',
      error: error.message
    });
  }
};

/**
 * Get safety zones for an area
 */
const getSafetyZonesData = async (req, res) => {
  try {
    const { bounds } = req.query;
    
    let zones = generateSafetyZones();
    
    // Filter zones by bounds if provided
    if (bounds) {
      const [swLng, swLat, neLng, neLat] = bounds.split(',').map(parseFloat);
      
      zones = zones.filter(zone => {
        // Simple bounding box check (in production, use proper geospatial check)
        const coordinates = zone.location.coordinates[0];
        const zoneLng = coordinates.reduce((sum, coord) => sum + coord[0], 0) / coordinates.length;
        const zoneLat = coordinates.reduce((sum, coord) => sum + coord[1], 0) / coordinates.length;
        
        return zoneLng >= swLng && zoneLng <= neLng && zoneLat >= swLat && zoneLat <= neLat;
      });
    }
    
    // Convert to GeoJSON
    const geoJsonZones = {
      type: 'FeatureCollection',
      features: zones.map(zone => ({
        type: 'Feature',
        properties: {
          name: zone.name,
          safetyScore: zone.safetyScore,
          riskLevel: zone.riskLevel,
          factors: zone.factors
        },
        geometry: zone.location
      }))
    };
    
    res.json({
      success: true,
      data: geoJsonZones,
      count: zones.length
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

module.exports = {
  generateHeatmapData,
  generateGeoJSONHeatmap,
  generateSafetyZones,
  getHeatmapData,
  getSafetyZonesData
};