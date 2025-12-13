import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';

const LiveLocationMarker = ({ map, location }) => {
  const markerRef = useRef(null);
  const accuracyCircleRef = useRef(null);
  const pulsingCircleRef = useRef(null);

  useEffect(() => {
    if (!map || !location) return;

    // Remove existing elements
    if (markerRef.current) markerRef.current.remove();
    if (accuracyCircleRef.current) accuracyCircleRef.current.remove();
    if (pulsingCircleRef.current) pulsingCircleRef.current.remove();

    // Create custom marker with beautiful design
    const el = document.createElement('div');
    el.className = 'live-location-marker';
    el.innerHTML = `
      <div class="relative">
        <!-- Outer pulsing rings -->
        <div class="absolute -inset-4">
          <div class="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-20"></div>
          <div class="absolute inset-2 rounded-full bg-blue-300 animate-ping opacity-30 delay-300"></div>
        </div>
        
        <!-- Main marker -->
        <div class="relative w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-2xl border-3 border-white transform hover:scale-110 transition-transform">
          <!-- Compass pointer -->
          <div class="absolute -top-1">
            <div class="w-0 h-0 border-l-4 border-r-4 border-b-4 border-l-transparent border-r-transparent border-b-white"></div>
          </div>
          
          <!-- Inner circle -->
          <div class="w-5 h-5 rounded-full bg-white flex items-center justify-center">
            <div class="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></div>
          </div>
        </div>
      </div>
    `;

    // Create main marker
    markerRef.current = new maplibregl.Marker({
      element: el,
      anchor: 'center',
      pitchAlignment: 'auto',
      rotationAlignment: 'auto'
    })
      .setLngLat(location)
      .addTo(map);

    // Create accuracy circle (subtle)
    accuracyCircleRef.current = new maplibregl.Circle({
      center: location,
      radius: 25, // meters
      color: 'rgba(59, 130, 246, 0.1)',
      fillColor: 'rgba(59, 130, 246, 0.05)',
      strokeWidth: 1,
      fill: true,
      strokeColor: 'rgba(59, 130, 246, 0.3)'
    }).addTo(map);

    // Create pulsing circle effect
    pulsingCircleRef.current = new maplibregl.Circle({
      center: location,
      radius: 50,
      color: 'transparent',
      fillColor: 'rgba(59, 130, 246, 0.1)',
      strokeWidth: 0,
      fill: true
    }).addTo(map);

    // Animate pulsing circle
    let radius = 50;
    let growing = true;
    const animatePulse = () => {
      if (!pulsingCircleRef.current) return;
      
      if (growing) {
        radius += 0.5;
        if (radius > 80) growing = false;
      } else {
        radius -= 0.5;
        if (radius < 50) growing = true;
      }
      
      pulsingCircleRef.current.setRadius(radius);
      requestAnimationFrame(animatePulse);
    };
    
    animatePulse();

    // Update position periodically for "live" feel
    const updateInterval = setInterval(() => {
      if (markerRef.current) {
        // Slight random movement for realism
        const randomOffset = () => (Math.random() - 0.5) * 0.00005;
        const newLocation = [
          location[0] + randomOffset(),
          location[1] + randomOffset()
        ];
        
        markerRef.current.setLngLat(newLocation);
        accuracyCircleRef.current.setCenter(newLocation);
        pulsingCircleRef.current.setCenter(newLocation);
      }
    }, 5000);

    return () => {
      if (markerRef.current) markerRef.current.remove();
      if (accuracyCircleRef.current) accuracyCircleRef.current.remove();
      if (pulsingCircleRef.current) pulsingCircleRef.current.remove();
      clearInterval(updateInterval);
    };
  }, [map, location]);

  return null;
};

export default LiveLocationMarker;