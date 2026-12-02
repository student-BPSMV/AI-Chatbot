require("dotenv").config();

const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const app = express();
const PORT = process.env.PORT || 3000;

// Check API key
if (!process.env.GEMINI_API_KEY) {
    console.error("GEMINI_API_KEY is missing. Check your .env file.");
    process.exit(1);
}

// Initialize Gemini (30 second timeout so requests never hang forever)
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { timeout: 30000 }
});

// Models to try in order. Verify exact names with: node checkModels.js
const MODELS = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash"
];

const SYSTEM_INSTRUCTION = "You are a helpful and concise assistant.";

// Middleware
app.use(express.json());
app.use(express.static("public"));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Try each model, retrying briefly when Google is overloaded
async function generateWithFallback(userMessage) {
    let lastError;

    for (const model of MODELS) {
        // Build the config for this model
        const config = { systemInstruction: SYSTEM_INSTRUCTION };

        // Lower thinking level only for 3.5 Flash (faster replies)
        if (model === "gemini-3.5-flash") {
            config.thinkingConfig = { thinkingLevel: "LOW" };
        }

        for (let attempt = 1; attempt <= 2; attempt++) {
            try {
                const response = await ai.models.generateContent({
                    model,
                    contents: userMessage,
                    config
                });

                if (response.text) {
                    console.log(`Answered with ${model}`);
                    return response.text;
                }

                console.error(`${model} returned an empty response.`);
                break; // try the next model

            } catch (err) {
                lastError = err;
                console.error(`${model} attempt ${attempt} failed:`, err.message);

                // Retry only on overload, rate limit or timeout errors
                const retryable = /503|UNAVAILABLE|429|RESOURCE_EXHAUSTED|timeout|timed out|abort/i.test(err.message);

                if (!retryable) {
                    break; // go to the next model
                }

                await sleep(1000 * attempt); // wait 1s, then 2s
            }
        }
    }

    throw lastError || new Error("All models failed.");
}

// Chat API
app.post("/chat", async (req, res) => {
    console.log("Received:", req.body.message);

    try {
        const userMessage = req.body.message;

        if (!userMessage || typeof userMessage !== "string") {
            return res.status(400).json({
                error: "Please enter a valid message."
            });
        }

        const reply = await generateWithFallback(userMessage.trim());

        res.json({ reply });

    } catch (err) {
        console.error("Gemini API Error:", err);

        res.status(503).json({
            error: "The AI service is busy right now. Please try again in a minute."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});