import pdfParse from "pdf-parse";
import * as defaultAiProvider from "../services/aiProvider.js";
import { generatedDescriptionSchema, generatedPlanSchema } from "../validators/schemas.js";

function aiProvider(req) {
  return req.app.locals.services?.aiProvider || defaultAiProvider;
}

function invalidProviderResponse() {
  return Object.assign(new Error("AI response failed validation"), {
    statusCode: 502,
    publicMessage: "AI returned a response that did not match the required format",
  });
}

export async function draftTaskDescription(req, res) {
  const result = await aiProvider(req).draftTaskDescription(req.validated.body);
  const parsed = generatedDescriptionSchema.safeParse(result);
  if (!parsed.success) throw invalidProviderResponse();
  return res.json({ draft: parsed.data });
}

export async function planProject(req, res) {
  const body = req.validated.body;
  let prompt = body.prompt || "";
  if (req.file) {
    if (req.file.detectedMime !== "application/pdf") {
      return res.status(415).json({ message: "Project plan attachments must be PDF files" });
    }
    let extracted;
    try {
      const parsePdf = req.app.locals.services?.pdfParser || pdfParse;
      extracted = await parsePdf(req.file.buffer);
    } catch {
      return res.status(400).json({ message: "Unable to extract text from the PDF" });
    }
    const pdfText = extracted.text.trim();
    if (!pdfText) return res.status(400).json({ message: "The PDF did not contain extractable text" });
    prompt = [prompt, pdfText].filter(Boolean).join("\n\n");
    if (prompt.length > 20000) prompt = prompt.slice(0, 20000);
  }
  if (prompt.length < 10 && !body.projectTitle) {
    return res.status(400).json({ message: "Provide at least 10 characters of brief text or a project title" });
  }
  const result = await aiProvider(req).planProject({ prompt, projectTitle: body.projectTitle });
  const parsed = generatedPlanSchema.safeParse(result);
  if (!parsed.success) throw invalidProviderResponse();
  return res.json({ draft: true, plan: parsed.data });
}
