# 🛡️ PR Guardian — AI-Powered Code Review & Architecture Checker

![PR Guardian Preview](./docs/screenshot.png)

**PR Guardian** is a lightweight, developer-first code review tool powered by the **Google Gemini API** (`gemini-3.5-flash-lite`) with **Structured JSON Output**. Instead of returning a generic chat wall of text, it analyzes Git diffs and code snippets for security vulnerabilities, performance bottlenecks (like N+1 queries), and error-handling issues—producing actionable risk scores, severity badges, before/after code diffs, and copyable GitHub PR comments.

---

## 🎯 Problem Statement & Objectives

- **Manual first-pass reviews are slow:** Senior engineers spend repetitive time catching SQL injections, missing validations, and N+1 queries.
- **Generic AI chats lack structure:** Unstructured prose is hard to scan and difficult to turn into GitHub PR comments.
- **Objective:** Deliver fast, structured, zero-fluff code audits with exact line references, deterministic UI badges (`APPROVE`, `REVIEW NEEDED`, `BLOCK`), and a 1-click Markdown export.

---

## ✨ Key Features

- **Structured AI Audit Engine:** Uses Gemini's `responseSchema` to guarantee strict JSON output (`score`, `verdict`, `summary`, `issues[]`, `pr_comment_markdown`).
- **Sample PR Presets:** Built-in realistic demos (*Auth & SQL Injection*, *N+1 Query & Perf*, *Clean Refund API*) so reviewers and hiring teams can test immediately with zero setup.
- **Severity Filtering:** Filter findings by `ALL`, `CRITICAL`, `HIGH`, `MEDIUM`, or `LOW`.
- **Before / After Code Diffs:** Highlighted red/green diff blocks with a 1-click **Copy Fix** button.
- **GitHub PR Comment Export:** 1-click copy of a formatted Markdown audit summary ready to paste into GitHub Pull Requests.

---

## 🏗️ System Architecture

```text
[ User / Developer ]
         │
         ▼
[ React + Vite + Tailwind CSS ]  (Split-screen UI, Diff Viewer, Sample PRs)
         │  POST /api/review { language, code }
         ▼
[ Node.js + Express + TypeScript ] (Input validation, env key protection)
         │
         ▼
[ Google Gemini API (gemini-3.5-flash-lite) ] (Structured JSON Schema)
         │  200 OK { score, verdict, issues[], pr_comment_markdown }
         ▼
[ Audit Report Dashboard ] (Risk Gauge, Severity Filters, Copy Markdown)
