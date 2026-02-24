"use client";

import { useState, useRef } from "react";

const SAMPLE_CONTRACT = `SERVICE AGREEMENT

This Service Agreement ("Agreement") is entered into as of January 1, 2026, by and between:

ACME Software Inc., a Delaware corporation ("Service Provider"), and
Global Retail Corp., a New York corporation ("Client").

1. SERVICES
Service Provider agrees to provide software development and consulting services as described in each Statement of Work ("SOW") executed by both parties.

2. PAYMENT TERMS
Client shall pay Service Provider within 30 days of invoice. Late payments accrue interest at 18% per annum. Service Provider may suspend services if payment is overdue by more than 15 days.

3. INTELLECTUAL PROPERTY
All work product, inventions, code, and materials created under this Agreement shall be the sole and exclusive property of Client. Service Provider hereby assigns all rights, title, and interest therein to Client. Service Provider retains no license to use such work product.

4. NON-COMPETE
During the term of this Agreement and for 24 months thereafter, Service Provider shall not directly or indirectly engage in, or provide services to, any business that competes with Client's primary business in North America.

5. LIABILITY
IN NO EVENT SHALL SERVICE PROVIDER BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES. SERVICE PROVIDER'S TOTAL LIABILITY SHALL NOT EXCEED $500 (FIVE HUNDRED DOLLARS) FOR ANY CLAIM ARISING UNDER THIS AGREEMENT.

HOWEVER, CLIENT'S LIABILITY TO SERVICE PROVIDER IS UNLIMITED.

6. TERM AND TERMINATION
This Agreement commences on the date above and continues until terminated. Client may terminate for any reason with 3 days notice. Service Provider may only terminate with 90 days written notice. Upon termination, all fees for work completed are forfeited by Service Provider.

7. MODIFICATION
Client reserves the right to modify the terms of this Agreement at any time by posting updated terms. Service Provider's continued provision of services constitutes acceptance of any modifications.

8. GOVERNING LAW
This Agreement is governed by the laws of Delaware. Any disputes shall be resolved through binding arbitration in Wilmington, Delaware, and Service Provider waives any right to a jury trial or class action.`;

interface RiskFlag {
  severity: "high" | "medium" | "low";
  issue: string;
  clause: string;
  recommendation: string;
}

interface Party {
  name: string;
  role: string;
}

interface KeyDate {
  label: string;
  date: string;
  description: string;
}

interface KeyObligation {
  party: string;
  obligation: string;
  section: string | null;
}

interface NegotiationPoint {
  point: string;
  importance: "high" | "medium" | "low";
  suggestion: string;
}

interface ContractAnalysis {
  summary: string;
  documentType: string;
  parties: Party[];
  keyDates: KeyDate[];
  keyObligations: KeyObligation[];
  riskFlags: RiskFlag[];
  plainEnglish: string[];
  negotiationPoints: NegotiationPoint[];
  overallRisk: "low" | "medium" | "high" | "very-high";
}

const riskColors: Record<string, string> = {
  high: "bg-red-50 border-red-200 text-red-800",
  medium: "bg-amber-50 border-amber-200 text-amber-800",
  low: "bg-blue-50 border-blue-200 text-blue-800",
  "very-high": "bg-red-100 border-red-400 text-red-900",
};

const riskBadge: Record<string, string> = {
  high: "bg-red-100 text-red-700 border border-red-200",
  medium: "bg-amber-100 text-amber-700 border border-amber-200",
  low: "bg-green-100 text-green-700 border border-green-200",
  "very-high": "bg-red-200 text-red-800 border border-red-300",
};

