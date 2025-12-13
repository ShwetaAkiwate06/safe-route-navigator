require('dotenv').config();
const mongoose = require('mongoose');
const Report = require('../models/Report');
const SafetyZone = require('../models/SafetyZone');
const User = require('../models/User');

const sampleReports = [
  {
    type: 'incident',
    severity: 'medium',
    title: 'Street Harassment Report',
    description: 'Verbal harassment reported by multiple users in this area after dark',
    location: {
      type: 'Point',
      coordinates: [77.5946, 12.9716],
      address: 'MG Road, Bengaluru',
      city: 'Bengaluru',
      country: 'India'
    },
    anonymous: true,
    status: 'verified',
    category: 'safety'
  },
  {
    type: 'hotel',
    severity: 'low',
    title: 'Women-Friendly Hotel',
    description: '24/7 security, well-lit parking, panic buttons in rooms',
    location: {
      type: 'Point',
      coordinates: [77.624, 12.962],
      address: 'Koramangala, Bengaluru',
      city: 'Bengaluru',
      country: 'India'
    },
    anonymous: false,
    status: 'verified',
    category: 'community'
  },
  {
    type: 'hazard',
    severity: 'high',
    title: 'Broken Street Light',
    description: 'Street light not working for 3 days, dark patch on sidewalk',
    location: {
      type: 'Point',
      coordinates: [77.558, 12.978],
      address: 'Majestic Area, Bengaluru',
      city: 'Bengaluru',
      country: 'India'
    },
    anonymous: true,
    status: 'pending',
    category: 'infrastructure'
  },
  {
    type: 'positive',
    severity: 'low',
    title: 'Safe Walking Group',
    description: 'Organized walking groups for evening commute in this neighborhood',
    location: {
      type: 'Point',
      coordinates: [77.618, 12.928],
      address: 'Indiranagar, Bengaluru',
      city: 'Bengaluru',
      country: 'India'
    },
    anonymous: false,
    status: 'verified',
    category: 'community'
  },
  {
    type: 'suspicious',
    severity: 'medium',
    title: 'Unattended Vehicle',
    description: 'Vehicle parked for 48+ hours, reported to police',
    location: {
      type: 'Point',
      coordinates: [77.602, 12.982],
      address: 'Brigade Road, Bengaluru',
      city: 'Bengaluru',
      country: 'India'
    },
    anonymous: true,
    status: 'resolved',
    category: 'safety'
  }
];

const sampleSafetyZones = [
  {
    name: 'Indiranagar Safe Zone',
    location: {
      type: 'Polygon',
      coordinates: [[
        [77.634, 12.978],
        [77.638, 12.978],
        [77.638, 12.982],
        [77.634, 12.982],
        [77.634, 12.978]
      ]]
    },
    safetyScore: 85,
    riskLevel: 'low',
    factors: {
      crimeRate: 1.2,
      lightingScore: 8.5,
      policePresence: 7.8,
      cctvCoverage: 8.0,
      publicTransport: 9.2,
      populationDensity: 8500
    },
    source: 'ml'
  },
  {
    name: 'Whitefield Industrial Zone',
    location: {
      type: 'Polygon',
      coordinates: [[
        [77.728, 12.968],
        [77.732, 12.968],
        [77.732, 12.972],
        [77.728, 12.972],
        [77.728, 12.968]
      ]]
    },
    safetyScore: 75,
    riskLevel: 'medium',
    factors: {
      crimeRate: 2.8,
      lightingScore: 6.5,
      policePresence: 6.0,
      cctvCoverage: 7.5,
      publicTransport: 7.8,
      populationDensity: 4200
    },
    source: 'ml'
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-travel');
    console.log('Connected to MongoDB');
    
    // Clear existing data
    await Report.deleteMany({});
    await SafetyZone.deleteMany({});
    console.log('Cleared existing data');
    
    // Insert sample reports
    await Report.insertMany(sampleReports);
    console.log(`Inserted ${sampleReports.length} reports`);
    
    // Insert safety zones
    await SafetyZone.insertMany(sampleSafetyZones);
    console.log(`Inserted ${sampleSafetyZones.length} safety zones`);
    
    // Create test user if not exists
    const testUser = await User.findOne({ email: 'test@example.com' });
    if (!testUser) {
      await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        phone: '+919876543210',
        emergencyContacts: [
          {
            name: 'Emergency Contact 1',
            phone: '+919876543211',
            email: 'contact1@example.com',
            relationship: 'Friend'
          }
        ]
      });
      console.log('Created test user: test@example.com / password123');
    }
    
    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();