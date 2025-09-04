import { GoogleGenAI } from "@google/genai";
import * as fs from "fs";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || ""
});

export interface PlantHealthAnalysis {
  healthScore: number;
  status: string;
  observations: string[];
  recommendations: string[];
  issues: string[];
}

export async function analyzePlantHealth(imagePath: string): Promise<{
  analysis: PlantHealthAnalysis;
  confidence: number;
}> {
  try {
    if (!fs.existsSync(imagePath)) {
      throw new Error("Image file not found");
    }

    const imageBytes = fs.readFileSync(imagePath);

    const systemPrompt = `You are an expert botanist and plant health specialist. 
Analyze this plant image and provide a comprehensive health assessment.
Focus on:
- Overall plant health and vitality
- Leaf condition (color, texture, spots, yellowing, browning)
- Growth patterns and structure
- Signs of pests or diseases
- Environmental stress indicators
- Soil and pot condition if visible

Respond with JSON in this exact format:
{
  "healthScore": number (0-100),
  "status": "excellent" | "good" | "fair" | "poor" | "critical",
  "observations": ["detailed observation 1", "detailed observation 2", ...],
  "recommendations": ["specific care recommendation 1", "specific care recommendation 2", ...],
  "issues": ["identified issue 1", "identified issue 2", ...] (empty array if no issues)
}`;

    const contents = [
      {
        inlineData: {
          data: imageBytes.toString("base64"),
          mimeType: "image/jpeg",
        },
      },
      systemPrompt,
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            healthScore: { type: "number" },
            status: { type: "string" },
            observations: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } },
            issues: { type: "array", items: { type: "string" } },
          },
          required: ["healthScore", "status", "observations", "recommendations", "issues"],
        },
      },
      contents: contents,
    });

    const rawJson = response.text;
    
    if (!rawJson) {
      throw new Error("Empty response from Gemini API");
    }

    const analysis: PlantHealthAnalysis = JSON.parse(rawJson);
    
    // Validate the response
    if (typeof analysis.healthScore !== 'number' || 
        !Array.isArray(analysis.observations) ||
        !Array.isArray(analysis.recommendations) ||
        !Array.isArray(analysis.issues)) {
      throw new Error("Invalid response format from Gemini API");
    }

    // Calculate confidence based on response quality
    const confidence = Math.min(0.95, 0.7 + (analysis.observations.length * 0.05) + (analysis.recommendations.length * 0.03));

    return {
      analysis,
      confidence: Math.round(confidence * 100) / 100
    };

  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error(`Failed to analyze plant health: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function identifyPlant(imagePath: string): Promise<{
  species: string;
  scientificName: string;
  confidence: number;
  careInstructions: string[];
}> {
  try {
    if (!fs.existsSync(imagePath)) {
      throw new Error("Image file not found");
    }

    const imageBytes = fs.readFileSync(imagePath);

    const systemPrompt = `You are a plant identification expert. 
Analyze this plant image and identify the species.
Provide the common name, scientific name, and basic care instructions.

Respond with JSON in this exact format:
{
  "species": "Common plant name",
  "scientificName": "Scientific name",
  "confidence": number (0-1),
  "careInstructions": ["care instruction 1", "care instruction 2", ...]
}`;

    const contents = [
      {
        inlineData: {
          data: imageBytes.toString("base64"),
          mimeType: "image/jpeg",
        },
      },
      systemPrompt,
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            species: { type: "string" },
            scientificName: { type: "string" },
            confidence: { type: "number" },
            careInstructions: { type: "array", items: { type: "string" } },
          },
          required: ["species", "scientificName", "confidence", "careInstructions"],
        },
      },
      contents: contents,
    });

    const rawJson = response.text;
    
    if (!rawJson) {
      throw new Error("Empty response from Gemini API");
    }

    return JSON.parse(rawJson);

  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error(`Failed to identify plant: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
