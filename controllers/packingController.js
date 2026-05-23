// controllers/packingController.js

const Groq = require("groq-sdk");
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ─────────────────────────────────────────────
//  Packing List
// ─────────────────────────────────────────────

module.exports.generatePackingList = async (req, res) => {
  const { title, location, country, category, description } = req.body;

  if (!location || !country) {
    return res.status(400).json({ error: "Location and country are required." });
  }

  const prompt = `
You are a helpful travel assistant for WanderLust, a travel booking platform.

A traveller is visiting the following listing:
- Title:       ${title}
- Location:    ${location}, ${country}
- Category:    ${category || "general"}
- Description: ${description || "No description provided."}

Generate a personalised, practical packing list for this specific trip.

Return ONLY valid JSON with this exact structure, no markdown, no code blocks, no extra text:
{
  "destination": "Location name",
  "season_tip": "One sentence about current season/weather to expect",
  "categories": [
    {
      "name": "Category name",
      "icon": "a single relevant emoji",
      "items": ["item 1", "item 2", "item 3"]
    }
  ],
  "pro_tip": "One smart local travel tip specific to this destination"
}

Rules:
- Include 5 to 7 categories
- Each category 4 to 7 items
- Items specific to destination and listing type
- Item names max 3 words
- Return ONLY the JSON object, nothing else
`;

  try {
    const completion = await groq.chat.completions.create({
      model:       "llama-3.3-70b-versatile",
      messages:    [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const raw   = completion.choices[0].message.content.trim();
    const clean = raw.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();
    const data  = JSON.parse(clean);

    res.json({ success: true, packingList: data });

  } catch (err) {
    console.error("Packing list generation failed:", err.message);
    if (err instanceof SyntaxError) {
      return res.status(500).json({ error: "AI returned unexpected format. Please try again." });
    }
    res.status(500).json({ error: "Could not generate packing list. Please try again." });
  }
};

// ─────────────────────────────────────────────
//  Local Guide
// ─────────────────────────────────────────────

module.exports.generateLocalGuide = async (req, res) => {
  const { title, location, country, category, description } = req.body;

  if (!location || !country) {
    return res.status(400).json({ error: "Location and country are required." });
  }

  const prompt = `
You are a knowledgeable local travel expert for WanderLust, a travel booking platform.

A traveller is staying at this listing:
- Title:       ${title}
- Location:    ${location}, ${country}
- Category:    ${category || "general"}
- Description: ${description || "No description provided."}

Generate a practical and exciting local area guide for this destination.

Return ONLY valid JSON with this exact structure, no markdown, no code blocks, no extra text:
{
  "area": "Neighbourhood or area name",
  "tagline": "One exciting sentence describing the vibe of this area",
  "sections": [
    {
      "name": "Section name",
      "icon": "a single relevant emoji",
      "items": [
        {
          "name": "Place or tip name",
          "detail": "One sentence description"
        }
      ]
    }
  ],
  "avoid": "One honest thing travellers should watch out for or avoid",
  "best_time": "Best time of day or season to explore this area"
}

Rules:
- Include exactly 5 sections: Food and Drinks, Must-See Spots, Getting Around, Hidden Gems, Local Tips
- Each section should have 3 to 4 items
- Make everything specific to ${location}, ${country}
- Keep item names short and punchy
- detail should be one sentence max
- Return ONLY the JSON object, nothing else
`;

  try {
    const completion = await groq.chat.completions.create({
      model:       "llama-3.3-70b-versatile",
      messages:    [{ role: "user", content: prompt }],
      temperature: 0.8,
    });

    const raw   = completion.choices[0].message.content.trim();
    const clean = raw.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();
    const data  = JSON.parse(clean);

    res.json({ success: true, localGuide: data });

  } catch (err) {
    console.error("Local guide generation failed:", err.message);
    if (err instanceof SyntaxError) {
      return res.status(500).json({ error: "AI returned unexpected format. Please try again." });
    }
    res.status(500).json({ error: "Could not generate local guide. Please try again." });
  }
};

// ─────────────────────────────────────────────
//  Description Generator
// ─────────────────────────────────────────────

module.exports.generateDescription = async (req, res) => {
  const { title, location, country, price, category } = req.body;

  if (!title || !location || !country) {
    return res.status(400).json({ error: "Title, location and country are required." });
  }

  const prompt = `
You are a professional copywriter for WanderLust, a premium travel booking platform.

Write a compelling, warm, and vivid listing description for this property:
- Title:    ${title}
- Location: ${location}, ${country}
- Price:    ₹${price || "N/A"} per night
- Category: ${category || "general"}

Rules:
- Write exactly 3 paragraphs
- Paragraph 1: Paint a vivid picture of the property and its atmosphere (2-3 sentences)
- Paragraph 2: Highlight the location, nearby attractions, and experiences (2-3 sentences)
- Paragraph 3: End with a warm invitation that makes the reader want to book (1-2 sentences)
- Tone: warm, inviting, descriptive — like a luxury travel magazine
- Do NOT use generic phrases like "perfect getaway" or "home away from home"
- Make it specific to ${location}, ${country}
- Total length: 80 to 120 words
- Return ONLY the description text, no headings, no JSON, no extra text
`;

  try {
    const completion = await groq.chat.completions.create({
      model:       "llama-3.3-70b-versatile",
      messages:    [{ role: "user", content: prompt }],
      temperature: 0.9,
    });

    const description = completion.choices[0].message.content
      .trim()
      .replace(/\n{3,}/g, "\n\n");

    res.json({ success: true, description });

  } catch (err) {
    console.error("Description generation failed:", err.message);
    res.status(500).json({ error: "Could not generate description. Please try again." });
  }
}; 


// Add at the bottom of controllers/packingController.js

module.exports.generateBudgetEstimate = async (req, res) => {
  const { title, location, country, price, nights, guests, category } = req.body;

  if (!location || !country || !nights || !guests || !price) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const totalAccommodation = parseFloat(price) * parseInt(nights);

  const prompt = `
You are a travel budget expert for WanderLust, a travel booking platform.

A traveller is planning a trip to this listing:
- Title:          ${title}
- Location:       ${location}, ${country}
- Category:       ${category || "general"}
- Price per night: ₹${price}
- Nights:         ${nights}
- Guests:         ${guests}
- Accommodation total: ₹${totalAccommodation}

Generate a realistic, detailed trip budget estimate in Indian Rupees (₹).

Return ONLY valid JSON with this exact structure, no markdown, no code blocks, no extra text:
{
  "destination": "${location}, ${country}",
  "nights": ${nights},
  "guests": ${guests},
  "items": [
    {
      "category": "Accommodation",
      "icon": "🏠",
      "amount": ${totalAccommodation},
      "note": "₹${price}/night × ${nights} nights",
      "fixed": true
    },
    {
      "category": "Flights",
      "icon": "✈️",
      "amount": 0,
      "note": "Estimated from major Indian city",
      "fixed": false
    },
    {
      "category": "Food & Drinks",
      "icon": "🍽️",
      "amount": 0,
      "note": "3 meals/day per person",
      "fixed": false
    },
    {
      "category": "Local Transport",
      "icon": "🚗",
      "amount": 0,
      "note": "Cabs, autos, rentals",
      "fixed": false
    },
    {
      "category": "Activities & Sightseeing",
      "icon": "🎭",
      "amount": 0,
      "note": "Top local experiences",
      "fixed": false
    },
    {
      "category": "Shopping & Misc",
      "icon": "🛍️",
      "amount": 0,
      "note": "Souvenirs, tips, incidentals",
      "fixed": false
    }
  ],
  "tips": [
    "One money-saving tip specific to ${location}",
    "One best-value experience in ${location}",
    "One thing to budget extra for in ${location}"
  ],
  "budget_level": "budget|mid-range|luxury"
}

Rules:
- Accommodation amount is FIXED at ₹${totalAccommodation} — do not change it
- All other amounts must be realistic for ${location}, ${country} for ${nights} nights and ${guests} guests
- Flights should be realistic round-trip economy from a major Indian city
- Food should reflect local price levels (street food vs restaurant)
- All amounts in Indian Rupees as plain numbers (no symbols)
- budget_level: "budget" if total under ₹15000, "mid-range" if ₹15000-₹60000, "luxury" if above
- Return ONLY the JSON object, nothing else
`;

  try {
    const completion = await groq.chat.completions.create({
      model:       "llama-3.3-70b-versatile",
      messages:    [{ role: "user", content: prompt }],
      temperature: 0.5,
    });

    const raw   = completion.choices[0].message.content.trim();
    const clean = raw.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();
    const data  = JSON.parse(clean);

    // Always enforce the correct accommodation amount server-side
    const accommodationItem = data.items.find(i => i.category === "Accommodation");
    if (accommodationItem) accommodationItem.amount = totalAccommodation;

    // Calculate total
    data.total = data.items.reduce((sum, item) => sum + item.amount, 0);
    data.perPerson = Math.round(data.total / parseInt(guests));

    res.json({ success: true, budget: data });

  } catch (err) {
    console.error("Budget estimation failed:", err.message);
    if (err instanceof SyntaxError) {
      return res.status(500).json({ error: "AI returned unexpected format. Please try again." });
    }
    res.status(500).json({ error: "Could not generate budget estimate. Please try again." });
  }
};