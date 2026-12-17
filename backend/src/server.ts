import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'pr-guardian-backend' });
});

app.post('/api/review', async (req, res) => {
  try {
    const { language, code } = req.body;
    if (!code || typeof code !== 'string') {
      return res.status(400).json({ error: 'Code/diff input is required.' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `You are PR Guardian, a senior staff software engineer and security auditor.
Analyze the following ${language || 'code'} snippet or Git diff for security vulnerabilities, performance bottlenecks (e.g. N+1 queries), error handling, and clean-code issues.

Code to review:
${code}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: '0 to 100 code health score' },
            verdict: { type: Type.STRING, enum: ['APPROVE', 'REVIEW NEEDED', 'BLOCK'] },
            summary: { type: Type.STRING },
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  line: { type: Type.INTEGER },
                  severity: { type: Type.STRING, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] },
                  category: { type: Type.STRING },
                  title: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  original_code: { type: Type.STRING },
                  suggested_code: { type: Type.STRING },
                },
                required: ['line', 'severity', 'category', 'title', 'explanation', 'original_code', 'suggested_code'],
              },
            },
            pr_comment_markdown: { type: Type.STRING },
          },
          required: ['score', 'verdict', 'summary', 'issues', 'pr_comment_markdown'],
        },
      },
    });

    const data = JSON.parse(response.text!);
    res.json(data);
  } catch (err: any) {
    console.error('Review error:', err);
    res.status(500).json({
      error: err?.message || 'Failed to analyze PR with Gemini.',
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`PR Guardian API running on port ${PORT}`));

 