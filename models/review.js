// models/review.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

// ─── Schema ───────────────────────────────────────────────────────────────────

const reviewSchema = new Schema(
  {
    comment: {
      type: String,
      required: [true, "Review comment is required."],
      trim: true,
      maxlength: [1000, "Review cannot exceed 1000 characters."],
    },

    rating: {
      type: Number,
      required: [true, "Rating is required."],
      min: [1, "Rating must be at least 1."],
      max: [5, "Rating cannot exceed 5."],
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number.",
      },
    },

    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "A review must have an author."],
    },
  },
  {
    timestamps: true, // replaces manual createdAt — adds both createdAt and updatedAt
  }
);

// ─── Export ───────────────────────────────────────────────────────────────────

module.exports = mongoose.model("Review", reviewSchema);