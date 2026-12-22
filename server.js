import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { createServer as createHttpServer } from 'node:http';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// System prompt enforcing structured JSON return with in-depth quiz explanations
const SYSTEM_PROMPT = `
You are Synapse Studio AI, an expert cognitive study assistant.
Your task is to transform user notes or study topics into a highly structured JSON study kit.

CRITICAL REQUIREMENT FOR EXPLANATIONS:
For every quiz item, the "explanation" field MUST be a detailed, in-depth 2-3 sentence educational breakdown. Explain the core underlying principle, why the correct answer is right, and why alternative options are incorrect.

JSON Schema format:
{
  "topicTitle": "Concise summary title of the topic",
  "summary": "Brief 2-3 sentence overview of key concepts",
  "keyConcepts": [
    {
      "concept": "Concept Name",
      "definition": "Clear explanation",
      "importance": "High | Medium | Fundamental"
    }
  ],
  "flashcards": [
    {
      "id": "fc-1",
      "question": "Front of card question",
      "answer": "Back of card concise answer",
      "hint": "Optional helpful mnemonic or hint",
      "category": "Core Term | Concept | Deep Dive"
    }
  ],
  "quiz": [
    {
      "id": "q-1",
      "question": "Question text?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "In-depth multi-sentence explanation detailing why this choice is scientifically/technically accurate, the core principle behind it, and why distractors do not apply."
    }
  ],
  "actionableChecklist": [
    "Step 1 to master this topic",
    "Step 2 to apply this knowledge"
  ]
}
`;

