// models/listing.js
const mongoose = require("mongoose");
const { Schema, model } = mongoose;
const Review = require("./review");
const Wishlist = require("./wishlist");
const Booking = require("./booking");

// ─── Schema ───────────────────────────────────────────────────────────────────

const listingSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters."],
    },

    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters."],
    },

    image: {
      url: {
        type: String,
        default:
          "https://images.unsplash.com/photo-1735597693189-9ba81b5bbc83?q=80&w=2070",
      },
      filename: {
        type: String,
        default: "default-image",
      },
    },

    price: {
      type: Number,
      required: [true, "Price is required."],
      min: [0, "Price cannot be negative."],
    },

    location: {
      type: String,
      required: [true, "Location is required."],
      trim: true,
    },

    country: {
      type: String,
      required: [true, "Country is required."],
      trim: true,
    },

    // GeoJSON Point — used by Mapbox for map rendering
    geometry: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude] — Mapbox order
        default: [0, 0],
      },
    },

    reviews: [
      {
        type: Schema.Types.ObjectId,
        ref: "Review",
      },
    ],

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "A listing must have an owner."],
    },

    category: {
      type: String,
      enum: {
        values: ["beach", "mountain", "city", "countryside", "desert", "other"],
        message: '"{VALUE}" is not a valid category.',
      },
      default: "other",
    },
  },
  {
    timestamps: true,       // adds createdAt and updatedAt
    runValidators: true,    // enforce schema validators on updates too
  }
);

// ─── Virtuals ─────────────────────────────────────────────────────────────────

// Average rating derived from populated reviews — never stored in DB
listingSchema.virtual("averageRating").get(function () {
  if (!this.reviews || this.reviews.length === 0) return null;

  // Only works when reviews are populated (have a .rating field)
  const populated = this.reviews.filter((r) => typeof r.rating === "number");
  if (!populated.length) return null;

  const sum = populated.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / populated.length) * 10) / 10; // 1 decimal place
});

// ─── Indexes ──────────────────────────────────────────────────────────────────

// Powers location-based queries and map lookups
listingSchema.index({ geometry: "2dsphere" });

// Powers text search across title, description, location, country
listingSchema.index(
  { title: "text", description: "text", location: "text", country: "text" },
  { name: "listing_text_search" }
);

// ─── Middleware ───────────────────────────────────────────────────────────────

// Cascade-delete all related documents when a listing is deleted
listingSchema.post("findOneAndDelete", async (listing) => {
  if (!listing) return;

  await Promise.all([
    listing.reviews.length
      ? Review.deleteMany({ _id: { $in: listing.reviews } })
      : Promise.resolve(),
    Wishlist.deleteMany({ listing: listing._id }),
    Booking.deleteMany({ listing: listing._id }),
  ]);
});

// ─── Export ───────────────────────────────────────────────────────────────────

module.exports = model("Listing", listingSchema);