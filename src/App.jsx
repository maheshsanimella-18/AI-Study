import React, { useState, useEffect, useRef } from 'react';
import { useStudySession } from './hooks/useStudySession';
import Header from './components/Header';
import InputForm from './components/InputForm';
import RefinementBar from './components/RefinementBar';
import FlashcardDeck from './components/FlashcardDeck';
import QuizEngine from './components/QuizEngine';
import SummaryMindmap from './components/SummaryMindmap';
import ChaosControlPanel from './components/ChaosControlPanel';
import ErrorStateDisplay from './components/ErrorStateDisplay';
import SessionHistoryDrawer from './components/SessionHistoryDrawer';

import { Layers, HelpCircle, BookOpen, BrainCircuit } from 'lucide-react';

export default function App() {
  const [isChaosOpen, setIsChaosOpen] = useState(false);

  const cursorDotRef = useRef(null);
  const cursorFollowerRef = useRef(null);

  const {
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
    deleteSavedSession
  } = useStudySession();

  // Keep high-frequency pointer updates off React state to avoid rerendering the app.
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    let targetX = -100;
    let targetY = -100;
    let followerX = -100;
    let followerY = -100;
    let animationFrameId = null;

    const animateCursor = () => {
      animationFrameId = null;
      followerX += (targetX - followerX) * 0.18;
      followerY += (targetY - followerY) * 0.18;

      cursorDotRef.current?.style.setProperty('--cursor-x', `${targetX}px`);
      cursorDotRef.current?.style.setProperty('--cursor-y', `${targetY}px`);
      cursorFollowerRef.current?.style.setProperty('--cursor-x', `${followerX}px`);
      cursorFollowerRef.current?.style.setProperty('--cursor-y', `${followerY}px`);

      if (Math.abs(targetX - followerX) > 0.1 || Math.abs(targetY - followerY) > 0.1) {
        animationFrameId = requestAnimationFrame(animateCursor);
      }
    };

    const handleMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (animationFrameId === null) {
        animationFrameId = requestAnimationFrame(animateCursor);
      }
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      const isInteractive = target instanceof Element
        && target.closest('button, a, input, textarea, .flashcard-inner, .glass-panel');
      cursorFollowerRef.current?.classList.toggle('is-hovering', !!isInteractive);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Tab config with colors
  const tabs = [
    { id: 'flashcards', label: 'Flashcards', icon: Layers, color: '#8b5cf6' },
    { id: 'quiz', label: 'Quiz Engine', icon: HelpCircle, color: '#06b6d4' },
    { id: 'concepts', label: 'Summary & Plan', icon: BookOpen, color: '#10b981' }
  ];

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* CUSTOM CURSOR */}
      <div
        ref={cursorDotRef}
        className="custom-cursor-dot"
      />
      <div
        ref={cursorFollowerRef}
        className="custom-cursor-follower"
      />

      {/* Animated Ambient Background */}
      <div className="ambient-background">
        <div className="ambient-blob-1" />
        <div className="ambient-blob-2" />
      </div>

      <div className="app-container">
        
        <Header
          onToggleHistory={() => setIsHistoryOpen(true)}
          onToggleChaos={() => setIsChaosOpen(!isChaosOpen)}
          isChaosOpen={isChaosOpen}
          studyData={studyData}
          historyCount={sessions.length}
        />

        {isChaosOpen && (
          <ChaosControlPanel
            chaosMode={chaosMode}
            setChaosMode={setChaosMode}
            onClose={() => setIsChaosOpen(false)}
          />
        )}

        <InputForm
          inputText={inputText}
          setInputText={setInputText}
          cardCount={cardCount}
          setCardCount={setCardCount}
          quizCount={quizCount}
          setQuizCount={setQuizCount}
          onGenerate={handleGenerate}
          isLoading={isLoading}
        />

        {error && (
          <ErrorStateDisplay
            error={error}
            onRetry={() => handleGenerate()}
            isChaosActive={chaosMode !== 'none'}
          />
        )}

        {/* ACTIVE STUDY SESSION VIEW */}
        {studyData && !error && (
          <div>
            
            {/* Session Title Header */}
            <div className="glass-panel" style={{ padding: '20px 26px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#8b5cf6', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Active Study Kit • {studyData._metadata?.source || 'AI Engine'}
                  </div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#1e293b' }}>
                    {studyData.topicTitle}
                  </h2>
                </div>

                {/* Colorful Tab Controls */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#f8fafc',
                  padding: '5px',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0'
                }}>
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '8px 16px',
                          borderRadius: '12px',
                          border: 'none',
                          background: isActive ? tab.color : 'transparent',
                          color: isActive ? '#fff' : '#64748b',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                          boxShadow: isActive ? `0 4px 14px ${tab.color}40` : 'none'
                        }}
                      >
                        <Icon size={16} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <RefinementBar onRefine={handleRefine} isLoading={isLoading} />

            {activeTab === 'flashcards' && (
              <FlashcardDeck
                flashcards={studyData.flashcards}
                currentCardIndex={currentCardIndex}
                setCurrentCardIndex={setCurrentCardIndex}
                isFlipped={isFlipped}
                setIsFlipped={setIsFlipped}
                masteredCardIds={masteredCardIds}
                onToggleMastery={toggleCardMastery}
              />
            )}

            {activeTab === 'quiz' && (
              <QuizEngine
                quiz={studyData.quiz}
                userAnswers={userAnswers}
                onSelectAnswer={selectQuizAnswer}
                isQuizSubmitted={isQuizSubmitted}
                setIsQuizSubmitted={setIsQuizSubmitted}
                isRetestingWrong={isRetestingWrong}
                onStartRetest={startRetestWrongAnswers}
              />
            )}

            {activeTab === 'concepts' && (
              <SummaryMindmap
                summary={studyData.summary}
                keyConcepts={studyData.keyConcepts}
                actionableChecklist={studyData.actionableChecklist}
                completedChecklist={completedChecklist}
                onToggleChecklist={toggleChecklistItem}
              />
            )}

          </div>
        )}

        {/* EMPTY INITIAL STATE */}
        {!studyData && !isLoading && !error && (
          <div className="glass-panel" style={{ padding: '48px 24px', textAlign: 'center', margin: '20px 0' }}>
            <div style={{
              width: '68px',
              height: '68px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #ede9fe, #e0f2fe)',
              border: '1.5px solid #c4b5fd',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <BrainCircuit size={32} color="#7c3aed" />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '8px', color: '#1e293b' }}>
              Ready to Synthesize Neural Study Kits
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b', maxWidth: '520px', margin: '0 auto 20px' }}>
              Paste study notes or select a sample topic above. Synapse will transform raw text into interactive 3D flashcards, a self-correcting quiz, and key concept summaries.
            </p>
            <button
              onClick={() => handleGenerate(inputText || 'React Hooks and State Reconciliation')}
              style={{
                padding: '13px 28px',
                borderRadius: '99px',
                border: 'none',
                background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 50%, #06b6d4 100%)',
                color: '#fff',
                fontWeight: '700',
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 6px 24px rgba(124, 58, 237, 0.3)'
              }}
            >
              ✨ Synthesize Sample Study Kit
            </button>
          </div>
        )}

        <SessionHistoryDrawer
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          sessions={sessions}
          onLoadSession={loadSavedSession}
          onDeleteSession={deleteSavedSession}
        />

        <footer style={{ marginTop: 'auto', paddingTop: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '0.8rem' }}>
          Synapse • React Frontend Internship Technical Submission
        </footer>

      </div>
    </div>
  );
}
