const mongoose = require("mongoose");
const data     = require("./data");
const Listing  = require("../models/listing");


mongoose.connect("mongodb://127.0.0.1:27017/wandernest")
  .then(async () => {
    console.log("Connected");
    await Listing.deleteMany({});
    await Listing.insertMany(data);
    console.log("Seeded " + data.length + " listings");
    await mongoose.connection.close();
    console.log("Done!");
  })
  .catch(err => console.error("Error:", err.message));