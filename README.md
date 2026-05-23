# WanderLust

A full-stack travel platform where travelers explore destinations, book stays, and connect with hosts — built with Node.js, Express, MongoDB, and EJS. Features real-time AI assistance, payment integration, and an interactive map experience.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20Site-1a6b72?style=flat-square)](https://your-live-demo-link.com)
[![License](https://img.shields.io/badge/License-MIT-5eb0b8?style=flat-square)](LICENSE)
[![Node](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)

---

## Overview

WanderLust is a full-stack accommodation platform inspired by Airbnb. Hosts can list properties with photos, pricing, and location. Travelers can browse listings, save favourites to a wishlist, leave reviews, and book stays. The platform features an AI concierge, packing list generator, local area guide, trip budget estimator, and real payment processing — all within a clean, responsive interface.

---

## Features

| Feature | Description |
|---|---|
| Listings | Create, view, edit, and delete property listings with Cloudinary image uploads |
| Wishlist | Save and manage favourite listings with live heart-toggle UI |
| Bookings | Date-based booking with guest count, 30-night cap, and payment integration |
| Auth | Signup, login, and session management via Passport.js Local Strategy |
| Reviews | Star-rated reviews scoped to each listing, editable by their author |
| Map | Interactive Leaflet map with OpenStreetMap on every listing detail page |
| Search & Sort | Filter listings by title, location, country — sort by price asc/desc |
| Payments | Razorpay (UPI/Cards/NetBanking) + Stripe (International) for bookings and premium |
| Premium Membership | ₹999/month — unlimited AI, priority listings, exclusive stays |
| AI Packing List | Personalised packing checklist generated per destination |
| AI Local Guide | Food, spots, hidden gems, and local tips per listing location |
| AI Budget Estimator | Full trip cost breakdown including flights, food, transport, activities |
| AI Description Generator | Writes polished listing descriptions from title, location, and price |
| Wanda AI Concierge | Site-wide floating chatbot — knows all listings, answers travel questions |
| Responsive | Mobile-first layout with smooth scroll-reveal animations and mobile drawer nav |

---

## Tech Stack

**Backend**
- Node.js + Express.js — server and routing
- MongoDB + Mongoose — database and ODM
- Passport.js — session-based local authentication
- Joi — server-side schema validation
- connect-mongo — MongoDB-backed session store
- Cloudinary — image upload, storage, and optimisation
- Razorpay — Indian payment gateway (UPI, Cards, NetBanking)
- Stripe — international payment gateway
- Groq (Llama 3.3) — AI features via free API

**Frontend**
- EJS + ejs-mate — templating with shared layouts
- Custom CSS — design system built on CSS variables (no Bootstrap dependency)
- Vanilla JS — wishlist toggle, AI modals, chatbot, map init, form validation

**Services**
- Leaflet + OpenStreetMap — interactive listing maps
- Photon (Komoot) — geocoding for listing coordinates
- dotenv — environment variable management
- MongoDB Atlas — managed cloud database

---

## AI Features

| Feature | Trigger | Powered By |
|---|---|---|
| Packing List | "What to Pack?" button on listing page | Groq Llama 3.3 |
| Local Guide | "Explore Nearby" button on listing page | Groq Llama 3.3 |
| Budget Estimator | "Trip Budget" button on listing page | Groq Llama 3.3 |
| Description Generator | "Generate with AI" in new/edit listing form | Groq Llama 3.3 |
| Wanda Concierge | Floating chat button on every page | Groq Llama 3.3 |

Free users get **3 AI requests per day**. Premium members get **unlimited access**.

---

## Project Structure

wanderlust/
├── controllers/
│   ├── listingController.js
│   ├── reviewController.js
│   ├── bookingController.js
│   ├── userController.js
│   ├── packingController.js   # All AI features
│   ├── chatController.js      # Wanda AI concierge
│   └── paymentController.js   # Razorpay + Stripe
├── models/
│   ├── listing.js
│   ├── review.js
│   ├── booking.js
│   ├── user.js                # Premium + payment fields
│   └── wishlist.js
├── routes/
│   ├── listingsRoute.js
│   ├── reviewRoute.js
│   ├── bookingRoute.js
│   ├── userRoute.js
│   ├── wishlistRoute.js
│   ├── packingRoute.js        # AI endpoints
│   ├── chatRoute.js           # Chatbot endpoint
│   └── paymentRoute.js        # Payment endpoints
├── views/
│   ├── layouts/boilerplate.ejs
│   ├── listings/              # index, show, new, edit
│   ├── booking/               # bookings list
│   ├── users/                 # login, signup
│   ├── premium/               # premium upgrade page
│   ├── wishlist/
│   └── includes/              # navbar, flash, footer
├── public/
│   ├── css/                   # style.css, rating.css
│   └── js/                    # app.js, map.js, formValidation.js
├── utils/
│   ├── ExpressError.js
│   ├── wrapAsync.js
│   └── geoLocation.js         # Photon geocoding
├── config/
│   └── cloudinary.js
├── middleware.js              # Auth, validation, AI limit
├── schema.js                  # Joi schemas
├── app.js                     # Express entry point
└── .env                       # Environment variables

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- MongoDB Atlas account
- Cloudinary account
- Groq account (free API key)
- Razorpay account (free test keys)
- Stripe account (free test keys)

### 1. Clone the repository

```bash
git clone https://github.com/pradnyajadhav15/WanderLust.git
cd WanderLust
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
# Database
ATLASDB_URL=mongodb+srv://<user>:<password>@cluster.mongodb.net/wanderlust

# Session
SESSION_SECRET=your_strong_session_secret

# Cloudinary
CLOUD_NAME=your_cloud_name
CLOUD_API_KEY=your_api_key
CLOUD_API_SECRET=your_api_secret

# AI
GROQ_API_KEY=your_groq_api_key

# Razorpay
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key

# Payment config
PAYMENT_CURRENCY=INR
PREMIUM_PRICE=99900
```

### 4. Run the development server

```bash
node app.js
```

Visit `http://localhost:8080` in your browser.

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `ATLASDB_URL` | Yes | MongoDB Atlas connection string |
| `SESSION_SECRET` | Yes | Secret used to sign session cookies |
| `CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUD_API_KEY` | Yes | Cloudinary API key |
| `CLOUD_API_SECRET` | Yes | Cloudinary API secret |
| `GROQ_API_KEY` | Yes | Groq API key for AI features |
| `RAZORPAY_KEY_ID` | Yes | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | Yes | Razorpay key secret |
| `STRIPE_SECRET_KEY` | Yes | Stripe secret key |
| `STRIPE_PUBLISHABLE_KEY` | Yes | Stripe publishable key |
| `PREMIUM_PRICE` | No | Premium price in paise (default: 99900) |
| `PORT` | No | Server port (default: 8080) |

---

## API Routes

**Listings**

| Method | Route | Description |
|---|---|---|
| `GET` | `/listings` | Browse all listings |
| `GET` | `/listings/new` | New listing form |
| `POST` | `/listings` | Create a listing |
| `GET` | `/listings/:id` | View a listing |
| `GET` | `/listings/:id/edit` | Edit form |
| `PUT` | `/listings/:id` | Update a listing |
| `DELETE` | `/listings/:id` | Delete a listing |

**Reviews**

| Method | Route | Description |
|---|---|---|
| `POST` | `/listings/:id/review` | Add a review |
| `DELETE` | `/listings/:id/review/:reviewId` | Delete a review |

**Bookings**

| Method | Route | Description |
|---|---|---|
| `POST` | `/bookings` | Create a booking |
| `GET` | `/bookings` | View user bookings |
| `DELETE` | `/bookings/:id` | Cancel a booking |

**Auth**

| Method | Route | Description |
|---|---|---|
| `GET` | `/signup` | Signup form |
| `POST` | `/signup` | Register a new user |
| `GET` | `/login` | Login form |
| `POST` | `/login` | Authenticate user |
| `GET` | `/logout` | Log out |

**Wishlist**

| Method | Route | Description |
|---|---|---|
| `POST` | `/wishlist/add` | Toggle a listing in wishlist |
| `GET` | `/wishlist` | View wishlist |

**AI Features**

| Method | Route | Auth | Description |
|---|---|---|---|
| `POST` | `/packing/generate` | Required | Generate packing list |
| `POST` | `/packing/local-guide` | Required | Generate local guide |
| `POST` | `/packing/budget` | Required | Generate budget estimate |
| `POST` | `/packing/description` | Required | Generate listing description |
| `POST` | `/chat/message` | Optional | Chat with Wanda concierge |

**Payments**

| Method | Route | Description |
|---|---|---|
| `GET` | `/payment/premium` | Premium upgrade page |
| `POST` | `/payment/razorpay/order` | Create Razorpay order |
| `POST` | `/payment/razorpay/verify` | Verify Razorpay payment |
| `POST` | `/payment/stripe/session` | Create Stripe session |
| `GET` | `/payment/stripe/success` | Stripe success redirect |
| `GET` | `/payment/stripe/cancel` | Stripe cancel redirect |

---

## Screenshots

> Add screenshots or a screen recording GIF here.

---

## Contributing

Contributions are welcome. Please open an issue first to discuss what you'd like to change, then submit a pull request against the `main` branch.

---

## License

This project is licensed under the [MIT License](LICENSE).

---

## Author

**Pradnya Jadhav**
[GitHub](https://github.com/pradnyajadhav15) · [LinkedIn](https://linkedin.com/in/pradnya-jadhav-173199348)