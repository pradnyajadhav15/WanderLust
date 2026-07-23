// index.js

"use strict";

if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

// ── Core dependencies
const path       = require("path");
const express    = require("express");
const mongoose   = require("mongoose");
const ejsMate    = require("ejs-mate");

// ── Middleware
const methodOverride = require("method-override");
const session        = require("express-session");
const MongoStore     = require("connect-mongo");
const flash          = require("connect-flash");
const passport       = require("passport");
const LocalStrategy  = require("passport-local");

// ── Internal
const User         = require("./models/user.js");
const ExpressError = require("./utils/ExpressError.js");

// ── Routes
const listingsRoute = require("./routes/listingsRoute.js");
const reviewRoute   = require("./routes/reviewRoute.js");
const userRoute     = require("./routes/userRoute.js");
const bookingRoutes = require("./routes/bookingRoute.js");
const wishlistRoute = require("./routes/wishlistRoute.js");
const packingRoute  = require("./routes/packingRoute.js");
const chatRoute     = require("./routes/chatRoute.js");
const paymentRoute  = require("./routes/paymentRoute.js");


// ─────────────────────────────────────────────
//  Startup validation
// ─────────────────────────────────────────────
const REQUIRED_ENV = ["ATLASDB_URL", "SESSION_SECRET"];

for (const key of REQUIRED_ENV) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const { ATLASDB_URL, SESSION_SECRET, PORT = 8080 } = process.env;

// // ─────────────────────────────────────────────
// //  Database
// // ─────────────────────────────────────────────
// const connectDB = async () => {
//   try {
//     await mongoose.connect(ATLASDB_URL);
//     console.log("✅ MongoDB connected");
//   } catch (err) {
//     console.error("❌ MongoDB connection failed:", err.message);
//     process.exit(1);
//   }
// };



// ─────────────────────────────────────────────
//  Database
// ─────────────────────────────────────────────
const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await mongoose.connect(ATLASDB_URL, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("✅ MongoDB connected");

    mongoose.connection.on("connected", () => {
      console.log("🟢 Mongo Connected");
    });

    mongoose.connection.on("error", (err) => {
      console.error("🔴 Mongo Error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("🟡 Mongo Disconnected");
    });

  } catch (err) {
    console.error("❌ MongoDB connection failed:");
    console.error(err);
    process.exit(1);
  }
};

// ─────────────────────────────────────────────
//  Session store
// ─────────────────────────────────────────────
const store = MongoStore.create({
  mongoUrl:   ATLASDB_URL,
  touchAfter: 24 * 3600,
});

store.on("error", (err) => console.error("❌ MongoStore error:", err));

// ─────────────────────────────────────────────
//  App factory
// ─────────────────────────────────────────────
const createApp = () => {
  const app = express();

  // ── View engine
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "views"));
  app.engine("ejs", ejsMate);

  // ── Request parsing & static assets
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(methodOverride("_method"));
  app.use(express.static(path.join(__dirname, "public")));

  // ── Silence favicon & Chrome DevTools probe requests
  app.get("/favicon.ico", (_req, res) => res.status(204).end());
  app.get("/.well-known/*", (_req, res) => res.status(204).end());

  // ── Session
  app.use(
    session({
      store,
      secret:            SESSION_SECRET,
      resave:            false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure:   process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge:   7 * 24 * 60 * 60 * 1000,
      },
    })
  );

  // ── Flash
  app.use(flash());

  // ── Passport
  app.use(passport.initialize());
  app.use(passport.session());
  passport.use(new LocalStrategy(User.authenticate()));
  passport.serializeUser(User.serializeUser());
  passport.deserializeUser(User.deserializeUser());

  // ── Global template locals
  app.use((req, res, next) => {
    res.locals.success        = req.flash("success");
    res.locals.error          = req.flash("error");
    res.locals.currUser       = req.user ?? null;
    res.locals.page           = "";
    res.locals.openWeatherKey = process.env.OPENWEATHER_API_KEY || "";
    next();
  });

  // ─────────────────────────────────────────
  //  Routes
  // ─────────────────────────────────────────
  app.get("/", (req, res) => {
    res.locals.page = "home";
    res.render("Home");
  });

  app.get("/contactUs", (_req, res) => res.render("Contact"));

  app.post("/contactUs", (req, res) => {
    req.flash("success", "Thanks for reaching out! We'll get back to you shortly.");
    res.redirect("/listings");
  });

  app.use("/listings",            listingsRoute);
  app.use("/listings/:id/review", reviewRoute);
  app.use("/",                    userRoute);
  app.use("/wishlist",            wishlistRoute);
  app.use("/bookings",            bookingRoutes);
  app.use("/packing",             packingRoute);
  app.use("/chat",                chatRoute);
  app.use("/payment",             paymentRoute);

  // ─────────────────────────────────────────
  //  Silence missing static asset 404s
  //  Prevents missing images from hitting the
  //  error renderer and spamming the console
  // ─────────────────────────────────────────
  app.use((req, res, next) => {
    const isAsset = /\.(jpg|jpeg|png|gif|webp|svg|ico|css|js|woff|woff2|ttf|map)$/i.test(req.path);
    if (isAsset) return res.status(404).end();
    next();
  });

  // ─────────────────────────────────────────
  //  404 catch-all
  // ─────────────────────────────────────────
  app.all("*", (req, _res, next) => {
    next(new ExpressError(404, `Page not found: ${req.originalUrl}`));
  });

  // ─────────────────────────────────────────
  //  Global error handler
  // ─────────────────────────────────────────
  app.use((err, _req, res, _next) => {
    const { statusCode = 500, message = "Something went wrong!" } = err;
    if (statusCode === 500) console.error("❌ Server error:", err);
    res.status(statusCode).render("Error", { statusCode, message });
  });

  return app;
};

// ─────────────────────────────────────────────
//  Bootstrap
// ─────────────────────────────────────────────
const start = async () => {
  await connectDB();
  const app = createApp();
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
};

start();