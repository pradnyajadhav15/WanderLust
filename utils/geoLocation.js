// utils/geoLocation.js

const geocodeAddress = async (address) => {
  if (!address?.trim()) {
    throw new Error("geocodeAddress: address must be a non-empty string.");
  }

  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(address)}&limit=1`;

  const res = await fetch(url, {
    headers: { "User-Agent": "WanderLust/1.0" },
  });

  if (!res.ok) {
    throw new Error(`Geocoding request failed: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();

  if (!data.features?.length) {
    throw new Error(`No results found for "${address}".`);
  }

  const [lon, lat] = data.features[0].geometry.coordinates;
  return { lat, lon };
};

module.exports = geocodeAddress;