import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with custom User-Agent for AI Studio tracking
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// API endpoint to generate high-performing, optimized ad text in Kyrgyz or Russian
app.post("/api/generate-ad", async (req, res) => {
  try {
    const { 
      audience, 
      benefits, 
      tone, 
      language, 
      packageName, 
      packagePrice,
      durationDays,
      customNote 
    } = req.body;

    if (!ai) {
      return res.status(500).json({ 
        error: "Gemini API key is not configured in environment secrets." 
      });
    }

    const promptText = `
      Сиз профессионалдуу маркетолог жана жарнама (копирайтер) адиссиз. 
      Ысык-Көлдүн жээгиндеги Чолпон-Ата шаарында жайгашкан атактуу «Голубой Иссык-Куль» санаторийи үчүн кардарларды кызыктыра турган, укмуштуудай мыкты жарнама тексти түзүшүңүз керек.

      Параметрлер:
      - Максаттуу аудитория (Target Audience): ${audience}
      - Басым жасалуучу өзгөчөлүк (Primary Benefit to emphasize): ${benefits}
      - Шарттуу тон (Tone of voice): ${tone}
      - Тексттин тили (Language): ${language === 'ky' ? 'Кыргызча (Kyrgyz)' : 'Орусча (Russian)'}
      - Тандалган кызмат пакети (Chosen package): ${packageName}
      - Эсептелген баасы (Calculated Price): ${packagePrice} сом, эс алуунун узактыгы: ${durationDays} күн.
      Кошумча каалоо (Additional note): ${customNote || 'Жок'}

      Жарнаманын түзүлүшү төмөнкүлөрдү камтышы керек:
      1. Көздү тарта турган, эмоциялуу жана абдан кызыктуу тема/баш сөз (Catchy headline with emojis).
      2. Санаторийдин негизги өзгөчөлүктөрүн тизмектеп берген бөлүм (Баткак менен дарылоо, Минералдык суулар, 3 маал диеталык даамдуу тамак, таза кумдуу пляж, пирс/көпүрө, жашыл парк).
      3. Тандалган пакеттин узактыгы жана баасы жөнүндө так маалымат (mentioning the selected price: ${packagePrice} KGS for ${durationDays} days).
      4. Кардарларды чакыруу жана аракетке үндөө (Call to Action) - сонун сунушту өткөрүп жибербөөгө, брондоого чакыруу. Биздин байланыш телефондорубузга жазууга же чалууга үндөө.
      5. Тексти эмоционалдуу, жандуу кылуу үчүн тиешелүү эмодзилерди (😀 🏖️ 🌊 🏥 🏨 ✨) абдан орундуу колдонуңуз. 
      6. Социалдык тармактарга (Instagram, WhatsApp статус же группалар) ылайыкташкан хэштегдерди кошуңуз.

      Сураныч, текстти сапаттуу, катасыз, абдан ишенимдүү сатуу стилинде гана түзүңүз. Маалыматтар так болсун.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate ad text." });
  }
});

// Serve health status
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", apiKeyConfigured: !!apiKey });
});

// Vite server for development or static build for production
async function start() {
  if (process.env.NODE_ENV !== "production") {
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
    console.log(`Server is running on port ${PORT}`);
  });
}

start();
