require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { timeout: 30000 }
});

(async () => {
    console.time("gemini");
    try {
        const res = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: "Say hi in one short sentence."
        });
        console.log("Reply:", res.text);
    } catch (e) {
        console.error("Error:", e.message);
    }
    console.timeEnd("gemini");
})();