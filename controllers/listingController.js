// controllers/listingController.js
const Listing = require("../models/listing");
const Wishlist = require("../models/wishlist");
const geocodeAddress = require("../utils/geoLocation");
const ExpressError = require("../utils/ExpressError");

// ─── Helper ───────────────────────────────────────────────────────────────────

/**
 * Returns an array of listing IDs the current user has wishlisted.
 * Returns an empty array for guests (no user session).
 */
const getWishlistIds = async (user) => {
  if (!user) return [];
  const wishlists = await Wishlist.find({ user: user._id }).lean();
  return wishlists.map((item) => item.listing.toString());
};

/**
 * Fetches and attaches GeoJSON geometry to a listing document.
 * Silently skips if geocoding fails, so a bad address never crashes the app.
 */
const attachGeometry = async (listing, location, flashFn) => {
  try {
    const coords = await geocodeAddress(location);
    listing.geometry = {
      type: "Point",
      coordinates: [coords.lon, coords.lat], // Mapbox: [longitude, latitude]
    };
  } catch (err) {
    console.error("Geocoding failed:", err.message);
    if (flashFn) flashFn("error", "Could not resolve coordinates for this location.");
  }
};

// ─── List & Search ────────────────────────────────────────────────────────────

module.exports.allListings = async (req, res) => {
  req.session.filteredListings = null;

  const allListings = await Listing.find({}).lean();
  const wishlistIds = await getWishlistIds(req.user);

  res.render("listings/index", {
    allListings,
    wishlistIds,
    page: "allListingPage",
  });
};

module.exports.searchListings = async (req, res) => {
  const { query } = req.query;

  if (!query || !query.trim()) {
    return res.redirect("/listings");
  }

  // Single DB call with $or — searches title, location, and country
  const searchResults = await Listing.find({
    $or: [
      { title:    { $regex: query, $options: "i" } },
      { location: { $regex: query, $options: "i" } },
      { country:  { $regex: query, $options: "i" } },
    ],
  }).lean();

  // Persist results in session so sort endpoints can reuse them
  req.session.filteredListings = searchResults;

  const wishlistIds = await getWishlistIds(req.user);

  res.render("listings/index", {
    allListings: searchResults,
    wishlistIds,
    page: "allListingPage",
  });
};

// ─── Sort ─────────────────────────────────────────────────────────────────────

/**
 * Shared sort handler — avoids duplicating render logic for asc/desc.
 * Pass direction: 1 (asc) or -1 (desc).
 */
const sortedListings = async (req, res, direction) => {
  // Re-use session results (from a search) or fall back to all listings
  const base = req.session.filteredListings || await Listing.find({}).lean();

  const sorted = [...base].sort((a, b) =>
    direction === 1 ? a.price - b.price : b.price - a.price
  );

  const wishlistIds = await getWishlistIds(req.user);

  res.render("listings/index", {
    allListings: sorted,
    wishlistIds,
    page: "allListingPage",
  });
};

module.exports.sortInAsc  = (req, res) => sortedListings(req, res,  1);
module.exports.sortInDesc = (req, res) => sortedListings(req, res, -1);

// ─── Show ─────────────────────────────────────────────────────────────────────

module.exports.showIndividualListing = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");

  if (!listing) {
    req.flash("error", "This listing does not exist.");
    return res.redirect("/listings");
  }

  res.render("listings/show", { individualListings: listing });
};

// ─── Create ───────────────────────────────────────────────────────────────────

module.exports.renderNewListingForm = (_req, res) => {
  res.render("listings/new");
};

module.exports.newListing = async (req, res) => {
  const listingData = req.body.listing;

  const listing = new Listing(listingData);
  listing.owner = req.user._id;

  // Geocode the provided location into GeoJSON coordinates
  await attachGeometry(listing, listingData.location, req.flash.bind(req));

  // Use the uploaded image or fall back to a default placeholder
  listing.image = req.file
    ? { url: req.file.path, filename: req.file.filename }
    : {
        url: "https://images.unsplash.com/photo-1735597693189-9ba81b5bbc83?q=80&w=2070",
        filename: "default-image",
      };

  await listing.save();

  req.flash("success", "New listing created!");
  res.redirect("/listings");
};

// ─── Edit & Update ────────────────────────────────────────────────────────────

module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "This listing does not exist.");
    return res.redirect("/listings");
  }

  // Deliver a smaller preview image in the edit form (Cloudinary transform)
  const previewUrl = listing.image.url.replace("/upload", "/upload/w_250");

  res.render("listings/edit", { listing, originalImageUrl: previewUrl });
};

module.exports.updateListing = async (req, res, next) => {
  const { id } = req.params;
  const updates = req.body.listing;

  if (!updates) {
    return next(new ExpressError(400, "Send valid data for listing."));
  }

  const listing = await Listing.findByIdAndUpdate(id, updates, { new: true });

  if (!listing) {
    req.flash("error", "Listing not found.");
    return res.redirect("/listings");
  }

  // Re-geocode if the location field was changed
  await attachGeometry(listing, updates.location, req.flash.bind(req));

  // Replace image only when a new file was uploaded
  if (req.file) {
    listing.image = { url: req.file.path, filename: req.file.filename };
  }

  await listing.save();

  req.flash("success", "Listing updated!");
  res.redirect(`/listings/${id}`);
};

// ─── Delete ───────────────────────────────────────────────────────────────────

module.exports.deleteListing = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findByIdAndDelete(id);

  if (!listing) {
    req.flash("error", "Listing not found.");
    return res.redirect("/listings");
  }

  req.flash("success", "Listing deleted.");
  res.redirect("/listings");
};



module.exports.showIndividualListing = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");

  if (!listing) {
    req.flash("error", "This listing does not exist.");
    return res.redirect("/listings");
  }

  // Fetch nearby listings (within ~50km using coordinates)
  const [lng, lat] = listing.geometry?.coordinates || [0, 0];

  const nearbyListings = lng && lat
    ? await Listing.find({
        _id:      { $ne: listing._id }, // exclude current listing
        geometry: {
          $near: {
            $geometry:    { type: "Point", coordinates: [lng, lat] },
            $maxDistance: 50000, // 50km in metres
          },
        },
      })
      .select("title location country price image geometry")
      .limit(6)
      .lean()
    : [];

  res.render("listings/show", {
    individualListings: listing,
    openWeatherKey: process.env.OPEN_WEATHER_KEY || "", 
    nearbyListings,
    coords: listing.geometry?.coordinates || null,
  });
};