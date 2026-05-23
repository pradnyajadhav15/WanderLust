// controllers/wishlistController.js
const Wishlist = require("../models/wishlist");

// ─── Toggle (Add / Remove) ────────────────────────────────────────────────────

module.exports.toggleWishlist = async (req, res) => {
  const { listingId } = req.body;
  const userId = req.user._id;

  // Guard: listingId must be present in the request body
  if (!listingId) {
    return res.status(400).json({
      success: false,
      message: "listingId is required.",
    });
  }

  // Toggle logic: remove if already wishlisted, add if not
  const existing = await Wishlist.findOne({ user: userId, listing: listingId });

  if (existing) {
    await existing.deleteOne(); // preferred over findByIdAndDelete — no second query
    return res.json({ success: true, action: "removed" });
  }

  await Wishlist.create({ user: userId, listing: listingId });
  return res.json({ success: true, action: "added" });
};

// ─── Show Wishlist Page ───────────────────────────────────────────────────────

module.exports.getWishlist = async (req, res) => {
  const wishlistItems = await Wishlist.find({ user: req.user._id })
    .populate("listing")
    .lean();

  // Filter out any items where the listing was deleted from the DB
  const allListings = wishlistItems
    .map((item) => item.listing)
    .filter(Boolean);

  res.render("wishlist/index", { allListings, page: "allListingPage" });
};