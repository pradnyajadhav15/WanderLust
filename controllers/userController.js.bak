// controllers/userController.js
const User = require("../models/user");

// ─── Signup ───────────────────────────────────────────────────────────────────

module.exports.signupRender = (_req, res) => {
  res.render("users/signup", { page: "signup" });
};

module.exports.signup = async (req, res, next) => {
  const { username, email, password } = req.body;

  // Guard: all fields must be present
  if (!username || !email || !password) {
    req.flash("error", "All fields are required.");
    return res.redirect("/signup");
  }

  try {
    const newUser = new User({ username, email });

    // passport-local-mongoose handles password hashing + salt via .register()
    const registeredUser = await User.register(newUser, password);

    // Auto-login after signup using Passport's req.login()
    req.login(registeredUser, (err) => {
      if (err) return next(err);
      req.flash("success", "Welcome to WanderLust!");
      res.redirect("/");
    });
  } catch (err) {
    // Catches duplicate username/email errors thrown by passport-local-mongoose
    req.flash("error", err.message);
    res.redirect("/signup");
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────

module.exports.loginRender = (_req, res) => {
  res.render("users/login", { page: "login" });
};

// module.exports.login = (_req, res) => {
//   // Passport clears req.session after authentication, so we save redirectUrl
//   // into res.locals via middleware (saveRedirectUrl) before Passport runs.
//   // If the user landed directly on /login with no prior route, fall back to "/".
//   const redirectUrl = res.locals.redirectUrl || "/";

//   req.flash("success", "Welcome back to WanderLust!");
//   res.redirect(redirectUrl);
// };


module.exports.login = (req, res) => {
  const redirectUrl = res.locals.redirectUrl || "/";
  req.flash("success", "Welcome back to WanderLust!");
  res.redirect(redirectUrl);
};
// ─── Logout ───────────────────────────────────────────────────────────────────

module.exports.logout = (req, res, next) => {
  // Passport's req.logout() is async — always handle the callback error
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "You have been logged out.");
    res.redirect("/");
  });
};