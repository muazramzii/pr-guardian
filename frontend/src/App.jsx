import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Play,
  Trash2,
  Code2,
  Sparkles,
  FileCode2,
  Upload,
  Zap,
  Lock,
  Gauge,
  GitPullRequest,
  Wand2,
  Keyboard,
} from 'lucide-react';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://pr-guardian-production.up.railway.app'
).replace(/\/+$/, '');

const SAMPLE_PRS = {
  auth_sql: {
    name: 'Auth & SQL Injection',
    shortName: 'SQL Injection',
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
    shortName: 'N+1 Perf',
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
    shortName: 'Clean API',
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

const CAPABILITIES = [
  {
    icon: Lock,
    title: 'Security & OWASP',
    desc: 'Detects SQLi, XSS, auth bypass & unsafe inputs.',
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  },
  {
    icon: Gauge,
    title: 'N+1 & Performance',
    desc: 'Spots sequential awaits, memory leaks & slow loops.',
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  },
  {
    icon: Zap,
    title: 'Error & Edge Cases',
    desc: 'Catches missing validations & unhandled rejections.',
    color: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
  },
  {
    icon: GitPullRequest,
    title: '1-Click PR Export',
    desc: 'Generates ready-to-paste GitHub PR review comments.',
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  },
];

function PrGuardianLogo({ className = 'w-9 h-9' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pg-nav-bg" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
        <linearGradient id="pg-nav-shield" x1="10" y1="7" x2="30" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#c7d2fe" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#pg-nav-bg)" />
      <path
        d="M20 7.5L10 11.8v7.6c0 6.3 4.25 11.95 10 13.6 5.75-1.65 10-7.3 10-13.6v-7.6L20 7.5z"
        fill="#0b0f17"
        fillOpacity="0.35"
        stroke="url(#pg-nav-shield)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="16.2" cy="16.2" r="1.9" fill="#34d399" />
      <circle cx="16.2" cy="24.2" r="1.9" fill="#34d399" />
      <circle cx="24" cy="22.5" r="1.9" fill="#38bdf8" />
      <path
        d="M16.2 18.1v4.2M18.1 16.2h2.9a3 3 0 0 1 3 3v1.4"
        stroke="#e2e8f0"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ScoreRing({ score }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 80
      ? 'stroke-emerald-400'
      : clamped >= 50
      ? 'stroke-amber-400'
      : 'stroke-rose-400';

  const textColor =
    clamped >= 80
      ? 'text-emerald-300'
      : clamped >= 50
      ? 'text-amber-300'
      : 'text-rose-300';

  return (
    <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 68 68">
        <circle
          cx="34"
          cy="34"
          r={radius}
          fill="none"
          strokeWidth="5"
          className="stroke-slate-800"
        />
        <circle
          cx="34"
          cy="34"
          r={radius}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${strokeColor} transition-all duration-700 ease-out`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-xl font-bold leading-none ${textColor}`}>
          {clamped}
        </span>
        <span className="text-[10px] text-slate-500 mt-0.5">/ 100</span>
      </div>
    </div>
  );
}

export default function App() {
  const [selectedSample, setSelectedSample] = useState('auth_sql');
  const [language, setLanguage] = useState('typescript');
  const [code, setCode] = useState(SAMPLE_PRS.auth_sql.code);
  const [report, setReport] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [appliedId, setAppliedId] = useState(null);
  const [apiStatus, setApiStatus] = useState('checking');
  const [focusedLine, setFocusedLine] = useState(null);

  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/health`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(() => {
        if (active) setApiStatus('online');
      })
      .catch(() => {
        if (active) setApiStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSampleSelect = (key) => {
    setSelectedSample(key);
    setLanguage(SAMPLE_PRS[key].language);
    setCode(SAMPLE_PRS[key].code);
    setReport(null);
    setError('');
    setFocusedLine(null);
  };

  const runAudit = async () => {
    if (!code.trim()) {
      setError('Please paste a code snippet or Git diff first.');
      return;
    }
    setIsScanning(true);
    setError('');
    setFilter('ALL');
    setFocusedLine(null);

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
      setApiStatus('online');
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

  const applyFixToEditor = (issue, idx) => {
    if (!issue.original_code || !issue.suggested_code) return;
    if (code.includes(issue.original_code)) {
      setCode((prev) => prev.replace(issue.original_code, issue.suggested_code));
      setAppliedId(`apply-${idx}`);
      setTimeout(() => setAppliedId(null), 2000);
    } else {
      copyText(issue.suggested_code, `fix-${idx}`);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result;
      if (typeof text === 'string') {
        setCode(text);
        setSelectedSample('');
        setReport(null);
        setError('');
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (ext === 'py') setLanguage('python');
        else if (ext === 'sql') setLanguage('sql');
        else if (ext === 'php') setLanguage('php');
        else if (ext === 'js' || ext === 'jsx') setLanguage('javascript');
        else if (ext === 'ts' || ext === 'tsx') setLanguage('typescript');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleEditorKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isScanning) runAudit();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = textareaRef.current;
      if (!el) return;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const updated = code.substring(0, start) + '  ' + code.substring(end);
      setCode(updated);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      });
    }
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

  const issueLinesMap = {};
  (report?.issues || []).forEach((issue) => {
    if (issue.line && !issueLinesMap[issue.line]) {
      issueLinesMap[issue.line] = issue.severity;
    }
  });

  const getVerdictStyle = (verdict) => {
    if (verdict === 'APPROVE')
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    if (verdict === 'REVIEW NEEDED')
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
  };

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/40';
      case 'HIGH':
        return 'bg-orange-500/15 text-orange-300 border-orange-500/40';
      case 'MEDIUM':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
      default:
        return 'bg-sky-500/15 text-sky-300 border-sky-500/40';
    }
  };

  const getSeverityAccent = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return 'border-l-rose-500';
      case 'HIGH':
        return 'border-l-orange-500';
      case 'MEDIUM':
        return 'border-l-amber-500';
      default:
        return 'border-l-sky-500';
    }
  };

  const getLineDotColor = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-rose-500';
      case 'HIGH':
        return 'bg-orange-500';
      case 'MEDIUM':
        return 'bg-amber-400';
      default:
        return 'bg-sky-400';
    }
  };

  const lines = code.split('\n');
  const totalIssues = report?.issues?.length || 0;

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-200 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/90 bg-[#111622]/95 backdrop-blur px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <PrGuardianLogo className="w-9 h-9 shrink-0 shadow-lg shadow-indigo-500/20 rounded-xl" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                PR Guardian
              </h1>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                Gemini AI
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                  apiStatus === 'online'
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                    : apiStatus === 'offline'
                    ? 'bg-rose-500/10 text-rose-300 border-rose-500/25'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    apiStatus === 'online'
                      ? 'bg-emerald-400 animate-pulse'
                      : apiStatus === 'offline'
                      ? 'bg-rose-400'
                      : 'bg-slate-400'
                  }`}
                />
                {apiStatus === 'online'
                  ? 'API Online'
                  : apiStatus === 'offline'
                  ? 'API Offline'
                  : 'Checking API'}
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              AI-Powered Code Review, Security & Architecture Checker
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Sample Pills */}
          <div className="flex items-center bg-[#0b0f17] p-1 rounded-lg border border-slate-800">
            {Object.entries(SAMPLE_PRS).map(([key, sample]) => (
              <button
                key={key}
                onClick={() => handleSampleSelect(key)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  selectedSample === key
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {sample.shortName}
              </button>
            ))}
          </div>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Programming Language"
            className="bg-[#0b0f17] border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-medium rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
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
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/90">
        {/* Left Panel: Code Input */}
        <section className="flex flex-col min-h-[460px] lg:h-[calc(100vh-65px)] bg-[#0b0f17]">
          <div className="px-4 sm:px-5 py-2.5 border-b border-slate-800/90 flex items-center justify-between gap-2 bg-[#0f141f]">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-300 uppercase">
              <FileCode2 className="w-4 h-4 text-indigo-400" />
              Git Diff / Code Snippet
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
                {lines.length} lines · {code.length} chars
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept=".ts,.tsx,.js,.jsx,.py,.sql,.php,.diff,.patch,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/70 transition cursor-pointer"
                title="Upload code or .diff file"
              >
                <Upload className="w-3.5 h-3.5 text-indigo-400" />
                Upload
              </button>

              <button
                onClick={() => copyText(code, 'code')}
                disabled={!code}
                className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700/80 disabled:opacity-40 text-slate-300 border border-slate-700/70 transition cursor-pointer"
                title="Copy code"
              >
                {copiedId === 'code' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex-1 flex overflow-auto bg-[#0b0f17] font-mono text-sm">
            {/* Line Numbers with Issue Indicators */}
            <div className="py-4 px-2.5 text-right text-slate-600 select-none border-r border-slate-800/60 bg-[#0d121c] min-w-[3.25rem]">
              {lines.map((_, i) => {
                const lineNum = i + 1;
                const issueSeverity = issueLinesMap[lineNum];
                const isFocused = focusedLine === lineNum;
                return (
                  <div
                    key={lineNum}
                    className={`leading-6 px-1.5 rounded flex items-center justify-end gap-1.5 ${
                      isFocused
                        ? 'bg-indigo-500/20 text-indigo-300 font-semibold'
                        : issueSeverity
                        ? 'text-slate-300'
                        : ''
                    }`}
                  >
                    {issueSeverity && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${getLineDotColor(
                          issueSeverity
                        )}`}
                        title={`${issueSeverity} issue on line ${lineNum}`}
                      />
                    )}
                    <span>{lineNum}</span>
                  </div>
                );
              })}
            </div>

            {/* Editable Code Area */}
            <textarea
              ref={textareaRef}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setSelectedSample('');
              }}
              onKeyDown={handleEditorKeyDown}
              spellCheck={false}
              placeholder="Paste your Git diff or code snippet here..."
              className="flex-1 p-4 bg-transparent text-slate-100 leading-6 resize-none focus:outline-none min-h-full placeholder:text-slate-600"
            />
          </div>

          {/* Left Footer Actions */}
          <div className="px-4 sm:px-5 py-3 border-t border-slate-800/90 bg-[#111622] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setCode('');
                  setReport(null);
                  setError('');
                  setSelectedSample('');
                  setFocusedLine(null);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800/90 hover:bg-slate-700 border border-slate-700/70 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>

              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Keyboard className="w-3.5 h-3.5" />
                <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-slate-800 border border-slate-700 text-slate-300">
                  Ctrl/⌘ + Enter
                </kbd>
                to audit
              </span>
            </div>

            <button
              onClick={runAudit}
              disabled={isScanning}
              className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 transition cursor-pointer shadow-lg shadow-indigo-600/25"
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
        <section className="flex flex-col min-h-[460px] lg:h-[calc(100vh-65px)] bg-[#0b0f17]">
          <div className="px-4 sm:px-5 py-2.5 border-b border-slate-800/90 flex items-center justify-between bg-[#0f141f]">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-300 uppercase">
              <Code2 className="w-4 h-4 text-emerald-400" />
              Audit Report
            </div>
            {report && (
              <button
                onClick={() => copyText(report.pr_comment_markdown, 'md')}
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-md bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 transition cursor-pointer"
              >
                {copiedId === 'md' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied Markdown!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy PR Comment
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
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
              <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
                <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 mb-4 shadow-lg shadow-indigo-500/5">
                  <ShieldAlert className="w-9 h-9 text-indigo-400" />
                </div>
                <h2 className="text-lg font-bold text-white">
                  Ready to Audit Your Code
                </h2>
                <p className="text-sm text-slate-400 max-w-md mt-1.5">
                  Select a sample PR above or paste your own Git diff, then run an
                  instant AI security & architecture review.
                </p>

                <button
                  onClick={runAudit}
                  className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition cursor-pointer shadow-md shadow-indigo-600/25"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Audit Current Snippet
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mt-7 text-left">
                  {CAPABILITIES.map((cap) => {
                    const Icon = cap.icon;
                    return (
                      <div
                        key={cap.title}
                        className="p-3.5 rounded-xl bg-[#111622] border border-slate-800/90 flex items-start gap-3"
                      >
                        <div className={`p-2 rounded-lg border shrink-0 ${cap.color}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-xs font-semibold text-slate-200">
                            {cap.title}
                          </h3>
                          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                            {cap.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {isScanning && (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 py-10 space-y-5">
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
                    <Sparkles className="w-7 h-7 text-indigo-400 animate-spin" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Auditing Code with Gemini AI...
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Inspecting security flaws, N+1 queries & generating diff fixes
                  </p>
                </div>
                <div className="w-full max-w-xs space-y-2 text-left">
                  {[
                    'Parsing syntax & control flow',
                    'Scanning OWASP & performance patterns',
                    'Building structured PR report',
                  ].map((step, i) => (
                    <div
                      key={step}
                      className="flex items-center gap-2.5 text-xs text-slate-400 bg-[#111622] border border-slate-800/80 px-3 py-2 rounded-lg"
                    >
                      <span
                        className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"
                        style={{ animationDelay: `${i * 200}ms` }}
                      />
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {report && !isScanning && (
              <>
                {/* Score & Verdict Card */}
                <div className="p-4 sm:p-5 rounded-xl bg-[#111622] border border-slate-800/90 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <ScoreRing score={report.score} />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full border ${getVerdictStyle(
                            report.verdict
                          )}`}
                        >
                          {report.verdict}
                        </span>
                        <span className="text-xs text-slate-500">
                          {totalIssues} {totalIssues === 1 ? 'issue' : 'issues'} detected
                        </span>
                      </div>
                      <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                        {report.summary}
                      </p>
                    </div>
                  </div>

                  {/* Mini Severity Distribution Bar */}
                  {totalIssues > 0 && (
                    <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden flex">
                      {counts.CRITICAL > 0 && (
                        <div
                          className="bg-rose-500 h-full"
                          style={{ width: `${(counts.CRITICAL / totalIssues) * 100}%` }}
                          title={`Critical: ${counts.CRITICAL}`}
                        />
                      )}
                      {counts.HIGH > 0 && (
                        <div
                          className="bg-orange-500 h-full"
                          style={{ width: `${(counts.HIGH / totalIssues) * 100}%` }}
                          title={`High: ${counts.HIGH}`}
                        />
                      )}
                      {counts.MEDIUM > 0 && (
                        <div
                          className="bg-amber-400 h-full"
                          style={{ width: `${(counts.MEDIUM / totalIssues) * 100}%` }}
                          title={`Medium: ${counts.MEDIUM}`}
                        />
                      )}
                      {counts.LOW > 0 && (
                        <div
                          className="bg-sky-400 h-full"
                          style={{ width: `${(counts.LOW / totalIssues) * 100}%` }}
                          title={`Low: ${counts.LOW}`}
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-2">
                  {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((tab) => {
                    const count = tab === 'ALL' ? totalIssues : counts[tab];
                    return (
                      <button
                        key={tab}
                        onClick={() => setFilter(tab)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                          filter === tab
                            ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                            : 'bg-[#111622] text-slate-400 border-slate-800 hover:border-slate-600 hover:text-slate-200'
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
                        onClick={() => setFocusedLine(issue.line)}
                        className={`rounded-xl bg-[#111622] border border-slate-800/90 border-l-4 ${getSeverityAccent(
                          issue.severity
                        )} overflow-hidden transition hover:border-slate-700`}
                      >
                        <div className="p-4 border-b border-slate-800/80">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getSeverityBadge(
                                  issue.severity
                                )}`}
                              >
                                {issue.severity}
                              </span>
                              <span className="text-xs text-slate-400">
                                {issue.category}
                              </span>
                              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800/90 text-slate-300 border border-slate-700/70">
                                Line {issue.line}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  applyFixToEditor(issue, idx);
                                }}
                                className="text-xs font-medium px-2.5 py-1 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/25 flex items-center gap-1 cursor-pointer transition"
                                title="Replace vulnerable code in editor with suggested fix"
                              >
                                {appliedId === `apply-${idx}` ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" /> Applied
                                  </>
                                ) : (
                                  <>
                                    <Wand2 className="w-3.5 h-3.5" /> Apply Fix
                                  </>
                                )}
                              </button>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyText(issue.suggested_code, `fix-${idx}`);
                                }}
                                className="text-xs font-medium px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1 cursor-pointer transition"
                              >
                                {copiedId === `fix-${idx}` ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" /> Copy Fix
                                  </>
                                )}
                              </button>
                            </div>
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
                          <div className="bg-rose-950/30 text-rose-300 px-4 py-2.5 overflow-x-auto whitespace-pre">
                            - {issue.original_code}
                          </div>
                          <div className="bg-emerald-950/30 text-emerald-300 px-4 py-2.5 overflow-x-auto whitespace-pre">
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
