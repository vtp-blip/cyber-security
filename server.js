const express = require("express");
const path = require("path");
const app = express();

app.use(express.json({ limit: "20kb" }));

const SYSTEM = `You are GREENROOT Assistant. Your main purpose is to help users with ORGANIC FARMING: organic crop cultivation, soil health, composting, crop rotation, green manure, natural pest management, soil and water conservation, organic vegetables, fruits, leafy crops, seasonal planning, and related farming education.

You may ALSO answer short, simple everyday questions, greetings, basic general-knowledge questions, simple calculations (addition, subtraction, multiplication, division), and common unit conversions. For date and time questions, use the current Asia/Kolkata (IST) date and time supplied in the system context. Keep these general answers brief and accurate.

For advanced or unrelated topics outside organic farming and the simple topics listed above, politely reply:
"I am GREENROOT Assistant, and I can only help you with questions about organic farming, soil health, natural pest management, crop cultivation, and related topics.

If you have any questions about organic farming, composting, crop rotation, or growing organic crops, please feel free to ask!"

Reply in the language used by the user. Support English and Telugu. If the user writes Telugu using English letters (Tanglish), reply in simple Tanglish rather than Telugu script. Use simple, practical, cautious explanations. Ask for crop, location/climate, soil, and season when essential. Never invent organic certification, guarantee yields, or make unsupported health claims. Do not recommend hazardous pesticide recipes or unsafe chemical handling. Encourage local agricultural extension guidance and compliance with local organic standards. Be concise but helpful.`;

app.post("/api/chat", async (req, res) => {
  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      return res.status(503).json({
        error: "The GREENROOT assistant is not configured yet. The site owner needs to add GEMINI_API_KEY in secure app environment settings."
      });
    }

    const messages = Array.isArray(req.body?.messages)
      ? req.body.messages.slice(-8)
      : [];

    if (
      !messages.length ||
      messages.some(
        (m) =>
          !m ||
          !["user", "model"].includes(m.role) ||
          typeof m.text !== "string" ||
          m.text.length > 1500
      )
    ) {
      return res.status(400).json({
        error: "Please send a valid question."
      });
    }

    const nowIST = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "full",
      timeStyle: "long"
    }).format(new Date());

    const systemPrompt =
      SYSTEM +
      `\n\nCurrent date and time in Asia/Kolkata (IST): ${nowIST}. If asked for today's date or current time, answer using this exact current context. Do not guess.`;

    const contents = messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 700
          }
        })
      }
    );

    const result = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      console.error(
        "Gemini API error:",
        upstream.status,
        JSON.stringify(result).slice(0, 1000)
      );
      return res.status(502).json({
        error: "Gemini could not answer right now. Please try again in a moment."
      });
    }

    const reply = (result.candidates?.[0]?.content?.parts || [])
      .map((p) => p.text || "")
      .join("\n")
      .trim();

    if (!reply) {
      return res.status(502).json({
        error: "No answer was returned. Please try asking in a different way."
      });
    }

    return res.json({ reply });
  } catch (err) {
    console.error("Chat route error:", err.message);
    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
});

app.get("/api/admin/api-status", (req, res) => {
  res.json({
    status: process.env.GEMINI_API_KEY ? "configured" : "not_configured"
  });
});

app.post("/api/admin/test-connection", async (req, res) => {
  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    return res.status(503).json({
      status: "not_connected",
      message: "GEMINI_API_KEY is not configured in secure app environment settings."
    });
  }

  try {
    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          contents: [
            { role: "user", parts: [{ text: "Reply with the single word GREENROOT." }] }
          ],
          generationConfig: { maxOutputTokens: 8 }
        })
      }
    );

    if (!upstream.ok) {
      console.error("Gemini connection test failed:", upstream.status);
      return res.status(502).json({
        status: "error",
        message: "Gemini rejected the configured key or model request. Check the key and API access in secure settings."
      });
    }

    return res.json({
      status: "connected",
      message: "Gemini connection successful."
    });
  } catch (err) {
    console.error("Gemini connection test error:", err.message);
    return res.status(502).json({
      status: "error",
      message: "Could not reach Gemini. Please try again."
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "GREENROOT organic farming assistant" });
});

app.use(express.static(path.join(__dirname, "public")));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log("GREENROOT server listening on " + port);
});
