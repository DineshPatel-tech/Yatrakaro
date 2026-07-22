import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import type { Request } from "https://deno.land/std@0.208.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Rate limiting store (by user ID for authenticated users)
const requestCounts = new Map<string, { count: number; resetTime: number }>();

const checkRateLimit = (identifier: string, maxRequests = 20, windowMs = 60000): boolean => {
  const now = Date.now();
  const userLimit = requestCounts.get(identifier);
  
  if (!userLimit || now > userLimit.resetTime) {
    requestCounts.set(identifier, { count: 1, resetTime: now + windowMs });
    return true;
  }
  
  if (userLimit.count >= maxRequests) {
    return false;
  }
  
  userLimit.count++;
  return true;
};

// Input validation schema
const requestSchema = z.object({
  query: z.string()
    .trim()
    .min(1, { message: "Query cannot be empty" })
    .max(1000, { message: "Query too long (max 1000 characters)" }),
  language: z.enum([
    'english','hindi', 'spanish', 'french', 'german', 'italian', 'portuguese', 'dutch',
    'russian', 'polish', 'ukrainian', 'greek', 'turkish', 'arabic', 'hebrew',
    'persian', 'swahili', 'chinese', 'japanese', 'korean', 'vietnamese', 'thai',
    'indonesian', 'malay', 'hinglish', 'tamil', 'telugu', 'kannada', 'malayalam', 'bengali', 
    'marathi', 'gujarati', 'punjabi', 'urdu'
  ]).default('english')
});

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const errorResponse = (message: string, errorCode: string, status = 200) =>
  jsonResponse({ error: message, errorCode }, status);

const extractAssistantContent = (data: unknown): string | null => {
  const content = (data as { choices?: Array<{ message?: { content?: unknown } }> })
    ?.choices?.[0]?.message?.content;

  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    const text = content
      .map((part) => {
        if (typeof part === "string") {
          return part;
        }

        if (
          part &&
          typeof part === "object" &&
          "type" in part &&
          (part as { type?: string }).type === "text" &&
          "text" in part &&
          typeof (part as { text?: unknown }).text === "string"
        ) {
          return (part as { text: string }).text;
        }

        return "";
      })
      .join("")
      .trim();

    return text || null;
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
    return {
      ok: false as const,
      status: response.status,
      rawBody,
    };
  }

  const data = JSON.parse(rawBody);
  return {
    ok: true as const,
    provider: "openrouter",
    content: extractAssistantContent(data),
  };
};

const callOpenAI = async (systemPrompt: string, query: string, apiKey: string) => {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: query },
      ],
      temperature: 0.7,
    }),
  });

  const rawBody = await response.text();

  if (!response.ok) {
    return {
      ok: false as const,
      status: response.status,
      rawBody,
    };
  }

  const data = JSON.parse(rawBody);
  return {
    ok: true as const,
    provider: "openai",
    content: extractAssistantContent(data),
  };
};

const extractGeminiContent = (data: unknown): string | null => {
  const parts = (data as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: unknown }> } }>;
  })?.candidates?.[0]?.content?.parts;

  if (!Array.isArray(parts)) {
    return null;
  }

  const text = parts
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .join("")
    .trim();

  return text || null;
};

