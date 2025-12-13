console.log("🔥 routeScore.js FILE LOADED");

const express = require("express");
const router = express.Router();
const fetch = require("node-fetch");
const Report = require("../models/Report");

/* -----------------------------
   DISTANCE FUNCTION (meters)
------------------------------ */
function dist(a, b) {
  const R = 6371e3;
  const lat1 = (a[1] * Math.PI) / 180;
  const lat2 = (b[1] * Math.PI) / 180;
  const dLat = ((b[1] - a[1]) * Math.PI) / 180;
  const dLng = ((b[0] - a[0]) * Math.PI) / 180;

  const A =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(dLng / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(A), Math.sqrt(1 - A));
}

/* -----------------------------
   FETCH OSM ENVIRONMENT DATA
------------------------------ */
async function getOSMEnvironmentRisk(lat, lng) {
  let envRisk = 0;

  const query = `
  [out:json];
  (
    way(around:150,${lat},${lng})["highway"]["lit"!="yes"];
    node(around:200,${lat},${lng})["amenity"="police"];
    node(around:200,${lat},${lng})["man_made"="surveillance"];
    way(around:200,${lat},${lng})["landuse"~"industrial|garbage_dump|slum"];
  );
  out body;
  `;

  try {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: query,
      headers: { "Content-Type": "text/plain" },
    });

    const data = await res.json();

    for (let el of data.elements) {
      // 🚨 Unlit road → risky at night
      if (el.tags?.highway && el.tags?.lit !== "yes") {
        envRisk += 5;
      }

      // 🏭 Isolated / industrial areas
      if (
        el.tags?.landuse &&
        ["industrial", "garbage_dump", "slum"].includes(el.tags.landuse)
      ) {
        envRisk += 4;
      }

      // 👮 Police nearby → safer
      if (el.tags?.amenity === "police") {
        envRisk -= 6;
      }

      // 📷 CCTV nearby → safer
      if (el.tags?.man_made === "surveillance") {
        envRisk -= 4;
      }
    }
  } catch (err) {
    console.error("❌ OSM ERROR:", err.message);
  }

  return envRisk;
}

/* -----------------------------
   ROUTE SAFETY SCORE API
------------------------------ */
router.post("/", async (req, res) => {
  console.log("🔥 /score-route HIT");

  try {
    const { coordinates } = req.body;

    if (!coordinates || !Array.isArray(coordinates)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coordinates",
      });
    }

    const reports = await Report.find({});
    let crimeRisk = 0;
    let envRisk = 0;

    /* -----------------------------
       1️⃣ CRIME RISK (REPORT BASED)
    ------------------------------ */
    for (let point of coordinates) {
      for (let r of reports) {
        if (!r.location?.coordinates) continue;

        const d = dist(point, r.location.coordinates);

        if (d < 150) {
          crimeRisk +=
            r.severity === "high" ? 15 : r.severity === "medium" ? 8 : 4;
        } else if (d < 300) {
          crimeRisk +=
            r.severity === "high" ? 8 : r.severity === "medium" ? 4 : 2;
        }
      }
    }

    /* -----------------------------
       2️⃣ ROUTE LENGTH RISK
    ------------------------------ */
    const lengthRisk = (coordinates.length / 50) * 5;

    /* -----------------------------
       3️⃣ OSM ENVIRONMENT RISK
    ------------------------------ */
    for (let point of coordinates) {
      const [lng, lat] = point;
      envRisk += await getOSMEnvironmentRisk(lat, lng);
    }

    /* -----------------------------
       4️⃣ FINAL SCORE
    ------------------------------ */
    const totalRisk = crimeRisk + lengthRisk + envRisk;
    let safetyScore = 100 - totalRisk;

    safetyScore = Math.min(100, Math.max(0, Math.round(safetyScore)));

    return res.json({
      success: true,
      safetyScore,
      factors: {
        crimeRisk: Math.round(crimeRisk),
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
