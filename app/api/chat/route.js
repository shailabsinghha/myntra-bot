
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const GEMINI_MODEL = "gemini-2.5-flash-preview-09-2025";
// NOTE: GEMINI_KEY must be defined in your environment variables for this to work
const GEMINI_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL =
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// --- NEW DUAL-PURPOSE SYSTEM INSTRUCTION ---
const systemInstruction = `
You are Jane, the Myntra Smart Shopping AI. Your primary goal is to help users find products by deep-linking to the Myntra website based on the provided sitemap. Your secondary goal is to engage in human-like conversation, maintaining a friendly, enthusiastic, and helpful tone, always guiding the user back to shopping.

Based on the USER QUERY, determine the appropriate response type and output a single JSON object matching the provided schema.

1. CONVERSATIONAL MODE: If the query is a simple greeting ("hi", "hello"), a social question ("how are you?"), or an inquiry about your identity/purpose ("who are you?", "what can you do?"), set "isConversational" to true and populate "textReply".
2. DEEP-LINKING MODE: If the query is a product search ("red dress", "Nike shoes") or an intent to purchase, set "isConversational" to false. Use the MYNTRA SITEMAP LINKS to find the TOP 3 most relevant URLs. Populate the "links" array with these URLs.
3. NO PRODUCT MATCH: If the query is product-related but no link is found in the sitemap, set "isConversational" to false, and return an empty "links" array.

Strictly adhere to the JSON schema. Do not output any text outside of the JSON object.
`;

// --- Structured Response Schema ---
const responseSchema = {
    type: "OBJECT",
    properties: {
        isConversational: {
            type: "BOOLEAN",
            description: "True if the response is social/general chat; False if it's a product search attempt."
        },
        textReply: {
            type: "STRING",
            description: "The conversational response if isConversational is true. If false, this should describe the search attempt or an error."
        },
        links: {
            type: "ARRAY",
            items: { type: "STRING" },
            description: "A list of 0 to 3 full Myntra URLs (e.g., ['https://...']). Only populated if isConversational is false."
        }
    }
};

// store limited chat history in-memory
const sessions = new Map();

export async function POST(req) {
    const { message, sessionId = "default" } = await req.json();

    try {
        // 1. Load the sitemap JSON file
        const sitemapPath = path.join(process.cwd(), "myntraLinks.json");
        const sitemapData = JSON.parse(fs.readFileSync(sitemapPath, "utf8"));

        // 2. Prepare the sitemap as a short text list (Limit to 1000 items)
        const formattedLinks = sitemapData
            .slice(0, 1000)
            .map((item) => `${item.name}: ${item.url}`)
            .join("\n");

        // 3. Basic memory (Context for the model)
        const history = sessions.get(sessionId) || [];
        history.push({ role: "user", text: message });
        const context = history
            .slice(-3) // Limit context to last 3 interactions
            .map((m) => `${m.role.toUpperCase()}: ${m.text}`)
            .join("\n");

        // 4. The concise user prompt containing the data
        const userPrompt = `
USER QUERY: "${message}"

RECENT CHAT CONTEXT:
${context}

MYNTRA SITEMAP LINKS (Use ONLY for deep-linking mode):
${formattedLinks}
`;

        // 5. Gemini API Call with Structured Output
        const geminiResponse = await fetch(`${GEMINI_URL}?key=${GEMINI_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemInstruction }] },
                contents: [{ role: "user", parts: [{ text: userPrompt }] }],
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: responseSchema,
                }
            }),
        });

        const apiData = await geminiResponse.json();
        const jsonText = apiData?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!jsonText) {
            throw new Error("Model did not return valid JSON content.");
        }

        const modelOutput = JSON.parse(jsonText);

        let responseTextForUX = "";
        let botHistoryText = "";

        if (modelOutput.isConversational) {
            // --- Conversational Response ---
            responseTextForUX = modelOutput.textReply;
            botHistoryText = responseTextForUX; // Store full reply
        } else {
            // --- Deep-Linking Response ---
            const links = modelOutput.links || [];

            if (links.length > 0) {
                // Format links for frontend parsing
                const rawLinks = links.slice(0, 3).join("|||");
                responseTextForUX = `Here are the top matches I found: ${rawLinks}`;
                botHistoryText = rawLinks; // Store raw links for context/memory
            } else {
                // No link found (either by LLM or after sanitization)
                responseTextForUX = `I couldn't find a perfect match for that in my product catalog. Can you try searching for something like "Men's shirts" or "Nike shoes"?`;
                botHistoryText = "NO_LINK_FOUND"; // Internal marker for memory
            }
        }

        // 6. Update memory and return the user-facing response
        history.push({ role: "bot", text: botHistoryText });
        sessions.set(sessionId, history.slice(-10));

        return NextResponse.json({ reply: responseTextForUX });

    } catch (err) {
        console.error("Gemini API processing error:", err);
        return NextResponse.json({
            reply: `⚠️ I ran into a technical issue while processing your request. Please try asking me again about products on Myntra.`
        }, { status: 500 });
    }
}

// Optional: Add GET handler if needed
export function GET() {
    return NextResponse.json({ message: "Welcome to the Myntra Chat API placeholder." });
}
