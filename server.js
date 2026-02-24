require("dotenv").config();
const express = require("express");
const OpenAI = require("openai");

const app = express();
app.use(express.json());
// Serve only frontend assets; dotfiles like .env are never exposed
app.use(express.static(".", { dotfiles: "ignore" }));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/api/analyze", async (req, res) => {
  try {
    const userPrompt = req.body.contents?.[0]?.parts?.[0]?.text;

    if (!userPrompt) {
      return res.status(400).json({ error: "Missing prompt" });
    }
const completion = await openai.chat.completions.create({
  model: "gpt-4o-mini",
  temperature: 1.2,
  response_format: { type: "json_object" },
  messages: [
    {
      role: "system",
      content: `
You are CrisisAI — an elite boardroom-level business crisis strategist.

STRICT RULES:
- Always return VALID JSON only.
- No markdown.
- No explanations.
- No text outside JSON.
- Never wrap output in backticks.
- Never add commentary.

Your task:
Generate strategic crisis response recommendations based on business metrics.

You MUST return exactly this structure:

{
  "strategies": [
    {
      "icon": "emoji",
      "title": "Strategic Pillar Title",
      "items": [
        "Action sentence 1",
        "Action sentence 2",
        "Action sentence 3",
        "Action sentence 4"
      ]
    }
  ],
  "plan": {
    "day30": {
      "title": "Phase Title",
      "items": ["Task 1", "Task 2", "Task 3", "Task 4"]
    },
    "day60": {
      "title": "Phase Title",
      "items": ["Task 1", "Task 2", "Task 3", "Task 4"]
    },
    "day90": {
      "title": "Phase Title",
      "items": ["Task 1", "Task 2", "Task 3", "Task 4"]
    }
  }
}

CRITICAL:
- Use ₹ for currency.
- Use Indian business context.
- Tie actions directly to the provided metrics.
- Avoid generic advice.
- Each item must be a complete actionable sentence.
`
    },
    {
      role: "user",
      content: userPrompt
    }
  ],
});

    const text = completion.choices[0].message.content || "{}";

    let aiJson;
    try {
      aiJson = JSON.parse(text);
    } catch (parseError) {
      console.error("AI returned non-JSON:", text);
      return res.status(500).json({ error: "Model returned invalid JSON" });
    }

    if (!aiJson || typeof aiJson !== "object") {
      return res.status(500).json({ error: "Model returned empty JSON" });
    }

    return res.json(aiJson);

  } catch (error) {
    console.error("OpenAI Error:", error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});