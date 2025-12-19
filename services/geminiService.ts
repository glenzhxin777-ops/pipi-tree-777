
import { GoogleGenAI } from "@google/genai";

export async function blessWish(wish: string): Promise<string> {
  try {
    // Initialize GoogleGenAI with the API key directly from process.env.API_KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a benevolent Christmas Spirit. A user has made the following wish: "${wish}". 
      Respond with a very short, poetic, and encouraging 1-sentence blessing (max 15 words). Keep it magical and cozy.`,
      config: {
        temperature: 1,
        // When maxOutputTokens is set, thinkingBudget must also be set for Gemini 3 models
        maxOutputTokens: 50,
        thinkingConfig: { thinkingBudget: 25 },
      }
    });
    // Correctly access the .text property from the GenerateContentResponse object
    return response.text || "Your wish is carried by the winter wind...";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "May your holiday be filled with light and joy.";
  }
}
