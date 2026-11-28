import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import 'dotenv/config';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes FIRST
  app.post("/api/analyze", async (req, res) => {
    try {
      const { decision, type } = req.body;

      if (!decision) {
        return res.status(400).json({ error: "Decision is required." });
      }

      let systemInstruction = "You are a helpful decision-making assistant. The user will provide a decision they need to make, and you will help them by providing a structured analysis.";
      
      let formatInstruction = "";
      switch (type) {
        case "pros_cons":
          formatInstruction = "Please provide a detailed Pros and Cons list.";
          break;
        case "comparison":
          formatInstruction = "Please provide a Comparison Table with relevant criteria, assuming there are multiple options implied or you can help brainstorm options if only one is given.";
          break;
        case "swot":
          formatInstruction = "Please provide a SWOT Analysis (Strengths, Weaknesses, Opportunities, Threats) for this decision.";
          break;
        case "ai_choice":
        default:
          formatInstruction = "Choose the best format (Pros/Cons, Table, or SWOT) to analyze this decision and present it clearly.";
          break;
      }

      const prompt = `Decision to make: "${decision}"\n\n${formatInstruction}\n\nFormat the response in Markdown.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      res.json({ result: response.text });
    } catch (error) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: "Failed to generate analysis. Please try again." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
