// models/user.js

const mongoose              = require("mongoose");
const { Schema }            = mongoose;
const passportLocalMongoose = require("passport-local-mongoose").default;

// ─────────────────────────────────────────────
//  Schema
// ─────────────────────────────────────────────

const userSchema = new Schema(
  {
    email: {
      type:      String,
      required:  [true, "Email is required."],
      unique:    true,
      lowercase: true,
      trim:      true,
      match: [
        /^[\w.-]+@[\w.-]+\.\w{2,}$/,
        "Please provide a valid email address.",
      ],
    },

    avatar: {
      url: {
        type:    String,
        default: "https://res.cloudinary.com/demo/image/upload/v1/samples/people/smiling-man",
      },
      filename: {
        type:    String,
        default: "default-avatar",
      },
    },

    // ── Premium membership
    isPremium: {
      type:    Boolean,
      default: false,
    },

    premiumExpiresAt: {
      type:    Date,
      default: null,
    },

    // ── AI usage tracking (resets daily)
    aiUsageCount: {
      type:    Number,
      default: 0,
    },

    aiUsageDate: {
      type:    Date,
      default: null,
    },

    // ── Payment history
    payments: [
      {
        type:      String, // "booking" | "premium"
        amount:    Number,
        currency:  String,
        gateway:   String, // "razorpay" | "stripe"
        paymentId: String,
        orderId:   String,
        status:    String, // "success" | "failed"
        createdAt: { type: Date, default: Date.now },
      },
    ],

    // passport-local-mongoose automatically adds:
    //   • username  (String, unique, required)
    //   • hash      (derived from password — never stored as plain text)
    //   • salt      (random value used in hashing)
  },
  {
    timestamps: true,
  }
);

// ─────────────────────────────────────────────
//  Plugin
// ─────────────────────────────────────────────

userSchema.plugin(passportLocalMongoose);

// ─────────────────────────────────────────────
//  Export
// ─────────────────────────────────────────────

module.exports = mongoose.model("User", userSchema);
