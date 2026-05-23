require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const mongoose = require("mongoose");
const data     = require("./data");
const Listing  = require("../models/listing");

const DB_URL        = process.env.ATLASDB_URL;
const DEFAULT_OWNER = process.env.SEED_OWNER_ID || "67a42f27a43e3d313d101428";

if (!DB_URL) {
  console.error("❌ ATLASDB_URL not found in .env");
  process.exit(1);
}

const seedDB = async () => {
  await mongoose.connect(DB_URL);
  console.log("✅ Connected to Atlas:", DB_URL.split("@")[1]); // hides credentials

  await Listing.deleteMany({});
  console.log("🗑️  Cleared existing listings");

  const seedData = data.map((listing) => ({
    ...listing,
    owner: DEFAULT_OWNER,
  }));

  const inserted = await Listing.insertMany(seedData);
  console.log(`🌱 Seeded ${inserted.length} listings successfully`);

  await mongoose.connection.close();
  console.log("✅ Done! Restart your server and visit /listings");
};

seedDB().catch((err) => {
  console.error("❌ Seeding failed:", err.message);
  process.exit(1);
});