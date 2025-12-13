const NodeGeocoder = require('node-geocoder');

const options = {
  provider: 'openstreetmap',
  httpAdapter: 'https',
  formatter: null
};

const geocoder = NodeGeocoder(options);

const reverseGeocode = async (latitude, longitude) => {
  try {
    const result = await geocoder.reverse({ lat: latitude, lon: longitude });
    if (result && result.length > 0) {
      return {
        address: result[0].formattedAddress,
        city: result[0].city || result[0].administrativeLevels?.level2long,
        country: result[0].country,
        zipcode: result[0].zipcode
      };
    }
    return null;
  } catch (error) {
    console.error('Reverse geocode error:', error);
    return null;
  }
};

const forwardGeocode = async (address) => {
  try {
    const result = await geocoder.geocode(address);
    if (result && result.length > 0) {
      return {
        latitude: result[0].latitude,
        longitude: result[0].longitude,
        address: result[0].formattedAddress
      };
    }
    return null;
  } catch (error) {
    console.error('Forward geocode error:', error);
    return null;
  }
};

module.exports = { reverseGeocode, forwardGeocode };