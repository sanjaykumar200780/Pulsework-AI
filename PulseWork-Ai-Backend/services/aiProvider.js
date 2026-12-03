import { getConfig } from "../config/envConfig.js";

async function generateJson(prompt) {
  const { geminiApiKey, geminiModel } = getConfig();
  if (!geminiApiKey) {
    const error = new Error("AI features are not configured");
    error.statusCode = 503;
    error.publicMessage = "AI features are not configured on this server";
    throw error;
  }
  const endpoint = new URL(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent`);
  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": geminiApiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
      }),
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    const error = new Error("AI provider is unavailable");
    error.statusCode = 502;
    error.publicMessage = "The AI provider is currently unavailable";
    throw error;
  }
  if (!response.ok) {
    const error = new Error("AI provider request failed");
    error.statusCode = 502;
    error.publicMessage = "The AI provider could not complete the request";
    throw error;
  }
  const payload = await response.json();
  const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
  if (!text) {
    const error = new Error("AI provider returned an empty response");
    error.statusCode = 502;
    error.publicMessage = "The AI provider returned an empty response";
    throw error;
  }
  try {
    return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch {
    const error = new Error("AI provider returned invalid JSON");
    error.statusCode = 502;
    error.publicMessage = "The AI provider returned an invalid response";
    throw error;
  }
}

export function draftTaskDescription({ title, context }) {
  return generateJson([
    "Write one practical task description as JSON with exactly one string property named description.",
    "Do not create a task or add unrelated commentary.",
    `Task title: ${title}`,
    `Context: ${context || "No additional context supplied."}`,
  ].join("\n"));
}

export function planProject({ prompt, projectTitle }) {
  return generateJson([
    "Create a structured project plan as JSON with title, summary, and tasks.",
    "Each task must have title, description, status (Pending), priority (Low, Medium, or High), and optional dueDate as YYYY-MM-DD.",
    "Return draft content only; do not claim tasks were saved.",
    `Project title: ${projectTitle || "Untitled project"}`,
    `Brief or extracted syllabus text:\n${prompt}`,
  ].join("\n"));
}
