require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/user");

mongoose.connect(process.env.ATLASDB_URL)
.then(async () => {
    const count = await User.countDocuments();
    console.log("Users:", count);
    process.exit();
})
.catch(err => {
    console.error(err);
    process.exit(1);
});
