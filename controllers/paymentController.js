// controllers/paymentController.js

const Razorpay = require("razorpay");
const Stripe   = require("stripe");
const crypto   = require("crypto");
const User     = require("../models/user");
const Listing  = require("../models/listing");
const Booking  = require("../models/booking");

// ── Initialise gateways
const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PREMIUM_PRICE    = parseInt(process.env.PREMIUM_PRICE) || 99900; // paise
const PREMIUM_PRICE_RS = PREMIUM_PRICE / 100;

// ─────────────────────────────────────────────
//  Premium page
// ─────────────────────────────────────────────

module.exports.renderPremiumPage = (req, res) => {
  res.render("premium/index", {
    razorpayKeyId:      process.env.RAZORPAY_KEY_ID,
    stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    premiumPrice:       PREMIUM_PRICE_RS,
    page:               "premium",
  });
};

// ─────────────────────────────────────────────
//  Razorpay — create order
// ─────────────────────────────────────────────

module.exports.createRazorpayOrder = async (req, res) => {
  const { type, listingId, nights } = req.body;

  let amount = PREMIUM_PRICE; // default: premium

  if (type === "booking") {
    const listing = await Listing.findById(listingId).lean();
    if (!listing) return res.status(404).json({ error: "Listing not found." });
    amount = listing.price * parseInt(nights) * 100; // convert to paise
  }

  const order = await razorpay.orders.create({
    amount,
    currency: "INR",
    receipt:  `wl_${Date.now()}`,
    notes:    { type, userId: req.user._id.toString() },
  });

  res.json({ success: true, order, keyId: process.env.RAZORPAY_KEY_ID });
};

// ─────────────────────────────────────────────
//  Razorpay — verify payment
// ─────────────────────────────────────────────

module.exports.verifyRazorpayPayment = async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    type,
    listingId,
    checkIn,
    checkOut,
    guests,
    nights,
  } = req.body;

  // Verify signature
  const body      = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expected  = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");

  if (expected !== razorpay_signature) {
    req.flash("error", "Payment verification failed. Please contact support.");
    return res.redirect("/listings");
  }

  const user = await User.findById(req.user._id);

  // Record payment
  user.payments.push({
    type,
    amount:    type === "premium" ? PREMIUM_PRICE_RS : null,
    currency:  "INR",
    gateway:   "razorpay",
    paymentId: razorpay_payment_id,
    orderId:   razorpay_order_id,
    status:    "success",
  });

  if (type === "premium") {
    // Activate premium for 30 days
    user.isPremium        = true;
    user.premiumExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await user.save();

    req.flash("success", "🎉 Welcome to WanderLust Premium!");
    return res.redirect("/listings");
  }

  if (type === "booking") {
    await user.save();

    // Create the booking
    const listing = await Listing.findById(listingId).lean();
    const newBooking = new Booking({
      user:    req.user._id,
      listing: listingId,
      checkIn,
      checkOut,
      guests,
      payment: {
        gateway:   "razorpay",
        paymentId: razorpay_payment_id,
        orderId:   razorpay_order_id,
        amount:    listing.price * parseInt(nights),
        status:    "paid",
      },
    });

    await newBooking.save();
    req.flash("success", "🎉 Booking confirmed! Payment received.");
    return res.redirect(`/listings/${listingId}`);
  }
};

// ─────────────────────────────────────────────
//  Stripe — create checkout session
// ─────────────────────────────────────────────

module.exports.createStripeSession = async (req, res) => {
  const { type, listingId, nights, checkIn, checkOut, guests } = req.body;

  let lineItems;
  let metadata = { type, userId: req.user._id.toString() };

  if (type === "premium") {
    lineItems = [{
      price_data: {
        currency:     "inr",
        product_data: { name: "WanderLust Premium", description: "1 month premium membership" },
        unit_amount:  PREMIUM_PRICE,
      },
      quantity: 1,
    }];
  } else {
    const listing = await Listing.findById(listingId).lean();
    if (!listing) return res.status(404).json({ error: "Listing not found." });

    const totalAmount = listing.price * parseInt(nights) * 100;
    lineItems = [{
      price_data: {
        currency:     "inr",
        product_data: {
          name:        `${listing.title}`,
          description: `${nights} nights in ${listing.location}`,
        },
        unit_amount: totalAmount,
      },
      quantity: 1,
    }];

    metadata = { ...metadata, listingId, nights, checkIn, checkOut, guests };
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items:           lineItems,
    mode:                 "payment",
    success_url:          `${req.protocol}://${req.get("host")}/payment/stripe/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url:           `${req.protocol}://${req.get("host")}/payment/stripe/cancel`,
    metadata,
  });

  res.json({ success: true, url: session.url });
};

// ─────────────────────────────────────────────
//  Stripe — handle success redirect
// ─────────────────────────────────────────────

module.exports.stripeSuccess = async (req, res) => {
  const { session_id } = req.query;

  const session = await stripe.checkout.sessions.retrieve(session_id);

  if (session.payment_status !== "paid") {
    req.flash("error", "Payment was not completed.");
    return res.redirect("/listings");
  }

  const { type, userId, listingId, nights, checkIn, checkOut, guests } = session.metadata;
  const user = await User.findById(userId);

  user.payments.push({
    type,
    amount:    session.amount_total / 100,
    currency:  session.currency.toUpperCase(),
    gateway:   "stripe",
    paymentId: session.payment_intent,
    orderId:   session.id,
    status:    "success",
  });

  if (type === "premium") {
    user.isPremium        = true;
    user.premiumExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await user.save();

    req.flash("success", "🎉 Welcome to WanderLust Premium!");
    return res.redirect("/listings");
  }

  if (type === "booking") {
    await user.save();

    const newBooking = new Booking({
      user:    userId,
      listing: listingId,
      checkIn,
      checkOut,
      guests,
      payment: {
        gateway:   "stripe",
        paymentId: session.payment_intent,
        orderId:   session.id,
        amount:    session.amount_total / 100,
        status:    "paid",
      },
    });

    await newBooking.save();
    req.flash("success", "🎉 Booking confirmed! Payment received.");
    return res.redirect(`/listings/${listingId}`);
  }
};

module.exports.stripeCancel = (req, res) => {
  req.flash("error", "Payment was cancelled.");
  res.redirect("/listings");
};