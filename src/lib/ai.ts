import { generateObject, generateText, embed } from "ai";
import { groq } from "@ai-sdk/groq";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { reportCategoryEnum } from "./validations";

// Provider is swappable via env: Groq is used by default for low-latency, low-cost
// classification; falls back to OpenAI if GROQ_API_KEY is absent. Either can be
// replaced with Gemini by adding @ai-sdk/google and mirroring this pattern.
const classifierModel = process.env.GROQ_API_KEY
  ? groq("llama-3.3-70b-versatile")
  : openai("gpt-4o-mini");

const classificationSchema = z.object({
  category: reportCategoryEnum,
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  summary: z.string().max(200).describe("One-sentence neutral summary of the issue"),
  reasoning: z.string().max(200).describe("Brief justification for the severity assigned"),
});

export type ClassificationResult = z.infer<typeof classificationSchema>;

/**
 * Classifies a freshly submitted report: infers category (cross-checked against the
 * citizen's own selection), assigns a severity, and writes a neutral one-line summary.
 * Falls back to the citizen-provided category and MEDIUM severity if the AI call fails,
 * so a provider outage never blocks report submission.
 */
export async function classifyReport(input: {
  title: string;
  description: string;
  citizenCategory: string;
}): Promise<ClassificationResult> {
  try {
    const { object } = await generateObject({
      model: classifierModel,
      schema: classificationSchema,
      system:
        "You are a civic-infrastructure triage assistant for a municipal reporting platform. " +
        "Classify citizen-submitted issue reports factually and conservatively. " +
        "CRITICAL is reserved for immediate safety hazards (live wires, structural collapse risk, " +
        "deep open excavation). Do not escalate severity based on emotional language alone.",
      prompt:
        `Title: ${input.title}\n` +
        `Citizen-selected category: ${input.citizenCategory}\n` +
        `Description: ${input.description}`,
    });
    return object;
  } catch (err) {
    console.error("AI classification failed, using fallback:", err);
    return {
      category: input.citizenCategory as ClassificationResult["category"],
      severity: "MEDIUM",
      summary: input.title,
      reasoning: "AI classification unavailable; default severity applied.",
    };
  }
}

/** Generates an embedding vector for duplicate/cluster detection against nearby reports. */
export async function embedReportText(text: string): Promise<number[]> {
  const embeddingModel = process.env.OPENAI_API_KEY
    ? openai.textEmbeddingModel("text-embedding-3-small")
    : null;

  if (!embeddingModel) {
    // No embedding provider configured — duplicate detection is skipped gracefully
    // rather than failing report submission. See README for enabling OPENAI_API_KEY.
    return [];
  }

  const { embedding } = await embed({ model: embeddingModel, value: text });
  return embedding;
}

/**
 * Produces a short authority-facing briefing that summarizes a cluster of related
 * reports (an original plus its detected duplicates) into a single actionable paragraph,
 * so a ward officer reads one briefing instead of N raw complaints.
 */
export async function summarizeCluster(reports: { title: string; description: string }[]): Promise<string> {
  if (reports.length <= 1) return reports[0]?.description ?? "";
  try {
    const { text } = await generateText({
      model: classifierModel,
      system:
        "Summarize a cluster of duplicate civic issue reports into one short, actionable " +
        "briefing for a municipal ward officer. Mention the count of reports and the core issue only.",
      prompt: reports.map((r, i) => `Report ${i + 1}: ${r.title} — ${r.description}`).join("\n"),
    });
    return text;
  } catch (err) {
    console.error("AI cluster summary failed:", err);
    return `${reports.length} related reports about: ${reports[0].title}`;
  }
}
