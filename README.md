# Contract Analyzer

**Live demo:** https://contract-analyzer-three.vercel.app

AI-powered contract risk analysis. Paste any legal document and get a structured breakdown in seconds.

## What it does

- **Risk flags** — surfaces problematic clauses ranked by severity (unlimited liability, unilateral amendment rights, extreme non-competes, one-sided IP assignments, arbitration traps)
- **Plain English summary** — what you're actually agreeing to, no legalese
- **Key obligations** — who owes what to whom, with section references
- **Negotiation points** — specific pushback suggestions with alternative language to request
- **Structured extraction** — parties, dates, document type, overall risk rating

## Technical architecture

```
User pastes contract text
        ↓
POST /api/analyze
        ↓
Claude Haiku (structured JSON output via system prompt)
        ↓
JSON schema: summary, documentType, parties, keyDates,
             keyObligations, riskFlags, plainEnglish,
             negotiationPoints, overallRisk
        ↓
Tabbed UI renders each section (Overview / Risks / Obligations / Negotiate)
```

**Key design decisions:**
- **Structured output via system prompt** — no tool_use/function_calling; the model returns a documented JSON schema reliably through clear system prompt constraints. This is faster and cheaper than structured output API at scale.
- **Claude Haiku** — 4-6s analysis at ~$0.001/contract vs. ~$0.01 with Sonnet
- **80k char truncation** — handles real-world contracts (most are 2-15k chars) while protecting against token budget overruns
- **Client-side rendering** — no persistent storage; contract text never leaves the request

## Supported document types

Employment agreements, NDAs, SaaS/software license agreements, service agreements, lease agreements, partnership agreements, consulting contracts, and more.

## Running locally

```bash
npm install
echo "ANTHROPIC_API_KEY=your_key_here" > .env.local
npm run dev
```

## Interview context

This app demonstrates enterprise document AI patterns that directly map to production use cases:

1. **Structured extraction from unstructured text** — the core challenge in legal tech AI (what Clio's Enterprise AI team builds)
2. **Risk classification** — multi-level severity scoring from free text
3. **Actionable output design** — not just "here's what the contract says" but "here's what to do about it"
4. **Cost-effective LLM selection** — Haiku handles this task well; no need for Sonnet/Opus

The pattern (paste doc → structured extraction → categorized output → actionable recommendations) generalizes to: invoice processing, compliance review, medical records analysis, customer feedback triage.

## Built by

[Harry Dudley-Rode](https://dudleyrode.com) · [portfolio](https://dudleyrode.com/projects) · [GitHub](https://github.com/matua-agent)
