// routes/userRouter.js
const express = require("express");
const router = express.Router();
const passport = require("passport");

const userController = require("../controllers/userController");
const wrapAsync = require("../utils/wrapAsync");
const { saveRedirectUrl, isLoggedIn } = require("../middlewares");

// ─── User Routes ──────────────────────────────────────────────────────────────
//
//  GET  /signup  → render signup form
//  POST /signup  → register new user
//  GET  /login   → render login form
//  POST /login   → authenticate + redirect
//  POST /logout  → end session + redirect
//
// ─────────────────────────────────────────────────────────────────────────────

// ─── Signup ───────────────────────────────────────────────────────────────────

router
  .route("/signup")
  .get(userController.signupRender)
  .post(wrapAsync(userController.signup));

// ─── Login ────────────────────────────────────────────────────────────────────

router
  .route("/login")
  .get(userController.loginRender)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,    // uses connect-flash to show Passport's error message
    }),
    userController.login
  );

// ─── Logout ───────────────────────────────────────────────────────────────────

// POST is semantically correct for logout — it performs a state-changing action.
// GET /logout would allow CSRF attacks (e.g. a malicious <img src="/logout">).
router.post("/logout", isLoggedIn, userController.logout);

module.exports = router;
