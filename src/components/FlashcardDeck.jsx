import React, { useEffect, useState } from 'react';
import { 
  RotateCw, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  XCircle, 
  Volume2, 
  Grid, 
  Maximize2,
  Lightbulb,
  Award
} from 'lucide-react';

export default function FlashcardDeck({
  flashcards = [],
  currentCardIndex,
  setCurrentCardIndex,
  isFlipped,
  setIsFlipped,
  masteredCardIds,
  onToggleMastery
}) {
  const [viewMode, setViewMode] = useState('single');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const card = flashcards[currentCardIndex] || flashcards[0];
  const isMastered = masteredCardIds.has(card?.id);

  // Keyboard navigation shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (viewMode !== 'single') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === 'ArrowRight') {
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentCardIndex, flashcards.length, viewMode]);

  const handleNext = () => {
    if (currentCardIndex < flashcards.length - 1) {
      setCurrentCardIndex((prev) => prev + 1);
      setIsFlipped(false);
    }
  };

  const handlePrev = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex((prev) => prev - 1);
      setIsFlipped(false);
    }
  };

  // Text-To-Speech Read Aloud
  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  if (!flashcards.length) {
    return <div style={{ padding: '24px', textAlign: 'center', fontSize: '1.05rem' }}>No flashcards available.</div>;
  }

  const masteryPercentage = Math.round((masteredCardIds.size / flashcards.length) * 100);

  return (
    <div style={{ marginBottom: '32px' }}>
      
      {/* Top Deck Stats & View Mode Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-main)' }}>
            Flashcards ({flashcards.length})
          </span>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '99px',
            background: 'rgba(16, 185, 129, 0.14)',
            color: 'var(--success)',
            fontSize: '0.82rem',
            fontWeight: '700'
          }}>
            <Award size={15} />
            <span>Mastery: {masteryPercentage}% ({masteredCardIds.size}/{flashcards.length})</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setViewMode(viewMode === 'single' ? 'grid' : 'single')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-surface)',
              color: 'var(--text-muted)',
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
          >
            {viewMode === 'single' ? <Grid size={16} /> : <Maximize2 size={16} />}
            <span>{viewMode === 'single' ? 'Grid View' : 'Card View'}</span>
          </button>
        </div>
      </div>

      {/* SINGLE CARD VIEW */}
      {viewMode === 'single' && (
        <div>
          {/* Card View Container */}
          <div className="perspective-container" style={{ width: '100%', marginBottom: '20px' }}>
            <div
              className={`flashcard-inner ${isFlipped ? 'is-flipped' : ''}`}
              onClick={() => setIsFlipped(!isFlipped)}
            >
              {/* CARD FRONT (QUESTION) */}
              <div 
                className="flashcard-front"
                style={{
                  border: isMastered ? '2.5px solid var(--success)' : '1px solid var(--border-color)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{
                    fontSize: '0.78rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--accent-bg-subtle)',
                    color: 'var(--accent)'
                  }}>
                    {card.category || 'QUESTION'}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => speakText(card.question)}
                      title="Read Question Aloud"
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: isSpeaking ? 'var(--accent)' : 'var(--text-muted)',
                        cursor: 'pointer'
                      }}
                    >
                      <Volume2 size={20} />
                    </button>
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-subtle)', fontWeight: '600' }}>
                      {currentCardIndex + 1} of {flashcards.length}
                    </span>
                  </div>
                </div>

                {/* Question Body */}
                <div style={{ margin: 'auto 0', padding: '20px 0', textAlign: 'center' }}>
                  <h3 style={{ fontSize: '1.45rem', fontWeight: '700', lineHeight: '1.5', color: 'var(--text-main)' }}>
                    {card.question}
                  </h3>
                </div>

                {/* Front Footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-subtle)', fontSize: '0.85rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <RotateCw size={15} /> Click or press Spacebar to flip card
                  </span>
                  {isMastered && (
                    <span style={{ color: 'var(--success)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle size={16} /> Mastered
                    </span>
                  )}
                </div>
              </div>

              {/* CARD BACK (ANSWER) */}
              <div 
                className="flashcard-back"
                style={{
                  border: isMastered ? '2.5px solid var(--success)' : '1.5px solid var(--accent-border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{
                    fontSize: '0.78rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    padding: '4px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(16, 185, 129, 0.15)',
                    color: 'var(--success)'
                  }}>
                    ANSWER & EXPLANATION
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      speakText(card.answer);
                    }}
                    title="Read Answer Aloud"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: isSpeaking ? 'var(--accent)' : 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    <Volume2 size={20} />
                  </button>
                </div>

                {/* Answer Body */}
                <div style={{ margin: 'auto 0', padding: '20px 0', textAlign: 'left' }}>
                  <p style={{ fontSize: '1.25rem', fontWeight: '600', lineHeight: '1.6', color: 'var(--text-main)', marginBottom: '14px' }}>
                    {card.answer}
                  </p>
                  {card.hint && (
                    <div style={{
                      marginTop: '14px',
                      padding: '12px 16px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(245, 158, 11, 0.1)',
                      border: '1px solid rgba(245, 158, 11, 0.25)',
                      fontSize: '0.92rem',
                      color: 'var(--warning)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '8px'
                    }}>
                      <Lightbulb size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span><strong>Hint:</strong> {card.hint}</span>
                    </div>
                  )}
                </div>

                {/* Back Footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-subtle)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <RotateCw size={15} /> Click to flip back
                  </span>
                  <span>Card #{currentCardIndex + 1}</span>
                </div>
              </div>

            </div>
          </div>

          {/* Navigation & Mastery Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            
            {/* Prev Button */}
            <button
              onClick={handlePrev}
              disabled={currentCardIndex === 0}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '11px 18px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-surface)',
                color: 'var(--text-main)',
                fontSize: '0.92rem',
                fontWeight: '600',
                cursor: currentCardIndex === 0 ? 'not-allowed' : 'pointer',
                opacity: currentCardIndex === 0 ? 0.5 : 1
              }}
            >
              <ChevronLeft size={20} />
              <span>Previous</span>
            </button>

            {/* Mastery Toggle */}
            <button
              onClick={() => onToggleMastery(card.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '11px 22px',
                borderRadius: 'var(--radius-md)',
                border: isMastered ? '1px solid var(--success)' : '1px solid var(--border-color)',
                background: isMastered ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-surface)',
                color: isMastered ? 'var(--success)' : 'var(--text-muted)',
                fontSize: '0.92rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              {isMastered ? <CheckCircle size={20} /> : <XCircle size={20} />}
              <span>{isMastered ? 'Mastered' : 'Mark as Learned'}</span>
            </button>

            {/* Next Button */}
            <button
              onClick={handleNext}
              disabled={currentCardIndex === flashcards.length - 1}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '11px 18px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-surface)',
                color: 'var(--text-main)',
                fontSize: '0.92rem',
                fontWeight: '600',
                cursor: currentCardIndex === flashcards.length - 1 ? 'not-allowed' : 'pointer',
                opacity: currentCardIndex === flashcards.length - 1 ? 0.5 : 1
              }}
            >
              <span>Next</span>
              <ChevronRight size={20} />
            </button>

          </div>
        </div>
      )}

      {/* GRID ALL CARDS VIEW */}
      {viewMode === 'grid' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {flashcards.map((c, idx) => {
            const mastered = masteredCardIds.has(c.id);
            return (
              <div
                key={c.id || idx}
                className="glass-panel"
                style={{
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: mastered ? '2px solid var(--success)' : '1px solid var(--border-color)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--accent)' }}>
                      #{idx + 1} {c.category}
                    </span>
                    {mastered && <CheckCircle size={16} color="var(--success)" />}
                  </div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '8px' }}>
                    Q: {c.question}
                  </h4>
                  <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                    A: {c.answer}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setCurrentCardIndex(idx);
                    setViewMode('single');
                  }}
                  style={{
                    marginTop: '16px',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-surface-hover)',
                    color: 'var(--accent)',
                    fontSize: '0.85rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Study Card
                </button>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
