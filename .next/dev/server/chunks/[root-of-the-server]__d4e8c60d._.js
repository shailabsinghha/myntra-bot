module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[project]/app/api/chat/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs [external] (fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)");
;
;
;
const GEMINI_MODEL = "gemini-2.5-flash-preview-09-2025";
// NOTE: GEMINI_KEY must be defined in your environment variables for this to work
const GEMINI_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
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
            items: {
                type: "STRING"
            },
            description: "A list of 0 to 3 full Myntra URLs (e.g., ['https://...']). Only populated if isConversational is false."
        }
    }
};
// store limited chat history in-memory
const sessions = new Map();
async function POST(req) {
    const { message, sessionId = "default" } = await req.json();
    try {
        // 1. Load the sitemap JSON file
        const sitemapPath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(process.cwd(), "myntraLinks.json");
        const sitemapData = JSON.parse(__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(sitemapPath, "utf8"));
        // 2. Prepare the sitemap as a short text list (Limit to 1000 items)
        const formattedLinks = sitemapData.slice(0, 1000).map((item)=>`${item.name}: ${item.url}`).join("\n");
        // 3. Basic memory (Context for the model)
        const history = sessions.get(sessionId) || [];
        history.push({
            role: "user",
            text: message
        });
        const context = history.slice(-3) // Limit context to last 3 interactions
        .map((m)=>`${m.role.toUpperCase()}: ${m.text}`).join("\n");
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
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [
                        {
                            text: systemInstruction
                        }
                    ]
                },
                contents: [
                    {
                        role: "user",
                        parts: [
                            {
                                text: userPrompt
                            }
                        ]
                    }
                ],
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: responseSchema
                }
            })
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
        history.push({
            role: "bot",
            text: botHistoryText
        });
        sessions.set(sessionId, history.slice(-10));
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            reply: responseTextForUX
        });
    } catch (err) {
        console.error("Gemini API processing error:", err);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            reply: `⚠️ I ran into a technical issue while processing your request. Please try asking me again about products on Myntra.`
        }, {
            status: 500
        });
    }
}
function GET() {
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        message: "Welcome to the Myntra Chat API placeholder."
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__d4e8c60d._.js.map