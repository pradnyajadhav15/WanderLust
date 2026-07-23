// routes/wishlistRouter.js
const express = require("express");
const router = express.Router();

const wishlistController = require("../controllers/wishlistController");
const { isLoggedIn } = require("../middlewares");

// ─── Wishlist Routes ──────────────────────────────────────────────────────────
//
//  GET    /wishlist        → show all wishlisted listings for logged-in user
//  POST   /wishlist/toggle → add or remove a listing from wishlist
//
//  Both routes require authentication (isLoggedIn).
// ─────────────────────────────────────────────────────────────────────────────

router.get(
  "/",
  isLoggedIn,
  wishlistController.getWishlist
);

router.post(
  "/toggle",
  isLoggedIn,
  wishlistController.toggleWishlist  // renamed from addToWishlist in controller cleanup
);

module.exports = router;
