import { GoogleGenAI, type Tool } from "@google/genai";
import { ModelType, Message, GroundingChunk } from "../types";

// Initialize Gemini Client
// The API key is obtained from process.env.API_KEY as per strict guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const sendMessageToGemini = async (
  history: Message[],
  lastMessage: string,
  modelType: ModelType,
  userLocation?: { lat: number; lng: number }
): Promise<{ text: string; groundingChunks?: GroundingChunk[] }> => {
  
  try {
    const isMapsMode = modelType === ModelType.FlashMaps;

    // Prepare tools
    let tools: Tool[] | undefined;
    let toolConfig: any | undefined;

    if (isMapsMode) {
      tools = [{ googleSearch: {} }, { googleMaps: {} }];
      if (userLocation) {
        toolConfig = {
          retrievalConfig: {
            latLng: {
              latitude: userLocation.lat,
              longitude: userLocation.lng,
            },
          },
        };
      }
    }

    // Construct conversation history for context
    // We filter out system messages for the API call if needed, but here we just map to content
    // Simple prompt construction for this demo to ensure latest context is prioritized
    let contents = history
      .filter(m => m.role !== 'system')
      .map((m) => {
         return { role: m.role, parts: [{ text: m.text }] };
      });

    // Add the new message
    contents.push({ role: 'user', parts: [{ text: lastMessage }] });

    const response = await ai.models.generateContent({
      model: modelType,
      contents: contents,
      config: {
        tools: tools,
        toolConfig: toolConfig,
        systemInstruction: isMapsMode 
          ? "You are a helpful map assistant. Use Google Maps and Search tools to find real-time information. When providing locations, be specific." 
          : "You are a helpful AI assistant using Gemini 3 Pro. Provide detailed and reasoned answers.",
      },
    });

    const text = response.text || "I couldn't generate a text response.";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] | undefined;

    return { text, groundingChunks };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "Sorry, I encountered an error connecting to the service. Please try again." };
  }
};