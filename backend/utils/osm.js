const fetch = require("node-fetch");

async function fetchOSM(query) {
  const url = "https://overpass-api.de/api/interpreter";

  const response = await fetch(url, {
    method: "POST",
    body: query
  });

  const json = await response.json();
  return json.elements || [];
}

module.exports = { fetchOSM };
