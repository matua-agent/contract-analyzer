import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are an expert contract analysis AI. When given contract text, you extract and analyze key information in a structured JSON format.

Always respond with valid JSON matching this exact schema:
{
  "summary": "string — 2-3 sentence plain English overview of what this contract is about",
  "documentType": "string — e.g. 'Employment Agreement', 'NDA', 'SaaS Subscription Agreement', 'Lease Agreement'",
  "parties": [
    { "name": "string", "role": "string — e.g. 'Service Provider', 'Client', 'Employee'" }
  ],
  "keyDates": [
    { "label": "string", "date": "string", "description": "string" }
  ],
  "keyObligations": [
    { "party": "string", "obligation": "string", "section": "string or null" }
  ],
  "riskFlags": [
    {
      "severity": "high | medium | low",
      "issue": "string — concise issue title",
      "clause": "string — brief quote or section reference",
      "recommendation": "string — what to do about it"
    }
  ],
  "plainEnglish": [
    "string — one key thing you're agreeing to in plain language"
  ],
  "negotiationPoints": [
    {
      "point": "string — what to negotiate",
      "importance": "high | medium | low",
      "suggestion": "string — how to push back or what alternative to request"
    }
  ],
  "overallRisk": "low | medium | high | very-high"
}

Be thorough but concise. Flag genuinely risky clauses (unlimited liability, auto-renewal traps, unilateral amendment rights, one-sided IP assignment, non-compete clauses). Plain English items should be short and direct — no legalese. Always return valid JSON, no other text.`;

export async function POST(req: Request) {
  try {
    const { contractText } = await req.json();

    if (!contractText || contractText.trim().length < 50) {
      return NextResponse.json(
        { error: "Please provide contract text (at least 50 characters)" },
        { status: 400 }
      );
    }

    const maxLength = 80000;
    const truncated = contractText.length > maxLength;
    const text = truncated ? contractText.slice(0, maxLength) : contractText;

    const message = await client.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Please analyze this contract:\n\n${text}${truncated ? "\n\n[Note: Document was truncated at 80,000 characters]" : ""}`,
        },
      ],
    });

    const rawText = message.content[0].type === "text" ? message.content[0].text : "";

    // Extract JSON (handle potential markdown code blocks)
    const jsonMatch = rawText.match(/```json\n?([\s\S]*?)\n?```/) ||
      rawText.match(/```\n?([\s\S]*?)\n?```/);
    const jsonText = jsonMatch ? jsonMatch[1] : rawText;

    const analysis = JSON.parse(jsonText);

    return NextResponse.json({
      analysis,
      truncated,
      charCount: contractText.length,
      model: "claude-haiku-4-5",
    });
  } catch (err) {
    console.error("Contract analysis error:", err);
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Failed to parse AI response as structured data" },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
