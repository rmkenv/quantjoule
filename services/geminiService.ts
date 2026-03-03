
import { GoogleGenAI, Type } from "@google/genai";
import { EnergyType, EnergyRecord, ForecastData, Insights, CurtailmentStrategy } from "../types";

/**
 * Clean model response text to ensure it's valid JSON.
 */
const cleanJsonResponse = (text: string): string => {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  return cleaned;
};

/**
 * Helper to execute functions with exponential backoff for 429 errors.
 */
const withRetry = async <T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> => {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const msg = err.message || "";
      const isRateLimit = err.status === 429 || 
                          msg.includes('429') || 
                          msg.includes('RESOURCE_EXHAUSTED') ||
                          msg.includes('quota');
      
      const isNotFound = msg.includes('Requested entity was not found.');
      
      // Don't retry if the key is invalid
      if (isNotFound) throw err;

      if (isRateLimit && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 2000 + Math.random() * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
};

export const resolveManualLocation = async (input: string): Promise<string> => {
  if (!input) return "Unknown";
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Standardize this location string: "${input}". Return ONLY the "City, State/Country" format. No extra text or formatting.`,
    });
    return response.text?.trim() || input;
  });
};

export const getCurtailmentStrategy = async (
  buildingName: string,
  sqft: number,
  location: string
): Promise<{ strategies: CurtailmentStrategy[], briefing: string }> => {
  const prompt = `
    You are an Energy Demand Response (DR) Expert. 
    Analyze this building for potential load curtailment during peak grid events:
    - Name: ${buildingName}
    - Size: ${sqft} sqft
    - Location: ${location}

    Tasks:
    1. Propose 4-5 specific curtailment strategies.
    2. Estimate kW reduction based on typical commercial load profiles.
    3. Calculate estimated financial savings per 4-hour event assuming $250/kW DR incentive.
    4. Provide a 'briefing' summary on peak shifting potential.

    Return strictly JSON.
  `;

  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strategies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  action: { type: Type.STRING },
                  impactKw: { type: Type.NUMBER },
                  savingsDollars: { type: Type.NUMBER },
                  difficulty: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
                  category: { type: Type.STRING, enum: ['HVAC', 'Lighting', 'Industrial', 'Baseload'] }
                },
                required: ["id", "action", "impactKw", "savingsDollars", "difficulty", "category"]
              }
            },
            briefing: { type: Type.STRING }
          },
          required: ["strategies", "briefing"]
        }
      }
    });

    return JSON.parse(cleanJsonResponse(response.text));
  });
};

export const getEnergyAnalysis = async (
  records: EnergyRecord[],
  type: EnergyType,
  location: string,
  sqft?: number
): Promise<{ forecasts: ForecastData[]; insights: Insights }> => {
  const isAll = type === EnergyType.PORTFOLIO;
  const filteredRecords = isAll ? records : records.filter(r => r.type === type);
  const dataContext = JSON.stringify(filteredRecords.slice(-24)); // Context window limit

  const prompt = `
    Analyze energy usage data for this facility:
    - Location: ${location}
    - Facility Size: ${sqft ? `${sqft} sqft` : 'Unknown'}
    - Analysis Target: ${type}
    
    Monthly Usage Data: ${dataContext}

    Return JSON matching the schema for forecasts (next 6 months) and insights (summary, score 0-100, 5 recommendations, and weather-normalized baselines).
  `;

  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", 
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 16000 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            forecasts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  month: { type: Type.STRING },
                  predictedUsage: { type: Type.NUMBER },
                  confidenceInterval: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                  reasoning: { type: Type.STRING }
                },
                required: ["month", "predictedUsage", "confidenceInterval", "reasoning"]
              }
            },
            insights: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                efficiencyScore: { type: Type.NUMBER },
                recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                historicalBaselines: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      month: { type: Type.STRING },
                      expectedUsage: { type: Type.NUMBER }
                    },
                    required: ["month", "expectedUsage"]
                  }
                },
                weatherNormalization: {
                  type: Type.OBJECT,
                  properties: {
                    actualVsExpected: { type: Type.NUMBER },
                    savingsPotential: { type: Type.NUMBER }
                  }
                }
              },
              required: ["summary", "efficiencyScore", "recommendations", "historicalBaselines"]
            }
          },
          required: ["forecasts", "insights"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI model");
    return JSON.parse(cleanJsonResponse(text));
  });
};
