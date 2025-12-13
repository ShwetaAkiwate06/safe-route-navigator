console.log("🔥 routeScore.js LOADED – REAL SAFETY ENGINE ENABLED");

const express = require("express");
const router = express.Router();
const Report = require("../models/Report");
const fetch = require("node-fetch");

// Distance between coordinates (meters)
function distance(a, b) {
  const R = 6371e3;
  const dLat = (b[1] - a[1]) * Math.PI / 180;
  const dLng = (b[0] - a[0]) * Math.PI / 180;
  const lat1 = a[1] * Math.PI / 180;
  const lat2 = b[1] * Math.PI / 180;

  const x = dLng * Math.cos((lat1 + lat2) / 2);
  const y = dLat;
  return Math.sqrt(x * x + y * y) * R;
}

// Fetch lighting and police data from OpenStreetMap Overpass API
async function fetchOSMFeatures() {
  const query = `
    [out:json];
    (
      node["lit"]({{bbox}});
      node["amenity"="police"]({{bbox}});
    );
    out;
  `.replace(/{{bbox}}/g, "12.90,77.50,13.10,77.80"); // Bangalore bounding box

  const url = "https://overpass-api.de/api/interpreter";

  const response = await fetch(url, {
    method: "POST",
    body: query
  });

  const data = await response.json();
  return data.elements;
}

router.post("/", async (req, res) => {
  try {
    const { coordinates } = req.body;
    if (!coordinates) return res.status(400).json({ success: false });

    // 1️⃣ CRIME DATA
    const reports = await Report.find({});
    let crimeRisk = 0;

    // Apply crime logic
    coordinates.forEach(point => {
      reports.forEach(r => {
        if (!r.location || !Array.isArray(r.location.coordinates)) return;

        const rep = r.location.coordinates;
        if (distance(point, rep) < 200) {
          if (r.severity === "high") crimeRisk += 5;
          else if (r.severity === "medium") crimeRisk += 3;
          else crimeRisk += 1;
        }
      });
    });

    // 2️⃣ OSM LIGHTING + POLICE (REAL DATA!)
    const osmData = await fetchOSMFeatures();

    let lightingRisk = 0;
    let policeRisk = 0;

    osmData.forEach(node => {
      coordinates.forEach(point => {
        const nodePos = [node.lon, node.lat];
        const dist = distance(point, nodePos);

        // Lighting scoring
        if (node.tags && node.tags.lit) {
          if (node.tags.lit === "no" && dist < 150) lightingRisk += 2;
        }

        // Police scoring
        if (node.tags && node.tags.amenity === "police") {
          if (dist < 300) policeRisk -= 2; // police LOWER risk
        }
      });
    });

    // Keep policeRisk non-negative
    policeRisk = Math.max(0, policeRisk);

    // 3️⃣ CROWD DENSITY (temporary synthetic)
    let crowdRisk = Math.random() * 10; // later replace with real sensor/API

    // FINAL SCORE
    const totalRisk = crimeRisk + lightingRisk + crowdRisk + policeRisk;
    const safetyScore = Math.max(0, 100 - totalRisk);

    res.json({
      success: true,
      safetyScore: Math.round(safetyScore),
      details: {
        crimeRisk,
        lightingRisk,
        policeRisk,
        crowdRisk
      }
    });

  } catch (err) {
    console.error("❌ SAFETY ENGINE ERROR:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
