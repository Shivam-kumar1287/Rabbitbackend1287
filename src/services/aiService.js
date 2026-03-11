import { GoogleGenerativeAI } from "@google/generative-ai";

function buildPrompt(rows) {
  return `You are a professional sales analyst.\n\nAnalyze the provided sales dataset and generate:\n\n1. Total revenue summary\n2. Best performing region\n3. Top product category\n4. Key trends\n5. Short executive summary\n\nKeep the tone professional and concise.\n\nDataset (JSON array):\n${JSON.stringify(rows)}`;
}

export async function generateSalesSummary(parsed) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured.");

  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const maxRows = Number(process.env.MAX_AI_ROWS || 500);

  const rows = (parsed?.rows || []).slice(0, maxRows);

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });

  const prompt = buildPrompt(rows);
  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();

  if (!text) throw new Error("Gemini returned empty summary.");
  return text;
}
