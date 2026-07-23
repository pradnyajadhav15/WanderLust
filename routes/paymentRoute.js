// routes/paymentRoute.js

const express           = require("express");
const router            = express.Router();
const { isLoggedIn }    = require("../middlewares");
const paymentController = require("../controllers/paymentController");

// ── Premium page
router.get("/premium", paymentController.renderPremiumPage);

// ── Razorpay
router.post("/razorpay/order",  isLoggedIn, paymentController.createRazorpayOrder);
router.post("/razorpay/verify", isLoggedIn, paymentController.verifyRazorpayPayment);

// ── Stripe
router.post("/stripe/session",  isLoggedIn, paymentController.createStripeSession);
router.get("/stripe/success",   isLoggedIn, paymentController.stripeSuccess);
router.get("/stripe/cancel",    paymentController.stripeCancel);

module.exports = router;
