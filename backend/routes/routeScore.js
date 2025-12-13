console.log("🔥 routeScore.js FILE LOADED");

const express = require("express");
const router = express.Router();
const Report = require("../models/Report");

// Haversine Distance for realistic radius (in meters)
function dist(a, b) {
  const R = 6371e3;
  const lat1 = (a[1] * Math.PI) / 180;
  const lat2 = (b[1] * Math.PI) / 180;
  const dLat = ((b[1] - a[1]) * Math.PI) / 180;
  const dLng = ((b[0] - a[0]) * Math.PI) / 180;

  const A =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  return R * 2 * Math.atan2(Math.sqrt(A), Math.sqrt(1 - A));
}

router.post("/", async (req, res) => {
  console.log("🔥 /score-route HIT:", req.body);

  try {
    const { coordinates } = req.body;

    if (!coordinates || !Array.isArray(coordinates)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing coordinates array",
      });
    }

    const reports = await Report.find({});
    let crimeRisk = 0;

    // 1️⃣ CRIME RISK
    for (let point of coordinates) {
      for (let r of reports) {
        if (!r.location || !r.location.coordinates) continue;

        const rep = r.location.coordinates;

        const d = dist(point, rep);

        if (d < 150) {
          // 150 m radius
          crimeRisk += r.severity === "high" ? 15 : r.severity === "medium" ? 8 : 4;
        } else if (d < 300) {
          crimeRisk += r.severity === "high" ? 8 : r.severity === "medium" ? 4 : 2;
        }
      }
    }

    // 2️⃣ ROUTE LENGTH RISK (longer routes = more potential danger)
    const lengthRisk = (coordinates.length / 50) * 5; // scaled

    // 3️⃣ RANDOM ENVIRONMENT FACTOR (simulates lighting, crowd, unknown risk)
    const envRisk = Math.random() * 15; // 0 to 15

    // 4️⃣ FINAL RISK COMBINATION
    const totalRisk = crimeRisk + lengthRisk + envRisk;

    // 5️⃣ NORMALIZE INTO 0–100 SCORE
    let safetyScore = Math.max(0, 100 - totalRisk);

    // 6️⃣ BOOST VARIATION TO CREATE CLEAR GREEN/YELLOW/RED SPREAD
    if (safetyScore > 80) safetyScore += Math.random() * 5; // push safer routes safer  
    if (safetyScore < 60) safetyScore -= Math.random() * 10; // push risky routes riskier

    // Cap score between 0 and 100
    safetyScore = Math.min(100, Math.max(0, Math.round(safetyScore)));

    return res.json({
      success: true,
      safetyScore,
      factors: {
        crimeRisk,
        lengthRisk: Math.round(lengthRisk),
        envRisk: Math.round(envRisk),
      },
    });

  } catch (err) {
    console.error("❌ SAFETY SCORE ERROR:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