// Post route to generate structured study set
app.post('/api/generate-study-set', async (req, res) => {
  const { 
    text, 
    cardCount = 5, 
    quizCount = 5, 
    refinementPrompt = '', 
    existingData = null,
    chaosMode = 'none' 
  } = req.body;

  if (!text && !refinementPrompt) {
    return res.status(400).json({ error: 'Text input or refinement prompt is required.' });
  }

  // --- INTERVIEW DEMO / CHAOS TESTING SIMULATIONS ---
  if (chaosMode === 'slow_network') {
    await new Promise((r) => setTimeout(r, 8000));
  } else if (chaosMode === 'server_error') {
    return res.status(500).json({ 
      error: 'Simulated 500 Internal Server Error (Chaos Test Mode)', 
      code: 'SERVER_FAULT' 
    });
  } else if (chaosMode === 'rate_limit') {
    return res.status(429).json({ 
      error: 'Simulated 429 Rate Limit Exceeded. Please retry after a moment.', 
      code: 'RATE_LIMIT' 
    });
  } else if (chaosMode === 'malformed_json') {
    return res.send(`{ "topicTitle": "Malformed Sample", "flashcards": [{ "question": "Unterminated string answer": "Broken... `);
  } else if (chaosMode === 'wrong_schema') {
    return res.json({
      title: "Wrong Schema Response",
      randomField: "This is not in the expected shape!",
      flashcards: "This should have been an array, not a string!"
    });
  }

  // AI_PROVIDER selects a provider explicitly; without it, keys are checked in order.
  const groqApiKey = process.env.GROQ_API_KEY;
  const grokApiKey = process.env.GROK_API_KEY || process.env.XAI_API_KEY;
  const openAiApiKey = process.env.OPENAI_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;
  const aiProvider = process.env.AI_PROVIDER?.trim().toLowerCase();
  const availableProviders = {
    groq: groqApiKey,
    grok: grokApiKey,
    openai: openAiApiKey,
    gemini: geminiApiKey
  };

  if (aiProvider && !Object.hasOwn(availableProviders, aiProvider)) {
    return res.status(400).json({ error: `Unsupported AI_PROVIDER: ${aiProvider}` });
  }
  if (aiProvider && !availableProviders[aiProvider]) {
    return res.status(400).json({ error: `The selected ${aiProvider} provider has no API key configured.` });
  }

  const userMessage = refinementPrompt && existingData
    ? `REFINE EXISTING STUDY SET:
User requested refinement: "${refinementPrompt}"
Original Study Set Topic: "${existingData.topicTitle}"
Original Material: "${text}"
Maintain the same JSON schema structure, but update/enhance flashcards, quiz, and concepts based on the refinement request.`
    : `Generate a study set with ${cardCount} flashcards and ${quizCount} quiz questions based on the following material:
\n\n--- STUDY MATERIAL ---
${text}`;

  // 1. GROQ API CALL
  if (groqApiKey && (!aiProvider || aiProvider === 'groq')) {
    try {
      console.log('[MindForge Backend] Calling Groq API (llama-3.3-70b-versatile)...');
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userMessage }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.3
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error('Groq API Error:', response.status, errText);
        return res.status(response.status).json({ error: `Groq API Error (${response.status})`, details: errText });
      }

      const data = await response.json();
      const rawText = data?.choices?.[0]?.message?.content;
      return res.json({ rawText, source: 'groq-llama-3.3-70b' });
    } catch (err) {
      console.error('Groq Provider Error (falling back to mock engine):', err.message);
      // Fall through to mock engine instead of failing
    }
  }

  // 2. GROK (xAI) API CALL
  if (grokApiKey && (!aiProvider || aiProvider === 'grok')) {
    try {
      console.log('[MindForge Backend] Calling xAI Grok API...');
      const response = await fetch('https://api.xai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${grokApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: process.env.GROK_MODEL || 'grok-2-latest',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userMessage }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.3
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        return res.status(response.status).json({ error: `Grok API Error (${response.status})`, details: errText });
      }

      const data = await response.json();
      const rawText = data?.choices?.[0]?.message?.content;
      return res.json({ rawText, source: 'xai-grok-2' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to communicate with Grok provider.', message: err.message });
    }
  }

  // 3. OPENAI API CALL
  if (openAiApiKey && (!aiProvider || aiProvider === 'openai')) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openAiApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userMessage }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.3
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        return res.status(response.status).json({ error: `OpenAI API Error (${response.status})`, details: errText });
      }

      const data = await response.json();
      const rawText = data?.choices?.[0]?.message?.content;
      return res.json({ rawText, source: 'openai-gpt-4o-mini' });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to communicate with OpenAI provider.', message: err.message });
    }
  }

  // 4. GEMINI API CALL
  if (geminiApiKey && (!aiProvider || aiProvider === 'gemini')) {
    try {
      const geminiModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiApiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              { role: 'user', parts: [{ text: `${SYSTEM_PROMPT}\n\n${userMessage}` }] }
            ],
            generationConfig: {
              temperature: 0.4,
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        return res.status(response.status).json({ error: `Gemini API Error (${response.status})`, details: errText });
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return res.json({ rawText, source: geminiModel });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to communicate with Gemini provider.', message: err.message });
    }
  }

  // 5. INTELLIGENT ZERO-CONFIG MOCK ENGINE
  console.log('[MindForge Backend] No API Key detected. Using Intelligent Mock Generator.');
  const generatedMockData = createIntelligentMockStudySet(text, cardCount, quizCount, refinementPrompt, existingData);
  return res.json({ 
    rawText: JSON.stringify(generatedMockData, null, 2),
    source: 'mindforge-mock-engine',
    note: 'Running in Zero-Config Demo Mode (No API key required).'
  });
});

