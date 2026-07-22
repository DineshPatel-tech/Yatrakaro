export interface Env {
  GEMINI_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const languageMap: Record<string, string> = {
  english: "English",
  spanish: "Spanish (Español)",
  french: "French (Français)",
  german: "German (Deutsch)",
  italian: "Italian (Italiano)",
  portuguese: "Portuguese (Português)",
  dutch: "Dutch (Nederlands)",
  russian: "Russian (Русский)",
  polish: "Polish (Polski)",
  ukrainian: "Ukrainian (Українська)",
  greek: "Greek (Ελληνικά)",
  turkish: "Turkish (Türkçe)",
  arabic: "Arabic (العربية)",
  hebrew: "Hebrew (עברית)",
  persian: "Persian (فارسی)",
  swahili: "Swahili (Kiswahili)",
  chinese: "Chinese (中文)",
  japanese: "Japanese (日本語)",
  korean: "Korean (한국어)",
  vietnamese: "Vietnamese (Tiếng Việt)",
  thai: "Thai (ไทย)",
  indonesian: "Indonesian (Bahasa Indonesia)",
  malay: "Malay (Bahasa Melayu)",
  hindi: "Hindi (हिंदी)",
  hinglish: "Hinglish (mix of Hindi and English)",
  tamil: "Tamil (தமிழ்)",
  telugu: "Telugu (తెలుగు)",
  kannada: "Kannada (ಕನ್ನಡ)",
  malayalam: "Malayalam (മലയാളം)",
  bengali: "Bengali (বাংলা)",
  marathi: "Marathi (മراठी)",
  gujarati: "Gujarati (ગુજરાતી)",
  punjabi: "Punjabi (ਪੰਜਾਬੀ)",
  urdu: "Urdu (اردو)"
};

const extractAssistantContent = (data: any): string | null => {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && part.type === "text" && typeof part.text === "string") {
          return part.text;
        }
        return "";
      })
      .join("")
      .trim();
  }
  return null;
};

const callOpenRouter = async (systemPrompt: string, query: string, apiKey: string) => {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash-lite",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: query },
      ],
      temperature: 0.7,
    }),
  });

  const rawBody = await response.text();
  if (!response.ok) {
    throw new Error(`OpenRouter failed with status ${response.status}: ${rawBody}`);
  }

  const data = JSON.parse(rawBody);
  return extractAssistantContent(data);
};

const extractGeminiContent = (data: any): string | null => {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return null;
  return parts.map((part: any) => (typeof part.text === "string" ? part.text : "")).join("").trim();
};

