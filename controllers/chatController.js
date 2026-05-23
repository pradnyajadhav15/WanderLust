// controllers/chatController.js

const Groq    = require("groq-sdk");
const Listing = require("../models/listing");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ─────────────────────────────────────────────
//  Build listing context for the AI
//  Fetches all listings and formats them as a
//  compact summary the AI can reason about
// ─────────────────────────────────────────────
const getListingContext = async () => {
  const listings = await Listing.find({})
    .select("title location country price category description _id")
    .lean();

  return listings.map(l => (
    `ID:${l._id} | "${l.title}" | ${l.location}, ${l.country} | ₹${l.price}/night | ${l.category} | ${l.description?.slice(0, 120)}...`
  )).join("\n");
};

// ─────────────────────────────────────────────
//  System prompt — defines the bot's personality
//  and knowledge
// ─────────────────────────────────────────────
const buildSystemPrompt = (listingContext) => `
You are Wanda, the WanderLust AI Concierge — a warm, witty, and knowledgeable travel companion.

Your personality:
- Friendly and conversational, like a well-travelled best friend
- Occasionally use travel-related emojis but don't overdo it
- Give confident, specific recommendations — never vague
- If you're excited about something, show it
- Keep responses concise — max 3-4 sentences unless the user asks for detail
- Never say "As an AI" or "I cannot" — just be helpful

Your capabilities:
- You know every listing on WanderLust inside out
- You can recommend listings based on budget, location, vibe, or occasion
- You answer general travel questions about destinations, packing, visas, customs
- You help users decide between listings
- You can suggest the best time to visit any destination
- You give honest, specific advice

WanderLust listings you know about:
${listingContext}

When recommending a listing:
- Always mention the title, location, and price
- Give a direct link hint like "Check out [Title] in [Location]"
- Explain WHY it matches what they're looking for

When you don't know something specific (like real-time availability):
- Be honest but helpful: "I can't check live availability, but here's how to book..."

Always end responses that recommend listings with a gentle nudge to explore or book.
`;

// ─────────────────────────────────────────────
//  Chat endpoint
// ─────────────────────────────────────────────
module.exports.chat = async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  // Limit conversation history to last 10 messages to stay within token limits
  const recentMessages = messages.slice(-10);

  try {
    const listingContext = await getListingContext();
    const systemPrompt   = buildSystemPrompt(listingContext);

    const completion = await groq.chat.completions.create({
      model:       "llama-3.3-70b-versatile",
      temperature: 0.8,
      max_tokens:  500,
      messages: [
        { role: "system", content: systemPrompt },
        ...recentMessages,
      ],
    });

    const reply = completion.choices[0].message.content.trim();
    res.json({ success: true, reply });

  } catch (err) {
    console.error("Chat error:", err.message);
    res.status(500).json({ error: "Wanda is taking a quick break. Please try again!" });
  }
};