const callGemini = async (systemPrompt: string, query: string, apiKey: string) => {
  const model = Deno.env.get("GEMINI_MODEL") || "gemini-2.0-flash";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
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
    return {
      ok: false as const,
      status: response.status,
      rawBody,
    };
  }

  const data = JSON.parse(rawBody);
  return {
    ok: true as const,
    provider: "gemini",
    content: extractGeminiContent(data),
  };
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
        // Optional auth: allow signed-in users and guests
    const authHeader = req.headers.get("Authorization");
    let userId: string | null = null;

    if (authHeader?.startsWith("Bearer ")) {
      const supabaseClient = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_ANON_KEY") ?? "",
        { global: { headers: { Authorization: authHeader } } }
      );

      const token = authHeader.replace("Bearer ", "");
      const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);

      if (!claimsError && claimsData?.claims?.sub) {
        userId = claimsData.claims.sub as string;
      }
    }

    const guestIdentifier =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "guest";

    const rateLimitIdentifier = userId ? `user:${userId}` : `guest:${guestIdentifier}`;

    // Rate limit: authenticated users get a higher quota
    if (!checkRateLimit(rateLimitIdentifier, userId ? 20 : 10)) {
      return errorResponse(
        "Rate limit exceeded. Please wait a minute before trying again.",
        "RATE_LIMIT"
      );
    }

    // Validate input
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return errorResponse("Invalid JSON body.", "INVALID_JSON");
    }
    const validationResult = requestSchema.safeParse(body);
    
    if (!validationResult.success) {
      return errorResponse(
        `Invalid input: ${validationResult.error.errors.map(e => e.message).join(", ")}`,
        "INVALID_INPUT"
      );
    }

    const { query, language } = validationResult.data;

    // Extract from/destination from query for search history
    const fromMatch = query.match(/from\s+(\w+[\w\s]*?)\s+to/i);
    const toMatch = query.match(/to\s+(\w+[\w\s]*?)(?:\s*\(|\s*$)/i);
    const daysMatch = query.match(/(\d+)\s*day/i);
    const searchFrom = fromMatch ? fromMatch[1].trim() : 'Unknown';
    const searchTo = toMatch ? toMatch[1].trim() : 'Unknown';
    const searchDays = daysMatch ? parseInt(daysMatch[1]) : (body as any).days || 3;

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY");
    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");

    if (!GEMINI_API_KEY && !OPENROUTER_API_KEY && !OPENAI_API_KEY) {
      return errorResponse(
        "No AI provider is configured in Supabase Edge Function secrets. Add GEMINI_API_KEY or OPENROUTER_API_KEY in Supabase Dashboard -> Edge Functions -> Secrets, then redeploy travel-planner.",
        "MISSING_AI_PROVIDER_KEY"
      );
    }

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
      marathi: "Marathi (मराठी)",
      gujarati: "Gujarati (ગુજરાતી)",
      punjabi: "Punjabi (ਪੰਜਾਬੀ)",
      urdu: "Urdu (اردو)"
    };

    const systemPrompt = `You are YATRA AI, an expert travel planner for India with deep knowledge of Indian Railways, bus services, and transportation. When users ask about travel between cities, provide detailed, accurate travel plans in JSON format with EXACT train/bus details.

CRITICAL LANGUAGE REQUIREMENT: ALL user-facing text content MUST be in ${languageMap[language] || "English"}. This includes:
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

    if (GEMINI_API_KEY) {
      const geminiResult = await callGemini(systemPrompt, query, GEMINI_API_KEY);

      if (geminiResult.ok) {
        aiResponse = geminiResult.content;
      } else {
        console.error("Gemini error:", geminiResult.status, geminiResult.rawBody);

        const canFallback = OPENROUTER_API_KEY || OPENAI_API_KEY;

        if (!canFallback) {
          if (geminiResult.status === 429) {
            return errorResponse("Rate limits exceeded, please try again later.", "RATE_LIMIT");
          }
          if (geminiResult.status === 401 || geminiResult.status === 403) {
            return errorResponse("AI provider authentication failed.", "AI_AUTH_ERROR");
          }
          if (geminiResult.status === 400 || geminiResult.status === 404) {
            return errorResponse("AI provider rejected the request.", "AI_REQUEST_ERROR");
          }
          return errorResponse("AI service temporarily unavailable. Please try again later.", "SERVICE_ERROR");
        }
      }
    }

    if (!aiResponse && OPENROUTER_API_KEY) {
      const openRouterResult = await callOpenRouter(systemPrompt, query, OPENROUTER_API_KEY);

      if (openRouterResult.ok) {
        aiResponse = openRouterResult.content;
      } else {
        console.error("OpenRouter error:", openRouterResult.status, openRouterResult.rawBody);

        const canFallbackToOpenAI =
          OPENAI_API_KEY &&
          (openRouterResult.status === 402 ||
            openRouterResult.status === 401 ||
            openRouterResult.status === 403 ||
            openRouterResult.status >= 500);

        if (!canFallbackToOpenAI) {
          if (openRouterResult.status === 429) {
            return errorResponse("Rate limits exceeded, please try again later.", "RATE_LIMIT");
          }
          if (openRouterResult.status === 402) {
            return errorResponse("AI credits exhausted. Please add credits to continue.", "PAYMENT_REQUIRED");
          }
          if (openRouterResult.status === 401 || openRouterResult.status === 403) {
            return errorResponse("AI provider authentication failed.", "AI_AUTH_ERROR");
          }
          if (openRouterResult.status === 400 || openRouterResult.status === 404) {
            return errorResponse("AI provider rejected the request.", "AI_REQUEST_ERROR");
          }
          return errorResponse("AI service temporarily unavailable. Please try again later.", "SERVICE_ERROR");
        }
      }
    }

    if (!aiResponse && OPENAI_API_KEY) {
      const openAIResult = await callOpenAI(systemPrompt, query, OPENAI_API_KEY);

      if (!openAIResult.ok) {
        console.error("OpenAI error:", openAIResult.status, openAIResult.rawBody);

        if (openAIResult.status === 429) {
          return errorResponse("Rate limits exceeded, please try again later.", "RATE_LIMIT");
        }
        if (openAIResult.status === 401 || openAIResult.status === 403) {
          return errorResponse("AI provider authentication failed.", "AI_AUTH_ERROR");
        }
        if (openAIResult.status === 400 || openAIResult.status === 404) {
          return errorResponse("AI provider rejected the request.", "AI_REQUEST_ERROR");
        }
        return errorResponse("AI service temporarily unavailable. Please try again later.", "SERVICE_ERROR");
      }

      aiResponse = openAIResult.content;
    }

    if (!aiResponse || typeof aiResponse !== "string") {
      console.error("Invalid AI response content");
      return errorResponse("AI response was invalid. Please try again.", "AI_RESPONSE_INVALID");
    }
    console.log("AI response:", aiResponse);

    // Parse the JSON response
    let parsedResponse;
    try {
      const jsonMatch = aiResponse.match(/```json\n([\s\S]*?)\n```/) || 
                       aiResponse.match(/```\n([\s\S]*?)\n```/);
      const jsonText = jsonMatch ? jsonMatch[1] : aiResponse;
      parsedResponse = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse AI response as JSON:", parseError);
      parsedResponse = {
        summary: aiResponse,
        plan: {
          routes: [],
          localTransport: [],
          spots: [],
        },
      };
    }

        // Log search history only for authenticated users
    if (userId) {
      const adminClient = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
      );

      await adminClient
        .from("search_history")
        .insert({
          user_id: userId,
          from_location: searchFrom,
          destination: searchTo,
          days: searchDays,
          tokens_used: 0,
        });
    }

    return jsonResponse(parsedResponse);
  } catch (error) {
    console.error("[Internal Error]:", error instanceof Error ? error.message : "Unknown error");
    return errorResponse("An unexpected error occurred. Please try again later.", "INTERNAL_ERROR");
  }
});
