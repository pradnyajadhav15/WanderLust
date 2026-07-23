require("dotenv").config();

const mongoose = require("mongoose");

mongoose.connect(process.env.ATLASDB_URL)
.then(async () => {
    await mongoose.connection.db.dropDatabase();
    console.log("Database dropped successfully");
    process.exit();
})
.catch(err => {
    console.error(err);
    process.exit(1);
});