const overallRiskDisplay: Record<string, { label: string; color: string; bg: string }> = {
  low: { label: "Low Risk", color: "text-green-700", bg: "bg-green-50 border-green-200" },
  medium: { label: "Medium Risk", color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
  high: { label: "High Risk", color: "text-red-700", bg: "bg-red-50 border-red-200" },
  "very-high": { label: "Very High Risk ⚠️", color: "text-red-800", bg: "bg-red-100 border-red-300" },
};

export default function ContractAnalyzer() {
  const [contractText, setContractText] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<ContractAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [charCount, setCharCount] = useState(0);
  const [truncated, setTruncated] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "risks" | "obligations" | "negotiate">("overview");
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContractText(e.target.value);
    setCharCount(e.target.value.length);
  };

  const loadSample = () => {
    setContractText(SAMPLE_CONTRACT);
    setCharCount(SAMPLE_CONTRACT.length);
    setAnalysis(null);
    setError(null);
  };

  const analyze = async () => {
    if (!contractText.trim()) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contractText }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");

      setAnalysis(data.analysis);
      setTruncated(data.truncated);
      setActiveTab("overview");

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const riskDisplay = analysis ? overallRiskDisplay[analysis.overallRisk] || overallRiskDisplay.medium : null;
  const highRiskCount = analysis?.riskFlags.filter((f) => f.severity === "high").length || 0;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-2xl">📋</span>
                <h1 className="text-lg sm:text-xl font-bold text-white">Contract Analyzer</h1>
                <span className="text-xs bg-violet-900 text-violet-300 border border-violet-700 px-2 py-0.5 rounded-full font-mono">
                  Claude Haiku
                </span>
              </div>
              <p className="text-gray-400 text-sm">
                Paste any contract — get instant risk analysis, plain-English summary, and negotiation leverage points.
              </p>
            </div>
            <a
              href="https://github.com/matua-agent/contract-analyzer"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-300 transition-colors text-sm flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              GitHub
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Input section */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
            <label className="text-sm font-medium text-gray-300">Contract Text</label>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500 font-mono">
                {charCount.toLocaleString()} chars
                {charCount > 80000 && <span className="text-amber-400 ml-1">(will be truncated)</span>}
              </span>
              <button
                onClick={loadSample}
                className="text-xs text-violet-400 hover:text-violet-300 underline underline-offset-2 transition-colors"
              >
                Load sample (one-sided service contract)
              </button>
            </div>
          </div>

          <textarea
            value={contractText}
            onChange={handleTextChange}
            placeholder="Paste your contract, NDA, employment agreement, SaaS terms, lease, or any legal document here…"
            className="w-full h-64 bg-gray-900 border border-gray-700 rounded-xl p-4 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-violet-500 resize-y font-mono leading-relaxed"
          />

          <div className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={analyze}
              disabled={loading || contractText.trim().length < 50}
              className="px-6 py-3 sm:py-2.5 bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium rounded-lg text-sm transition-colors flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing…
                </>
              ) : (
                <>
                  <span>🔍</span> Analyze Contract
                </>
              )}
            </button>
            {contractText && (
              <button
                onClick={() => { setContractText(""); setCharCount(0); setAnalysis(null); setError(null); }}
                className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-950 border border-red-800 rounded-xl text-red-300 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Truncation warning */}
        {truncated && (
          <div className="mb-4 p-3 bg-amber-950 border border-amber-800 rounded-lg text-amber-300 text-xs">
            ℹ️ Document was truncated at 80,000 characters. The first ~80k chars were analyzed.
          </div>
        )}

        {/* Results */}
        {analysis && (
          <div ref={resultsRef} className="space-y-6">
            {/* Top stats bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className={`border rounded-xl p-4 ${riskDisplay?.bg}`}>
                <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Overall Risk</div>
                <div className={`text-lg font-bold ${riskDisplay?.color}`}>{riskDisplay?.label}</div>
              </div>
              <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
                <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Document Type</div>
                <div className="text-sm font-semibold text-white leading-tight">{analysis.documentType}</div>
              </div>
              <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
                <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Risk Flags</div>
                <div className="text-lg font-bold text-white">
                  {analysis.riskFlags.length}
                  {highRiskCount > 0 && (
                    <span className="text-sm font-normal text-red-400 ml-2">({highRiskCount} high)</span>
                  )}
                </div>
              </div>
              <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
                <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Parties</div>
                <div className="text-lg font-bold text-white">{analysis.parties.length}</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-800">
              <div className="flex gap-0 overflow-x-auto">
                {(["overview", "risks", "obligations", "negotiate"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 sm:px-5 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                      activeTab === tab
                        ? "border-violet-500 text-violet-400"
                        : "border-transparent text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    {tab === "overview" && "Overview"}
                    {tab === "risks" && `Risks ${analysis.riskFlags.length > 0 ? `(${analysis.riskFlags.length})` : ""}`}
                    {tab === "obligations" && "Obligations"}
                    {tab === "negotiate" && "Negotiate"}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab content */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Summary */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Summary</h3>
                  <p className="text-gray-200 leading-relaxed">{analysis.summary}</p>
                </div>

                {/* Plain English */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
                    What You&apos;re Actually Agreeing To
                  </h3>
                  <ul className="space-y-2">
                    {analysis.plainEnglish.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-gray-200">
                        <span className="text-violet-400 mt-0.5 flex-shrink-0">→</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Parties + Dates grid */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Parties</h3>
                    <div className="space-y-3">
                      {analysis.parties.map((party, i) => (
                        <div key={i}>
                          <div className="text-sm font-semibold text-white">{party.name}</div>
                          <div className="text-xs text-gray-500">{party.role}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Key Dates</h3>
                    {analysis.keyDates.length > 0 ? (
                      <div className="space-y-3">
                        {analysis.keyDates.map((date, i) => (
                          <div key={i}>
                            <div className="flex items-baseline gap-2">
                              <span className="text-sm font-semibold text-white">{date.date}</span>
                              <span className="text-xs text-violet-400">{date.label}</span>
                            </div>
                            <div className="text-xs text-gray-500">{date.description}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-600">No specific dates found</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "risks" && (
              <div className="space-y-4">
                {analysis.riskFlags.length === 0 ? (
                  <div className="bg-green-950 border border-green-800 rounded-xl p-6 text-center">
                    <div className="text-3xl mb-2">✅</div>
                    <p className="text-green-300 font-medium">No significant risk flags found</p>
                    <p className="text-green-600 text-sm mt-1">This contract appears relatively standard</p>
                  </div>
                ) : (
                  <>
                    {/* Sort high → medium → low */}
                    {["high", "medium", "low"].map((sev) =>
                      analysis.riskFlags
                        .filter((f) => f.severity === sev)
                        .map((flag, i) => (
                          <div
                            key={`${sev}-${i}`}
                            className={`border rounded-xl p-5 ${riskColors[flag.severity]}`}
                          >
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <h4 className="font-semibold">{flag.issue}</h4>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-mono flex-shrink-0 ${riskBadge[flag.severity]}`}>
                                {flag.severity.toUpperCase()}
                              </span>
                            </div>
                            <p className="text-xs font-mono opacity-70 mb-3 italic">&ldquo;{flag.clause}&rdquo;</p>
                            <div className="text-sm">
                              <span className="font-medium">Recommendation: </span>
                              {flag.recommendation}
                            </div>
                          </div>
                        ))
                    )}
                  </>
                )}
              </div>
            )}

            {activeTab === "obligations" && (
              <div className="space-y-3">
                {analysis.keyObligations.length === 0 ? (
                  <p className="text-gray-500 text-sm">No key obligations extracted</p>
                ) : (
                  analysis.keyObligations.map((ob, i) => (
                    <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <span className="text-xs bg-gray-800 border border-gray-700 text-gray-400 px-2 py-1 rounded font-mono">
                          {ob.party}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-200">{ob.obligation}</p>
                        {ob.section && (
                          <p className="text-xs text-gray-600 mt-1">§ {ob.section}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === "negotiate" && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">
                  These are the clauses worth pushing back on before signing.
                </p>
                {analysis.negotiationPoints.length === 0 ? (
                  <p className="text-gray-500 text-sm">No specific negotiation points identified</p>
                ) : (
                  ["high", "medium", "low"].map((imp) =>
                    analysis.negotiationPoints
                      .filter((p) => p.importance === imp)
                      .map((point, i) => (
                        <div key={`${imp}-${i}`} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <h4 className="font-semibold text-white text-sm">{point.point}</h4>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-mono flex-shrink-0 ${riskBadge[point.importance]}`}>
                              {point.importance.toUpperCase()}
                            </span>
                          </div>
                          <div className="text-sm text-gray-300">
                            <span className="text-gray-500 font-medium">Ask for: </span>
                            {point.suggestion}
                          </div>
                        </div>
                      ))
                  )
                )}
              </div>
            )}

            {/* Footer */}
            <div className="text-center text-xs text-gray-700 pt-2 pb-6">
              Powered by Claude Haiku · Not legal advice · Always consult a qualified attorney
            </div>
          </div>
        )}

        {/* How it works (shown when no analysis yet) */}
        {!analysis && !loading && (
          <div className="mt-12">
            <h2 className="text-xs font-semibold text-gray-600 uppercase tracking-widest text-center mb-8">
              How it works
            </h2>
            <div className="grid sm:grid-cols-4 gap-4">
              {[
                { icon: "📋", step: "1", title: "Paste contract", desc: "Any format — employment, NDA, SaaS, lease, service agreement" },
                { icon: "🔍", step: "2", title: "AI extracts structure", desc: "Parties, dates, obligations, and risk clauses identified" },
                { icon: "🚩", step: "3", title: "Risk flags surface", desc: "High-risk clauses ranked by severity with plain-English explanations" },
                { icon: "🤝", step: "4", title: "Negotiation leverage", desc: "Specific pushback points and alternative language to request" },
              ].map((item) => (
                <div key={item.step} className="text-center">
                  <div className="text-3xl mb-3">{item.icon}</div>
                  <div className="text-xs text-violet-500 font-mono mb-1">Step {item.step}</div>
                  <div className="text-sm font-semibold text-gray-200 mb-1">{item.title}</div>
                  <div className="text-xs text-gray-600">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
