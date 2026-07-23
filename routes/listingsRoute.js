// routes/listingRouter.js
const express = require("express");
const router = express.Router();
const multer = require("multer");

const listingController = require("../controllers/listingController");

const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn, isOwner, validateListing } = require("../middlewares");
const { storage } = require("../cloudConfig");

// ─── Upload Middleware ────────────────────────────────────────────────────────

const upload = multer({ storage });

// ─── Listing Routes ───────────────────────────────────────────────────────────
//
//  GET    /listings                    → all listings
//  POST   /listings                    → create new listing
//  GET    /listings/new                → render create form   ← must be above /:id
//  GET    /listings/search             → search listings
//  GET    /listings/sort/asc           → sort by price asc
//  GET    /listings/sort/desc          → sort by price desc
//  GET    /listings/:id                → show single listing
//  GET    /listings/:id/edit           → render edit form
//  PUT    /listings/:id                → update listing
//  DELETE /listings/:id                → delete listing
//
// ─────────────────────────────────────────────────────────────────────────────

// Static routes first — must come before /:id to avoid being treated as params

router.get("/new", isLoggedIn, listingController.renderNewListingForm);
router.get("/search", wrapAsync(listingController.searchListings));
router.get("/sort/asc",  wrapAsync(listingController.sortInAsc));
router.get("/sort/desc", wrapAsync(listingController.sortInDesc));

// ─── Collection ───────────────────────────────────────────────────────────────

router
  .route("/")
  .get(wrapAsync(listingController.allListings))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.newListing)
  );

// ─── Single Resource ──────────────────────────────────────────────────────────

router
  .route("/:id")
  .get(wrapAsync(listingController.showIndividualListing))
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing)
  )
  .delete(
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.deleteListing)
  );

router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm)
);

module.exports = router;
