export async function fetchOSMRoutes(origin, destination, avoidHighways = false) {
  if (!origin || !destination) return null;

  try {
    const [startLng, startLat] = origin;
    const [endLng, endLat] = destination;

    // OSRM API with options for different route profiles
    const profiles = [
      { name: 'Safest', profile: 'driving', alternatives: 3, exclude: 'motorway,toll' },
      { name: 'Balanced', profile: 'driving', alternatives: 2 },
      { name: 'Scenic', profile: 'driving', exclude: 'motorway' },
      { name: 'Fastest', profile: 'driving', alternatives: 1 }
    ];

    const allRoutes = [];

    for (const profile of profiles) {
      try {
        const url = `https://router.project-osrm.org/route/v1/${profile.profile}/${startLng},${startLat};${endLng},${endLat}?alternatives=${profile.alternatives || 1}&overview=full&geometries=geojson${profile.exclude ? `&exclude=${profile.exclude}` : ''}`;
        
        const response = await fetch(url);
        const data = await response.json();

        if (data.code === 'Ok' && data.routes) {
          data.routes.forEach((route, idx) => {
            const safetyScore = calculateRouteSafetyScore(route, idx, profile.name);
            allRoutes.push({
              id: `${profile.name.toLowerCase()}-${idx}`,
              name: idx === 0 ? profile.name : `${profile.name} ${idx + 1}`,
              profile: profile.name.toLowerCase(),
              color: getRouteColor(profile.name),
              icon: getRouteIcon(profile.name),
              distance: (route.distance / 1000).toFixed(2),
              duration: Math.round(route.duration / 60),
              safetyScore,
              coordinates: route.geometry.coordinates,
              steps: route.legs?.[0]?.steps || [],
              instructions: extractInstructions(route),
              isSafe: safetyScore >= 7,
              avoidHighways: profile.exclude?.includes('motorway') || false
            });
          });
        }
      } catch (error) {
        console.error(`Error fetching ${profile.name} route:`, error);
      }
    }

    // Sort by safety score (highest first)
    return allRoutes.sort((a, b) => b.safetyScore - a.safetyScore);
  } catch (error) {
    console.error('OSM routing error:', error);
    return null;
  }
}

function calculateRouteSafetyScore(route, index, profileName) {
  const baseScore = {
    'Safest': 85,
    'Balanced': 75,
    'Scenic': 70,
    'Fastest': 65
  }[profileName] || 60;

  // Adjust based on route characteristics
  let adjustments = 0;

  // Penalize longer distances (more exposure)
  const distanceKm = route.distance / 1000;
  if (distanceKm > 20) adjustments -= 5;
  if (distanceKm > 50) adjustments -= 10;

  // Favor routes with fewer turns (simpler navigation)
  const numSteps = route.legs?.[0]?.steps?.length || 0;
  if (numSteps < 15) adjustments += 5;
  if (numSteps > 30) adjustments -= 5;

  // Adjust for alternative routes (lower index = primary)
  adjustments -= index * 3;

  // Adjust for time of day (simulated)
  const hour = new Date().getHours();
  if (hour >= 18 || hour <= 6) adjustments += 10; // Safer at night (less traffic)

  return Math.max(10, Math.min(100, baseScore + adjustments));
}

function getRouteColor(profileName) {
  const colors = {
    'Safest': '#10B981',
    'Balanced': '#3B82F6',
    'Scenic': '#8B5CF6',
    'Fastest': '#F59E0B'
  };
  return colors[profileName] || '#6B7280';
}

function getRouteIcon(profileName) {
  const icons = {
    'Safest': '🛡️',
    'Balanced': '⚖️',
    'Scenic': '🌄',
    'Fastest': '⚡'
  };
  return icons[profileName] || '🛣️';
}

function extractInstructions(route) {
  if (!route.legs?.[0]?.steps) return [];

  return route.legs[0].steps.map(step => ({
    instruction: step.maneuver.instruction,
    distance: (step.distance / 1000).toFixed(2),
    duration: Math.round(step.duration / 60),
    type: step.maneuver.type
  }));
}