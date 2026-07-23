// routes/packingRoute.js

const express            = require("express");
const router             = express.Router();

const { isLoggedIn, checkAILimit } = require("../middlewares");
const packingController  = require("../controllers/packingController");



router.post("/generate",    isLoggedIn, checkAILimit, packingController.generatePackingList);
router.post("/local-guide", isLoggedIn, checkAILimit, packingController.generateLocalGuide);
router.post("/description", isLoggedIn, checkAILimit, packingController.generateDescription);
router.post("/budget",      isLoggedIn, checkAILimit, packingController.generateBudgetEstimate);


module.exports = router;
