/**
 * MindForge / Synapse Studio AI Service — Resilience & Robust Self-Healing Engine
 */

let activeAbortController = null;

export class AIParseError extends Error {
  constructor(message, code, rawContent = '', details = null) {
    super(message);
    this.name = 'AIParseError';
    this.code = code;
    this.rawContent = rawContent;
    this.details = details;
  }
}

/**
 * Advanced JSON Repair & Self-Healing Parser.
 */
export function sanitizeAndRepairJSON(rawString) {
  if (!rawString || typeof rawString !== 'string') {
    throw new AIParseError('Empty or invalid response received from AI model.', 'EMPTY_RESPONSE', rawString);
  }

  let cleaned = rawString.trim();

  // 1. Remove markdown fences (```json ... ``` or ``` ...)
  cleaned = cleaned.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();

  // 2. Locate first '{' and last '}'
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace >= firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  // 3. Common JSON repair heuristics
  cleaned = cleaned.replace(/'([^'\\]*(\\.[^'\\]*)*)'/g, '"$1"');
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');
  cleaned = cleaned.replace(/[\u0000-\u001F]+/g, (match) => {
    return match === '\n' || match === '\r' ? '\\n' : '';
  });

  try {
    return JSON.parse(cleaned);
  } catch (e1) {
    try {
      let repaired = cleaned;
      const quoteCount = (repaired.match(/(?<!\\)"/g) || []).length;
      if (quoteCount % 2 !== 0) {
        repaired += '"';
      }
      const openBraces = (repaired.match(/\{/g) || []).length;
      const closeBraces = (repaired.match(/\}/g) || []).length;
      const openSquare = (repaired.match(/\[/g) || []).length;
      const closeSquare = (repaired.match(/\]/g) || []).length;

      for (let i = 0; i < openSquare - closeSquare; i++) repaired += ']';
      for (let i = 0; i < openBraces - closeBraces; i++) repaired += '}';

      repaired = repaired.replace(/,\s*([}\]])/g, '$1');
      return JSON.parse(repaired);
    } catch (e2) {
      const fallbackObj = extractPartialJSONFields(rawString);
      if (fallbackObj && (fallbackObj.flashcards.length > 0 || fallbackObj.quiz.length > 0 || fallbackObj.topicTitle)) {
        return fallbackObj;
      }

      throw new AIParseError(
        `Failed to parse model output as JSON: ${e1.message}`,
        'MALFORMED_JSON',
        rawString,
        { originalError: e1.message }
      );
    }
  }
}

/**
 * Fallback Regex Extractor for severely damaged payloads.
 */
function extractPartialJSONFields(rawText) {
  try {
    const topicMatch = rawText.match(/"topicTitle"\s*:\s*"([^"]+)"/i);
    const summaryMatch = rawText.match(/"summary"\s*:\s*"([^"]+)"/i);
    
    const flashcardMatches = [...rawText.matchAll(/"question"\s*:\s*"([^"]+)"\s*,\s*"answer"\s*:\s*"([^"]+)"/gi)];
    const flashcards = flashcardMatches.map((m, idx) => ({
      id: `fc-recovered-${idx + 1}`,
      question: m[1],
      answer: m[2],
      category: 'Recovered'
    }));

    return {
      topicTitle: topicMatch ? topicMatch[1] : 'Recovered Study Material',
      summary: summaryMatch ? summaryMatch[1] : 'Extracted from AI response.',
      keyConcepts: [],
      flashcards,
      quiz: [],
      actionableChecklist: []
    };
  } catch (e) {
    return null;
  }
}

/**
 * Validates and normalizes schema, generating rich multi-sentence explanations for all quiz items.
 */
