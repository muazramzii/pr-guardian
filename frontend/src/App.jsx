import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Play,
  Trash2,
  Code2,
  Sparkles,
  FileCode2,
} from 'lucide-react';

const SAMPLE_PRS = {
  auth_sql: {
    name: 'Auth & SQL Injection',
    language: 'typescript',
    code: `app.get('/users', async (req, res) => {
  const id = req.query.id;
  const query = \`SELECT * FROM users WHERE id = \${id}\`;
  const result = await db.query(query);
  res.json(result.rows);
});`,
  },
  n_plus_one: {
    name: 'N+1 Query & Perf',
    language: 'typescript',
    code: `async function getOrdersWithUsers(orderIds: string[]) {
  const results = [];
  for (const id of orderIds) {
    const order = await db.orders.findById(id);
    const user = await db.users.findById(order.userId);
    results.push({ ...order, user });
  }
  return results;
}`,
  },
  clean_api: {
    name: 'Clean Refund API',
    language: 'typescript',
    code: `app.post('/refund', async (req, res) => {
  const { orderId, amount } = req.body;
  if (!orderId || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'Invalid refund payload' });
  }
  try {
    const result = await db.query(
      'INSERT INTO refunds (order_id, amount) VALUES ($1, $2) RETURNING *',
      [orderId, amount]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Refund error:', err);
    return res.status(500).json({ error: 'Database error' });
  }
});`,
  },
};