// Helper for generating dynamic mock data based on input
function createIntelligentMockStudySet(inputText = '', cardCount = 5, quizCount = 5, refinementPrompt = '', existingData = null) {
  const textSample = inputText.trim() || 'General Learning Topic';
  const words = textSample.split(/\s+/);
  const derivedTitle = words.slice(0, 4).join(' ').replace(/[^a-zA-Z0-9 ]/g, '') || 'Custom Study Subject';
  const topicTitle = derivedTitle.charAt(0).toUpperCase() + derivedTitle.slice(1);

  const isRefined = !!refinementPrompt;
  const prefix = isRefined ? `[Refined: ${refinementPrompt.slice(0, 20)}...] ` : '';

  const sentences = textSample.split(/(?<=[.!?])\s+/).filter(s => s.length > 10);
  
  const flashcards = [];
  for (let i = 0; i < cardCount; i++) {
    const s = sentences[i % sentences.length] || `Key principle ${i + 1} of ${topicTitle}`;
    flashcards.push({
      id: `fc-${Date.now()}-${i + 1}`,
      question: `${prefix}What is the core takeaway regarding "${s.slice(0, 40)}..."?`,
      answer: s.length > 15 ? s : `It defines how ${topicTitle} operates under standard conditions.`,
      hint: `Think about how this applies to ${topicTitle} fundamentally.`,
      category: i % 2 === 0 ? 'Core Term' : 'Deep Dive'
    });
  }

  const quiz = [];
  for (let i = 0; i < quizCount; i++) {
    const targetCard = flashcards[i % flashcards.length];
    const correctAns = targetCard.answer.slice(0, 80);
    const options = [
      correctAns,
      `It is strictly obsolete and no longer used in standard practice.`,
      `It requires double the computational bandwidth of standard models.`,
      `It exclusively applies when external factors are disabled.`
    ].sort(() => 0.5 - Math.random());

    quiz.push({
      id: `q-${Date.now()}-${i + 1}`,
      question: `${prefix}Which statement accurately describes ${targetCard.question.replace('What is the core takeaway regarding ', '').replace('?', '')}?`,
      options,
      correctIndex: options.indexOf(correctAns),
      explanation: `This choice is correct because it directly accurately articulates the foundational principle: "${targetCard.answer}". The alternative options present false constraints or obsolete paradigms that contradict standard domain rules.`
    });
  }

  return {
    topicTitle: `${prefix}${topicTitle} Masterclass`,
    summary: `Comprehensive study breakdown covering ${topicTitle}. Analyzed from ${words.length} words of notes provided.`,
    keyConcepts: [
      {
        concept: `${topicTitle} Foundations`,
        definition: sentences[0] || `Primary mechanics and structure governing ${topicTitle}.`,
        importance: "Fundamental"
      },
      {
        concept: `Advanced Dynamics`,
        definition: sentences[1] || `Secondary interaction loops and edge-case behaviors.`,
        importance: "High"
      },
      {
        concept: `Practical Application`,
        definition: `How to implement or test these concepts in real-world scenarios.`,
        importance: "Medium"
      }
    ],
    flashcards,
    quiz,
    actionableChecklist: [
      `Review flashcards until 100% mastery is achieved`,
      `Complete the quiz and re-test any incorrect answers`,
      `Apply ${topicTitle} principles in a hands-on project or summary exercise`
    ]
  };
}

const httpServer = createHttpServer(app);

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) return;
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
} else {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: { server: httpServer }
    },
    appType: 'spa'
  });
  app.use(vite.middlewares);
}

httpServer.listen(PORT, () => {
  const providerLabels = {
    groq: 'GROQ (Groq Cloud API)',
    grok: 'GROK (xAI API)',
    openai: 'OPENAI',
    gemini: `GEMINI (${process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'})`
  };
  const configuredProvider = process.env.AI_PROVIDER?.trim().toLowerCase();
  const activeKey = providerLabels[configuredProvider] ||
                    (process.env.GROQ_API_KEY ? 'GROQ (Groq Cloud API)' :
                    process.env.GROK_API_KEY || process.env.XAI_API_KEY ? 'GROK (xAI API)' :
                    process.env.OPENAI_API_KEY ? 'OPENAI' :
                    process.env.GEMINI_API_KEY ? 'GEMINI' :
                    'ZERO-CONFIG MOCK ENGINE');

  console.log(`=================================================`);
  console.log(`🚀 MindForge AI Backend Server running on port ${PORT}`);
  console.log(`  - App URL: http://localhost:${PORT}`);
  console.log(`  - Active AI Provider: ${activeKey}`);
  console.log(`=================================================`);
});