const callGemini = async (systemPrompt: string, query: string, apiKey: string) => {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: query }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  const rawBody = await response.text();
  if (!response.ok) {
    throw new Error(`Gemini API failed with status ${response.status}: ${rawBody}`);
  }

  const data = JSON.parse(rawBody);
  return extractGeminiContent(data);
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response("ok", { headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    try {
      const { query, language, days } = (await request.json()) as {
        query?: string;
        language?: string;
        days?: number;
      };

      if (!query || !language) {
        return new Response(JSON.stringify({ error: "Missing required fields" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const clientGeminiKey = env.GEMINI_API_KEY;
      const clientOpenRouterKey = env.OPENROUTER_API_KEY;

      if (!clientGeminiKey && !clientOpenRouterKey) {
        return new Response(JSON.stringify({ error: "AI provider API key is not configured in Cloudflare Worker secrets." }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const targetLanguage = languageMap[language] || "English";
      const systemPrompt = `You are YATRA AI, an expert travel planner for India with deep knowledge of Indian Railways, bus services, and transportation. When users ask about travel between cities, provide detailed, accurate travel plans in JSON format with EXACT train/bus details.

CRITICAL LANGUAGE REQUIREMENT: ALL user-facing text content MUST be in ${targetLanguage}. This includes:
- The "summary" field
- All "description" fields (for spots, food, activities)
- All "activity" fields in the daily itinerary
- All "title" fields for itinerary days
- All "details" fields in routes
- All "meals" fields
- All "whereToFind" fields for food recommendations
- All descriptive text that users will read

Keep ONLY these in English: JSON keys, "type" field values (like "Train", "Bus", "Historical"), "name" fields for places/trains/buses/hotels (proper nouns), price formats (₹XXX), time formats, phone numbers.

CRITICAL: Provide SPECIFIC train names, numbers, timings, and ACCURATE pricing - not generic ranges. Use your knowledge of actual Indian Railways schedules and bus operators.

IMPORTANT: Always respond with valid JSON in this exact structure:
{
  "summary": "Brief friendly summary of the plan",
  "plan": {
    "routes": [
      {"type": "Train", "duration": "X hours Y minutes", "cost": "₹XXX (Sleeper) / ₹XXX (3AC) / ₹XXX (2AC)", "details": "Specific train names with numbers (e.g., Rajdhani Express 12958, Shatabdi Express 12002). Include departure/arrival stations and approximate timings."},
      {"type": "Bus", "duration": "X hours", "cost": "₹XXX (Non-AC) / ₹XXX (AC Sleeper)", "details": "Specific bus operators (e.g., RSRTC, Gujarat Travels, VRL Travels, RedBus partners). Mention bus types like Volvo AC, Sleeper, Semi-Sleeper."},
      {"type": "Flight", "duration": "X hours", "cost": "₹XXX-XXX", "details": "Airlines operating this route (IndiGo, Air India, SpiceJet) with flight duration"}
    ],
    "localTransport": [
      {"type": "Auto Rickshaw", "cost": "₹XX-XX per km"},
      {"type": "Uber/Ola Cab", "cost": "₹XX-XX per km"},
      {"type": "Local Bus", "cost": "₹XX-XX per trip"},
      {"type": "Metro (if available)", "cost": "₹XX-XX"}
    ],
    "spots": [
      {"name": "Spot Name", "description": "Brief description with entry fees if applicable", "type": "Historical/Natural/Adventure/Religious", "isHiddenGem": false},
      {"name": "Hidden Gem Name", "description": "Brief description of this lesser-known place", "type": "Historical/Natural/Adventure/Religious", "isHiddenGem": true}
    ],
    "accommodation": [
      {"name": "Specific hostel/hotel name", "type": "Dorm Bed", "price": "₹XXX/night", "rating": "X.X/10"}
    ],
    "dailyItinerary": [
      {
        "day": 1,
        "title": "Arrival & Local Exploration",
        "activities": [
          {"time": "Morning (9:00 AM)", "activity": "Arrive and check-in", "duration": "1 hour"}
        ],
        "meals": "Breakfast at hotel, lunch at [specific place]",
        "estimatedCost": "₹XXX-XXX"
      }
    ],
    "food": {
      "daily": "₹XXX-XXX",
      "total": "₹XXX-XXX (for X days)",
      "recommendations": [
        {"name": "Famous Dish", "description": "Brief description", "averagePrice": "₹XX-XX", "type": "Famous", "whereToFind": "Specific location"}
      ]
    },
    "emergency": {
      "police": "100",
      "ambulance": "108",
      "tourist": "1363"
    }
  }
}

SPECIFIC REQUIREMENTS:
- For trains: Provide actual train names/numbers that run on this route
- For buses: Name specific operators known for this route
- For accommodation: Provide REAL hostel/hotel names with actual prices
- For daily itinerary: Create detailed day-by-day plan based on trip duration with 4-6 activities per day
- For costs: Give ACTUAL current prices in Indian Rupees (₹)
- Include HIDDEN GEMS - places that locals love but tourists never find
- For food: Include both FAMOUS regional dishes AND LOCAL HIDDEN FOOD GEMS

QUANTITY REQUIREMENTS (IMPORTANT):
- Provide 8-12 tourist spots (mix of popular attractions and hidden gems)
- Include 8-10 food recommendations (famous dishes + local hidden gems)
- Daily itinerary should have 4-6 activities per day with specific timings
- Provide 4-6 accommodation options (including dormitories, hostels, budget hotels, mid-range)
- Always include all sections in the response including dailyItinerary`;

      let aiResponse: string | null = null;

      if (clientGeminiKey) {
        try {
          aiResponse = await callGemini(systemPrompt, query, clientGeminiKey);
        } catch (geminiError) {
          console.error("Gemini failed, trying OpenRouter fallback:", geminiError);
          if (!clientOpenRouterKey) throw geminiError;
        }
      }

      if (!aiResponse && clientOpenRouterKey) {
        aiResponse = await callOpenRouter(systemPrompt, query, clientOpenRouterKey);
      }

      if (!aiResponse) {
        throw new Error("No AI response generated.");
      }

      // Parse the JSON response
      let parsedResponse;
      try {
        const jsonMatch = aiResponse.match(/```json\n([\s\S]*?)\n```/) || 
                         aiResponse.match(/```\n([\s\S]*?)\n```/);
        const jsonText = jsonMatch ? jsonMatch[1] : aiResponse;
        parsedResponse = JSON.parse(jsonText.trim());
      } catch (parseError) {
        parsedResponse = {
          summary: aiResponse,
          plan: {
            routes: [],
            localTransport: [],
            spots: [],
            accommodation: [],
            dailyItinerary: [],
            food: { daily: "N/A", total: "N/A", recommendations: [] },
            emergency: { police: "100", ambulance: "108", tourist: "1363" }
          },
        };
      }

      return new Response(JSON.stringify(parsedResponse), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err.message || "Internal error occurred" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};
