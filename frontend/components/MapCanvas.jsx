import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// ------------------------------
// SAFETY SCORE BACKEND CALL
// ------------------------------
async function getSafetyScore(coords) {
  try {
    const res = await fetch('http://localhost:5000/api/safety/score-route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ coordinates: coords }),
    });

    const data = await res.json();
    return data.safetyScore ?? 100;
  } catch (e) {
    console.error('Safety score error:', e);
    return 100;
  }
}

const MapCanvas = ({ userLocation, selectedLocation }) => {
  const mapContainer = useRef(null);
  const map = useRef(null);

  const [routes, setRoutes] = useState([]);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(null);

  const liveMarker = useRef(null);
  const destMarker = useRef(null);

  // =============================
  // INIT MAP
  // =============================
  useEffect(() => {
    if (!userLocation) return;

    const key = process.env.NEXT_PUBLIC_MAPTILER_KEY;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://api.maptiler.com/maps/streets-v2/style.json?key=${key}`,
      center: userLocation,
      zoom: 13,
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    liveMarker.current = new maplibregl.Marker({ color: 'blue' })
      .setLngLat(userLocation)
      .addTo(map.current);

    return () => map.current?.remove();
  }, []);

  // =============================
  // UPDATE LIVE MARKER
  // =============================
  useEffect(() => {
    if (!map.current) return;
    liveMarker.current?.setLngLat(userLocation);
  }, [userLocation]);

  // =============================
  // DESTINATION MARKER & ROUTE FETCH
  // =============================
  useEffect(() => {
    if (!map.current || !selectedLocation) return;

    const [lng, lat] = selectedLocation;

    if (destMarker.current) destMarker.current.remove();

    destMarker.current = new maplibregl.Marker({ color: 'red' })
      .setLngLat([lng, lat])
      .addTo(map.current);

    map.current.flyTo({ center: [lng, lat], zoom: 15, duration: 800 });

    fetchRoutes([lng, lat]);
  }, [selectedLocation]);

  // =============================
  // REMOVE OLD ROUTE LAYERS
  // =============================
  const clearRouteLayers = () => {
    routes.forEach((_, i) => {
      try {
        map.current.off('click', `route-${i}`);
      } catch {}

      if (map.current.getLayer(`route-${i}`)) {
        map.current.removeLayer(`route-${i}`);
      }

      if (map.current.getSource(`route-${i}`)) {
        map.current.removeSource(`route-${i}`);
      }
    });
  };

  // =============================
  // FETCH ROUTES + SAFETY SCORE
  // =============================
  const fetchRoutes = async (destination) => {
    const url = `https://router.project-osrm.org/route/v1/driving/${userLocation[0]},${userLocation[1]};${destination[0]},${destination[1]}?overview=full&geometries=geojson&alternatives=true`;

    const res = await fetch(url);
    const data = await res.json();
    if (!data.routes) return;

    clearRouteLayers();

    const processedRoutes = await Promise.all(
      data.routes.map(async (route) => {
        const score = await getSafetyScore(route.geometry.coordinates);
        return { ...route, safetyScore: score };
      }),
    );

    setRoutes(processedRoutes);
    drawRoutes(processedRoutes);
  };

  // =============================
  // DRAW ROUTES ON MAP
  // =============================
  const drawRoutes = async (routeList) => {
    await new Promise((r) => setTimeout(r, 0)); // prevent race crash

    const bounds = new maplibregl.LngLatBounds();

    routeList.forEach((route, i) => {
      const coords = route.geometry.coordinates;
      coords.forEach((c) => bounds.extend(c));

      const score = route.safetyScore;

      const color =
        score >= 75 ? '#10B981' : score >= 50 ? '#FBBF24' : '#EF4444';

      // Clean existing source/layer
      if (map.current.getLayer(`route-${i}`))
        map.current.removeLayer(`route-${i}`);
      if (map.current.getSource(`route-${i}`))
        map.current.removeSource(`route-${i}`);

      // Add new source
      map.current.addSource(`route-${i}`, {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: { type: 'LineString', coordinates: coords },
        },
      });

      // Add visual line
      map.current.addLayer({
        id: `route-${i}`,
        type: 'line',
        source: `route-${i}`,
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': color,
          'line-width': selectedRouteIndex === i ? 8 : 5,
          'line-opacity': selectedRouteIndex === i ? 1 : 0.4,
        },
      });

      // CLICK TO SELECT ROUTE
      map.current.on('click', `route-${i}`, () => {
        setSelectedRouteIndex(i);
        drawRoutes(routeList);
      });
    });

    map.current.fitBounds(bounds, { padding: 80, duration: 800 });
  };

  // =============================
  // ROUTE DETAILS PANEL
  // =============================
  const SelectedRoutePanel = () =>
    selectedRouteIndex !== null ? (
      <div
        style={{
          position: 'absolute',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'white',
          padding: '15px',
          width: '300px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          zIndex: 20,
        }}
      >
        <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>
          Route {selectedRouteIndex + 1}
        </h3>

        <p>
          <b>Safety Score:</b> {routes[selectedRouteIndex]?.safetyScore}%
        </p>

        <button
          onClick={() => setSelectedRouteIndex(null)}
          style={{
            marginTop: '10px',
            padding: '10px',
            width: '100%',
            background: '#3B82F6',
            color: 'white',
            borderRadius: '8px',
            border: 'none',
          }}
        >
          Close
        </button>
      </div>
    ) : null;

  // =============================
  // RENDER MAP + PANEL
  // =============================
  return (
    <>
      <div
        ref={mapContainer}
        style={{ width: '100%', height: '100%', position: 'absolute' }}
      />
      <SelectedRoutePanel />
    </>
  );
};

export default MapCanvas;
