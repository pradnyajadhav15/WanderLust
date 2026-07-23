// controllers/userController.js
const User = require("../models/user");

// ─── Signup ───────────────────────────────────────────────────────────────────

module.exports.signupRender = (_req, res) => {
  res.render("users/signup", { page: "signup" });
};

module.exports.signup = async (req, res, next) => {
  try {
    console.log("========== SIGNUP ==========");
    console.log("BODY:", req.body);

    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      console.log("Missing fields");
      req.flash("error", "All fields are required.");
      return res.redirect("/signup");
    }

    const existingUser = await User.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      console.log("User already exists");
      req.flash("error", "Username or email already exists.");
      return res.redirect("/signup");
    }

    const newUser = new User({
      username,
      email
    });

    const registeredUser = await User.register(newUser, password);

    console.log("REGISTERED:", registeredUser.username);

    req.login(registeredUser, (err) => {
      if (err) {
        console.log("LOGIN ERROR:", err);
        return next(err);
      }

      console.log("AUTO LOGIN SUCCESS");

      req.flash("success", "Welcome to WanderLust!");
      return res.redirect("/");
    });

  } catch (err) {
    console.log("SIGNUP ERROR:", err);
    console.error(err); req.flash("error", err.message);
    return res.redirect("/signup");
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