export default function App() {
  const [selectedSample, setSelectedSample] = useState('auth_sql');
  const [language, setLanguage] = useState('typescript');
  const [code, setCode] = useState(SAMPLE_PRS.auth_sql.code);
  const [report, setReport] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const handleSampleChange = (e) => {
    const key = e.target.value;
    setSelectedSample(key);
    setLanguage(SAMPLE_PRS[key].language);
    setCode(SAMPLE_PRS[key].code);
    setReport(null);
    setError('');
  };

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://pr-guardian-production.up.railway.app'
).replace(/\/+$/, '');

  const runAudit = async () => {
    if (!code.trim()) {
      setError('Please paste a code snippet or Git diff first.');
      return;
    }
    setIsScanning(true);
    setError('');
    setFilter('ALL');

    try {
      const res = await fetch(`${API_BASE_URL}/api/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, code }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server error (${res.status})`);
      }

      const data = await res.json();
      setReport(data);
    } catch (err) {
      setError(
        err.message ||
          'Failed to connect to backend API. Please try again.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const copyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredIssues =
    report?.issues?.filter((issue) =>
      filter === 'ALL' ? true : issue.severity === filter
    ) || [];

  const counts = {
    CRITICAL: report?.issues?.filter((i) => i.severity === 'CRITICAL').length || 0,
    HIGH: report?.issues?.filter((i) => i.severity === 'HIGH').length || 0,
    MEDIUM: report?.issues?.filter((i) => i.severity === 'MEDIUM').length || 0,
    LOW: report?.issues?.filter((i) => i.severity === 'LOW').length || 0,
  };

  const getVerdictStyle = (verdict) => {
    if (verdict === 'APPROVE')
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    if (verdict === 'REVIEW NEEDED')
      return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
  };

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      case 'HIGH':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      case 'MEDIUM':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      default:
        return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
    }
  };

  const lines = code.split('\n');

  return (
    <div className="min-h-screen bg-[#0d1117] text-slate-200 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-[#161b22] px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              PR Guardian
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Gemini AI
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              AI-Powered Code Review, Security & Architecture Checker
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedSample}
            onChange={handleSampleChange}
            className="bg-[#0d1117] border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            {Object.entries(SAMPLE_PRS).map(([key, sample]) => (
              <option key={key} value={key}>
                Sample: {sample.name}
              </option>
            ))}
          </select>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-[#0d1117] border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="typescript">TypeScript</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="sql">SQL</option>
            <option value="php">PHP</option>
          </select>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
        {/* Left Panel: Code Input */}
        <section className="flex flex-col h-[calc(100vh-65px)]">
          <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between bg-[#0d1117]">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
              <FileCode2 className="w-4 h-4 text-indigo-400" />
              INPUT: GIT DIFF / CODE SNIPPET
            </div>
            <span className="text-xs text-slate-500">{lines.length} lines</span>
          </div>

          <div className="flex-1 flex overflow-auto bg-[#0d1117] font-mono text-sm">
            {/* Line Numbers */}
            <div className="py-4 px-3 text-right text-slate-600 select-none border-r border-slate-800/60 bg-[#0d1117]">
              {lines.map((_, i) => (
                <div key={i} className="leading-6">
                  {i + 1}
                </div>
              ))}
            </div>
            {/* Editable Code Area */}
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              placeholder="Paste your Git diff or code snippet here..."
              className="flex-1 p-4 bg-transparent text-slate-100 leading-6 resize-none focus:outline-none min-h-full"
            />
          </div>

          {/* Left Footer Actions */}
          <div className="p-4 border-t border-slate-800 bg-[#161b22] flex items-center justify-between gap-3">
            <button
              onClick={() => {
                setCode('');
                setReport(null);
                setError('');
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </button>

            <button
              onClick={runAudit}
              disabled={isScanning}
              className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 transition cursor-pointer shadow-lg shadow-indigo-600/20"
            >
              {isScanning ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Auditing with Gemini...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Run PR Audit
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right Panel: Audit Report */}
        <section className="flex flex-col h-[calc(100vh-65px)] bg-[#0d1117]">
          <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
              <Code2 className="w-4 h-4 text-emerald-400" />
              AUDIT REPORT
            </div>
            {report && (
              <button
                onClick={() => copyText(report.pr_comment_markdown, 'md')}
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
              >
                {copiedId === 'md' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied Markdown!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy GitHub PR Comment
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {error && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Audit Error</p>
                  <p className="text-rose-200/80 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            {!report && !isScanning && !error && (
              <div className="h-full flex flex-col items-center justify-center text-center px-6">
                <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 mb-4">
                  <ShieldAlert className="w-10 h-10 text-indigo-400" />
                </div>
                <h2 className="text-lg font-semibold text-white">
                  Ready to Audit Your Code
                </h2>
                <p className="text-sm text-slate-400 max-w-sm mt-2">
                  Pick a sample PR from the top menu or paste your own Git diff,
                  then click <span className="text-indigo-400 font-medium">Run PR Audit</span> to scan for security flaws, performance bottlenecks, and fixes.
                </p>
              </div>
            )}

            {isScanning && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                <Sparkles className="w-8 h-8 text-indigo-400 animate-spin" />
                <p className="text-sm font-medium text-slate-300">
                  Scanning security patterns & performance bottlenecks...
                </p>
                <p className="text-xs text-slate-500">
                  Calling Gemini API via PR Guardian backend
                </p>
              </div>
            )}

            {report && !isScanning && (
              <>
                {/* Score & Verdict Card */}
                <div className="p-4 rounded-xl bg-[#161b22] border border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full border-4 border-indigo-500/40 bg-[#0d1117] flex flex-col items-center justify-center">
                      <span className="text-xl font-bold text-white leading-none">
                        {report.score}
                      </span>
                      <span className="text-[10px] text-slate-500">/100</span>
                    </div>
                    <div>
                      <span
                        className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full border ${getVerdictStyle(
                          report.verdict
                        )}`}
                      >
                        STATUS: {report.verdict}
                      </span>
                      <p className="text-sm text-slate-300 mt-1.5 max-w-md">
                        {report.summary}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-2">
                  {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((tab) => {
                    const count =
                      tab === 'ALL' ? report.issues?.length || 0 : counts[tab];
                    return (
                      <button
                        key={tab}
                        onClick={() => setFilter(tab)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                          filter === tab
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-[#161b22] text-slate-400 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {tab} ({count})
                      </button>
                    );
                  })}
                </div>

                {/* Issues List */}
                <div className="space-y-4">
                  {filteredIssues.length === 0 ? (
                    <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                      <p className="text-sm font-medium text-emerald-300">
                        No issues found for this filter.
                      </p>
                    </div>
                  ) : (
                    filteredIssues.map((issue, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-[#161b22] border border-slate-800 overflow-hidden"
                      >
                        <div className="p-4 border-b border-slate-800/80">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getSeverityBadge(
                                  issue.severity
                                )}`}
                              >
                                {issue.severity}
                              </span>
                              <span className="text-xs text-slate-400">
                                {issue.category} · Line {issue.line}
                              </span>
                            </div>
                            <button
                              onClick={() =>
                                copyText(issue.suggested_code, `fix-${idx}`)
                              }
                              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                            >
                              {copiedId === `fix-${idx}` ? (
                                <>
                                  <Check className="w-3.5 h-3.5" /> Copied Fix
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" /> Copy Fix
                                </>
                              )}
                            </button>
                          </div>
                          <h3 className="text-sm font-bold text-white">
                            {issue.title}
                          </h3>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                            {issue.explanation}
                          </p>
                        </div>

                        {/* Diff Preview */}
                        <div className="font-mono text-xs divide-y divide-slate-800/60">
                          <div className="bg-rose-950/30 text-rose-300 px-4 py-2 overflow-x-auto whitespace-pre">
                            - {issue.original_code}
                          </div>
                          <div className="bg-emerald-950/30 text-emerald-300 px-4 py-2 overflow-x-auto whitespace-pre">
                            + {issue.suggested_code}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
