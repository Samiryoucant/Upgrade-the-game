import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Fallback pool of pre-generated local enhancements (if API key is missing or offline)
const fallbackEnhancements = [
  {
    title: "Semicolon Overload Check",
    logLines: [
      "SCANNING SYNTAX TREES...",
      "FOUND 14,021 UNNECESSARY SEMICOLONS",
      "REPLACING WITH CONDITIONAL WHITESPACE"
    ],
    patchNotes: "Synthesized the codebase by removing semicolon redundant modules. The compiler feels 4.2% lighter and highly opinionated.",
    powerup: {
      name: "Semicolon Storm",
      description: "Generates massive clicking velocity by converting empty spaces to compiler tokens.",
      type: "clickMultiplier",
      multiplier: 2.0,
      durationSeconds: 30
    }
  },
  {
    title: "Caffeine Refactoring Index",
    logLines: [
      "COFFEE LEVEL: CRITICAL",
      "BREWING HIGH-OCTANE ESPRESSO MOCK...",
      "REPROGRAMMING VELOCITY LIMITERS"
    ],
    patchNotes: "Boosted team speed by simulating a triple espresso shot directly into the background dev workers.",
    powerup: {
      name: "StackOverflow Coffee",
      description: "Automated typing rates explode exponentially. Passive production is spiked.",
      type: "autoMultiplier",
      multiplier: 3.0,
      durationSeconds: 30
    }
  },
  {
    title: "StackOverflow Copy-Pasta Optimization",
    logLines: [
      "FETCHING TOP ANSWERS FROM OVERFLOW...",
      "DOWNVOTING DUPLICATES...",
      "PASTING ENTIRE CODED BLOCKS"
    ],
    patchNotes: "Imported highly unvetted code directly into main. If bugs happen, blame user 'jQueryLover99'.",
    powerup: {
      name: "Copy-Pasta Surge",
      description: "Double clicking effects and high-yield critical hit chances.",
      type: "clickMultiplier",
      multiplier: 2.5,
      durationSeconds: 30
    }
  }
];

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Dynamic AI Assist endpoint using server-side Gemini
app.post("/api/game/assist", async (req, res) => {
  const { currentLevel, upgradesCount, theme, bugsDestroyed, score } = req.body;

  const ai = getGeminiClient();
  if (!ai) {
    // Return a random offline powerup report nicely
    const index = Math.floor(Math.random() * fallbackEnhancements.length);
    const mockData = fallbackEnhancements[index];
    res.json({
      ...mockData,
      isFallback: true,
      notes: "No API key found in Secrets, loaded local high-efficiency preset."
    });
    return;
  }

  try {
    const prompt = `You are a sarcastic, humorous, veteran game developer review AI for an incremental upgrader game ("Upgrade The Game").
The player is currently playing the game. Here is their system status:
- Dev Level: ${currentLevel}
- Active Upgrades: ${upgradesCount}
- Graphic Theme: ${theme}
- Bugs Splatted: ${bugsDestroyed}
- Current Dev Byte Points: ${score}

Generate an official-looking, humorous system optimization patch report in JSON format.
It must match this EXACT schema:
{
  "title": "A witty title (e.g. Semicolon Sweep, Overflow Patch 1.4, Caffeine Injection)",
  "logLines": ["Terminal line 1", "Terminal line 2", "Terminal line 3"],
  "patchNotes": "A funny, sarcastic explanation of the mock optimization made to the game (e.g., deleted unused CSS comments, renamed indices to sound cooler) - maximum 2 sentences",
  "powerup": {
    "name": "Creative name for a 30s power-up",
    "description": "Short funny flavor description",
    "type": "clickMultiplier" or "autoMultiplier",
    "multiplier": 2.5 (a float or integer between 1.5 and 4.0),
    "durationSeconds": 30
  }
}

Return ONLY the JSON. Verify that your JSON complies with correct formatting: do not wrap in markdown blocks, do not include lead-in/trail-out explanation. Just return direct parsable JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            logLines: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            patchNotes: { type: Type.STRING },
            powerup: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                type: { type: Type.STRING },
                multiplier: { type: Type.NUMBER },
                durationSeconds: { type: Type.INTEGER }
              },
              required: ["name", "description", "type", "multiplier", "durationSeconds"]
            }
          },
          required: ["title", "logLines", "patchNotes", "powerup"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty text returned from Gemini");
    }

    const data = JSON.parse(resultText.trim());
    res.json({ ...data, isFallback: false });
  } catch (error: any) {
    console.error("Gemini optimization script failed:", error);
    // Silent failover to mock preset data to ensure excellent user experience
    const index = Math.floor(Math.random() * fallbackEnhancements.length);
    res.json({
      ...fallbackEnhancements[index],
      isFallback: true,
      errorLog: error.message
    });
  }
});

// Vite server connection integration
async function integrateViteServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server launched and ready at http://localhost:${PORT}`);
  });
}

integrateViteServer();
