# 🤖 AI Chatbot

A responsive AI chatbot built with **Node.js**, **Express**, and the **Google Gemini API**. It has a clean, mobile-friendly chat interface, a typing indicator, and automatic retry and model fallback so replies stay reliable even when a model is busy.

## ✨ Features

- Clean chat UI that works on desktop and mobile
- "AI is typing..." indicator and disabled send button while waiting
- Automatic retry when Gemini is overloaded (503 errors)
- Model fallback: if one Gemini model fails, the next one is tried
- 30-second request timeout so the chat never hangs forever
- API key kept safe in an environment variable (`.env`)

## 🛠️ Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express
- **AI:** Google Gemini API (`@google/genai`)
- **Config:** dotenv

## 📁 Project Structure

```
AI-Chatbot/
├── public/
│   └── index.html        # Chat interface
├── server.js             # Express server and Gemini API logic
├── check_models.js       # Lists Gemini models available to your API key
├── .env                  # Your API key (not uploaded to GitHub)
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Getting Started

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 2. Clone the repository

```bash
git clone https://github.com/student-BPSMV/AI-Chatbot.git
cd AI-Chatbot
```

### 3. Install dependencies

```bash
npm install
```

If `package.json` is missing the packages, install them directly:

```bash
npm install express dotenv @google/genai
```

### 4. Add your API key

Create a file named `.env` in the project root:

```
GEMINI_API_KEY=your_api_key_here
```

> ⚠️ Never share your API key or upload the `.env` file to GitHub.

### 5. Start the server

```bash
node server.js
```

Then open **http://localhost:3000** in your browser and start chatting.

## ⚙️ Configuration

### Changing the models

The server tries models in order until one answers. Edit the `MODELS` list in `server.js`:

```javascript
const MODELS = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash"
];
```

To see which models your API key can use, run:

```bash
node check_models.js
```

Use the names without the `models/` prefix.

### Changing the assistant's behavior

Edit the system instruction in `server.js`:

```javascript
const SYSTEM_INSTRUCTION = "You are a helpful and concise assistant.";
```

## 🧩 How It Works

1. The browser sends the user's message to `POST /chat`.
2. The Express server forwards it to the Gemini API.
3. If a model is overloaded (503) or times out, the server retries, then moves to the next model.
4. The reply is sent back as JSON and shown in the chat window.

## 🐞 Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| `503 UNAVAILABLE` | Model is overloaded | Wait a moment, or rely on the built-in fallback |
| `429 RESOURCE_EXHAUSTED` | Free-tier quota reached | Wait for the quota to reset or use another model |
| `404 model not found` | Model name is wrong or retired | Run `node check_models.js` and update `MODELS` |
| `API key not valid` | Wrong or missing key | Check your `.env` file and restart the server |
| Chat stays on "AI is typing..." | Server not running or old code | Restart with `node server.js` and check the terminal |

Remember to restart the server after changing `server.js` or `.env`.

## 🔒 Security

- The API key is stored in `.env`, which is listed in `.gitignore`.
- If you ever commit a key by accident, delete it in Google AI Studio and create a new one.

## 👤 Author

Made with ❤️ by **student-BPSMV**
