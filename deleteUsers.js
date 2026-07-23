require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/user");

mongoose.connect(process.env.ATLASDB_URL)
.then(async () => {
    const result = await User.deleteMany({});
    console.log("Deleted:", result.deletedCount, "users");
    process.exit();
})
.catch(err => {
    console.error(err);
    process.exit(1);
});