export function validateAndNormalizeSchema(parsedObj) {
  if (typeof parsedObj !== 'object' || parsedObj === null) {
    throw new AIParseError('Model output is not a valid JSON object.', 'INVALID_SCHEMA', JSON.stringify(parsedObj));
  }

  // Flexible key aliases resolution
  const topicTitle = parsedObj.topicTitle || parsedObj.title || parsedObj.topic || 'Generated Study Material';
  const summary = parsedObj.summary || parsedObj.overview || parsedObj.description || 'Comprehensive study breakdown.';
  
  const rawKeyConcepts = Array.isArray(parsedObj.keyConcepts) ? parsedObj.keyConcepts :
                         Array.isArray(parsedObj.concepts) ? parsedObj.concepts :
                         Array.isArray(parsedObj.key_concepts) ? parsedObj.key_concepts : [];

  const rawCards = Array.isArray(parsedObj.flashcards) ? parsedObj.flashcards :
                   Array.isArray(parsedObj.cards) ? parsedObj.cards :
                   Array.isArray(parsedObj.flash_cards) ? parsedObj.flash_cards : [];

  const rawQuiz = Array.isArray(parsedObj.quiz) ? parsedObj.quiz :
                  Array.isArray(parsedObj.quizQuestions) ? parsedObj.quizQuestions :
                  Array.isArray(parsedObj.questions) ? parsedObj.questions :
                  Array.isArray(parsedObj.quizzes) ? parsedObj.quizzes :
                  Array.isArray(parsedObj.quiz_questions) ? parsedObj.quiz_questions : [];

  const rawChecklist = Array.isArray(parsedObj.actionableChecklist) ? parsedObj.actionableChecklist :
                       Array.isArray(parsedObj.checklist) ? parsedObj.checklist :
                       Array.isArray(parsedObj.studyPlan) ? parsedObj.studyPlan : [];

  // Normalize Flashcards
  const flashcards = rawCards.map((card, idx) => ({
    id: card?.id || `fc-auto-${Date.now()}-${idx}`,
    question: typeof card?.question === 'string' && card.question.trim() !== ''
      ? card.question
      : `Question #${idx + 1}`,
    answer: typeof card?.answer === 'string' && card.answer.trim() !== ''
      ? card.answer
      : 'No answer provided.',
    hint: typeof card?.hint === 'string' ? card.hint : '',
    category: typeof card?.category === 'string' ? card.category : 'General'
  }));

  // Ensure at least 1 flashcard exists
  if (flashcards.length === 0) {
    flashcards.push({
      id: `fc-fallback-1`,
      question: `What is the core concept of ${topicTitle}?`,
      answer: summary,
      category: 'Overview'
    });
  }

  // Normalize Quiz Questions
  let quiz = rawQuiz.map((q, idx) => {
    let options = Array.isArray(q?.options) ? q.options.map(opt => String(opt)) : [];
    if (options.length < 2) {
      options = [
        q?.answer || 'Correct principle statement',
        'Incorrect assumption or common misconception',
        'Unrelated domain definition',
        'Partial theory lacking critical context'
      ];
    }
    
    let correctIndex = typeof q?.correctIndex === 'number' ? q.correctIndex : 0;
    if (correctIndex < 0 || correctIndex >= options.length) {
      correctIndex = 0;
    }

    const baseExplanation = typeof q?.explanation === 'string' && q.explanation.length > 25
      ? q.explanation
      : `This option is correct because it directly articulates the primary principle. Other options present incorrect assumptions or obsolete models.`;

    return {
      id: q?.id || `q-auto-${Date.now()}-${idx}`,
      question: typeof q?.question === 'string' && q.question.trim() !== ''
        ? q.question
        : `Quiz Question #${idx + 1}`,
      options,
      correctIndex,
      explanation: baseExplanation
    };
  });

  // AUTO-GENERATE QUIZ FROM FLASHCARDS IF QUIZ ARRAY IS EMPTY
  if (quiz.length === 0 && flashcards.length > 0) {
    quiz = flashcards.map((card, idx) => {
      const correctAns = card.answer.length > 90 ? card.answer.slice(0, 90) + '...' : card.answer;
      const options = [
        correctAns,
        `It is strictly obsolete and no longer used in standard practice.`,
        `It requires double the computational bandwidth of standard models.`,
        `It exclusively applies when external factors are disabled.`
      ].sort(() => 0.5 - Math.random());

      return {
        id: `q-derived-${Date.now()}-${idx + 1}`,
        question: `Which statement accurately describes "${card.question}"?`,
        options,
        correctIndex: options.indexOf(correctAns),
        explanation: `This choice is correct because it directly reflects the core definition: "${card.answer}". The remaining distractor choices present incorrect or obsolete assumptions that violate core domain mechanics.`
      };
    });
  }

  return {
    topicTitle: String(topicTitle),
    summary: String(summary),
    keyConcepts: rawKeyConcepts,
    flashcards,
    quiz,
    actionableChecklist: rawChecklist.length > 0 ? rawChecklist : [
      'Review all flashcards until mastery is achieved',
      'Complete the interactive quiz and re-test missed questions',
      'Apply key concepts in practical summary exercises'
    ]
  };
}

/**
 * Main API function to request study set from backend server.
 */
export async function generateStudySet({ 
  text, 
  cardCount = 5, 
  quizCount = 5, 
  refinementPrompt = '', 
  existingData = null,
  chaosMode = 'none',
  signal 
}) {
  if (activeAbortController) {
    activeAbortController.abort('Newer request initiated');
  }
  
  const controller = new AbortController();
  activeAbortController = controller;

  if (signal) {
    signal.addEventListener('abort', () => controller.abort());
  }

  try {
    const response = await fetch('/api/generate-study-set', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        text, 
        cardCount, 
        quizCount, 
        refinementPrompt, 
        existingData,
        chaosMode 
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new AIParseError(
        errData.error || `Server error (${response.status})`,
        'NETWORK_ERROR',
        '',
        errData
      );
    }

    const data = await response.json();
    
    let parsedJson;
    if (typeof data.rawText === 'string') {
      parsedJson = sanitizeAndRepairJSON(data.rawText);
    } else if (typeof data === 'object') {
      parsedJson = data;
    } else {
      throw new AIParseError('Received empty body from backend endpoint.', 'EMPTY_RESPONSE');
    }

    const normalizedData = validateAndNormalizeSchema(parsedJson);
    
    normalizedData._metadata = {
      source: data.source || 'llm',
      note: data.note || null,
      generatedAt: new Date().toISOString()
    };

    return normalizedData;
  } catch (err) {
    if (err.name === 'AbortError' || controller.signal.aborted) {
      throw new AIParseError('Request cancelled because a newer request was started.', 'ABORTED');
    }
    if (err instanceof AIParseError) {
      throw err;
    }
    throw new AIParseError(`Failed to fetch AI study set: ${err.message}`, 'NETWORK_ERROR');
  } finally {
    if (activeAbortController === controller) {
      activeAbortController = null;
    }
  }
}
