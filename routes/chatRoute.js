// routes/chatRoute.js

const express        = require("express");
const router         = express.Router();
const chatController = require("../controllers/chatController");

// No isLoggedIn — chatbot is available to all visitors
router.post("/message", chatController.chat);

module.exports = router;
