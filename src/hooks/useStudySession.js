import { useState, useEffect, useCallback } from 'react';
import { generateStudySet, AIParseError } from '../services/aiService';

const STORAGE_KEY = 'mindforge_study_sessions_v1';

export function useStudySession() {
  const [inputText, setInputText] = useState('');
  const [cardCount, setCardCount] = useState(5);
  const [quizCount, setQuizCount] = useState(5);
  const [chaosMode, setChaosMode] = useState('none'); // 'none' | 'malformed_json' | 'wrong_schema' | 'slow_network' | 'server_error' | 'rate_limit'

  // Current session & AI response data
  const [studyData, setStudyData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Active tab inside session: 'flashcards' | 'quiz' | 'concepts'
  const [activeTab, setActiveTab] = useState('flashcards');

  // Flashcard specific states
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCardIds, setMasteredCardIds] = useState(new Set());

  // Quiz specific states
  const [userAnswers, setUserAnswers] = useState({}); // { [qId]: selectedIndex }
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [isRetestingWrong, setIsRetestingWrong] = useState(false);

  // Checklist items completion state
  const [completedChecklist, setCompletedChecklist] = useState(new Set());

  // Session history (stored in localStorage)
  const [sessions, setSessions] = useState([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Load saved sessions on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setSessions(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Failed to parse saved sessions from localStorage:', e);
    }
  }, []);

  // Save session helper
  const saveSessionToStorage = useCallback((newStudyData) => {
    if (!newStudyData) return;
    try {
      setSessions((prev) => {
        const updated = [
          {
            id: `session-${Date.now()}`,
            timestamp: new Date().toISOString(),
            data: newStudyData
          },
          ...prev.filter((s) => s.data?.topicTitle !== newStudyData.topicTitle).slice(0, 19)
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  }, []);

  // Submit initial request
  const handleGenerate = async (overrideText = null) => {
    const textToUse = overrideText !== null ? overrideText : inputText;
    if (!textToUse.trim()) return;

    setIsLoading(true);
    setError(null);
    setIsFlipped(false);
    setCurrentCardIndex(0);
    setUserAnswers({});
    setIsQuizSubmitted(false);
    setIsRetestingWrong(false);
    setCompletedChecklist(new Set());

    try {
      const result = await generateStudySet({
        text: textToUse,
        cardCount,
        quizCount,
        chaosMode
      });

      setStudyData(result);
      saveSessionToStorage(result);
    } catch (err) {
      if (err.code !== 'ABORTED') {
        setError(err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Refinement Loop (Follow-up prompt modifying existing data)
  const handleRefine = async (refinementPrompt) => {
    if (!studyData || !refinementPrompt.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await generateStudySet({
        text: inputText,
        cardCount,
        quizCount,
        refinementPrompt,
        existingData: studyData,
        chaosMode
      });

      setStudyData(result);
      saveSessionToStorage(result);
    } catch (err) {
      if (err.code !== 'ABORTED') {
        setError(err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle flashcard mastery
  const toggleCardMastery = (cardId) => {
    setMasteredCardIds((prev) => {
      const next = new Set(prev);
      if (next.has(cardId)) {
        next.delete(cardId);
      } else {
        next.add(cardId);
      }
      return next;
    });
  };

  // Answer quiz question
  const selectQuizAnswer = (questionId, optionIndex) => {
    if (isQuizSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  // Reset & Re-test wrong answers
  const startRetestWrongAnswers = () => {
    if (!studyData?.quiz) return;
    setIsRetestingWrong(true);
    setIsQuizSubmitted(false);
    
    // Filter user answers to retain only incorrect ones to reset
    const newAnswers = {};
    studyData.quiz.forEach((q) => {
      const prevAns = userAnswers[q.id];
      if (prevAns === q.correctIndex) {
        // Keep correct answers intact
        newAnswers[q.id] = prevAns;
      }
      // Wrong answers remain cleared in newAnswers so user can retry them
    });
    setUserAnswers(newAnswers);
  };

  // Toggle checklist item
  const toggleChecklistItem = (index) => {
    setCompletedChecklist((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  // Load past session
  const loadSavedSession = (session) => {
    if (session?.data) {
      setStudyData(session.data);
      setInputText(session.data.summary || '');
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setUserAnswers({});
      setIsQuizSubmitted(false);
      setIsRetestingWrong(false);
      setError(null);
      setIsHistoryOpen(false);
    }
  };

  // Delete session from history
  const deleteSavedSession = (sessionId) => {
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== sessionId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  return {
    inputText,
    setInputText,
    cardCount,
    setCardCount,
    quizCount,
    setQuizCount,
    chaosMode,
    setChaosMode,
    studyData,
    isLoading,
    error,
    activeTab,
    setActiveTab,
    currentCardIndex,
    setCurrentCardIndex,
    isFlipped,
    setIsFlipped,
    masteredCardIds,
    toggleCardMastery,
    userAnswers,
    selectQuizAnswer,
    isQuizSubmitted,
    setIsQuizSubmitted,
    isRetestingWrong,
    startRetestWrongAnswers,
    completedChecklist,
    toggleChecklistItem,
    sessions,
    isHistoryOpen,
    setIsHistoryOpen,
    handleGenerate,
    handleRefine,
    loadSavedSession,
    deleteSavedSession,
  };
}
