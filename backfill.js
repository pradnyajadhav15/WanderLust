// backfill.js — run once to geocode all existing listings
require("dotenv").config();

const mongoose = require("mongoose");
const Listing  = require("./models/listing");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Photon geocoder (OpenStreetMap data, no API key, no strict UA policy)
const geocode = async (address) => {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(address)}&limit=1`;

  const res = await fetch(url, {
    headers: { "User-Agent": "WanderLust/1.0" },
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const data = await res.json();

  if (!data.features?.length) {
    throw new Error(`No results for "${address}"`);
  }

  const [lon, lat] = data.features[0].geometry.coordinates;
  return { lat, lon };
};

const run = async () => {
  await mongoose.connect(process.env.ATLASDB_URL);
  console.log("✅ Connected to MongoDB");

  const listings = await Listing.find({
    $or: [
      { "geometry.coordinates": { $exists: false } },
      { "geometry.coordinates": [0, 0] },
    ],
  });

  console.log(`📍 Found ${listings.length} listings to geocode\n`);

  let success = 0;
  let failed  = 0;

  for (const listing of listings) {
    const address = `${listing.location}, ${listing.country}`;

    try {
      const { lat, lon } = await geocode(address);

      listing.geometry = {
        type:        "Point",
        coordinates: [lon, lat],
      };

      await listing.save();
      console.log(`✅ ${listing.title} → [${lon}, ${lat}]`);
      success++;

    } catch (err) {
      console.error(`❌ ${listing.title} — ${err.message}`);
      failed++;
    }

    await sleep(300);
  }

  console.log(`\n─────────────────────────────`);
  console.log(`✅ Geocoded: ${success}`);
  console.log(`❌ Failed:   ${failed}`);
  console.log(`─────────────────────────────`);

  await mongoose.disconnect();
  console.log("🔌 Disconnected");
};

run().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});