import React from 'react';
import { CheckCircle2, XCircle, HelpCircle, RefreshCw, Trophy, Info } from 'lucide-react';

export default function QuizEngine({
  quiz = [],
  userAnswers = {},
  onSelectAnswer,
  isQuizSubmitted,
  setIsQuizSubmitted,
  isRetestingWrong,
  onStartRetest
}) {
  if (!quiz.length) {
    return <div style={{ padding: '24px', textAlign: 'center', fontSize: '1.05rem' }}>No quiz questions generated.</div>;
  }

  // Calculate score
  let correctCount = 0;
  quiz.forEach((q) => {
    if (userAnswers[q.id] === q.correctIndex) {
      correctCount++;
    }
  });

  const totalQuestions = quiz.length;
  const incorrectCount = totalQuestions - correctCount;
  const scorePercent = Math.round((correctCount / totalQuestions) * 100);

  const handleSubmitQuiz = () => {
    setIsQuizSubmitted(true);
  };

  const handleResetQuiz = () => {
    setIsQuizSubmitted(false);
  };

  return (
    <div style={{ marginBottom: '32px' }}>
      
      {/* Quiz Header & Score Card */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HelpCircle size={22} color="var(--accent)" />
            <span>Interactive Mastery Quiz</span>
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Test your knowledge. Submit to evaluate explanations and re-test incorrect answers.
          </p>
        </div>

        {isQuizSubmitted && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            padding: '12px 20px',
            borderRadius: 'var(--radius-md)',
            background: scorePercent >= 80 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
            border: scorePercent >= 80 ? '1px solid var(--success)' : '1px solid var(--warning)'
          }}>
            <Trophy size={24} color={scorePercent >= 80 ? 'var(--success)' : 'var(--warning)'} />
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-main)' }}>
                Score: {scorePercent}% ({correctCount}/{totalQuestions})
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {incorrectCount > 0 ? `${incorrectCount} question(s) to review` : 'Perfect Score!'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Retesting Active Notice */}
      {isRetestingWrong && !isQuizSubmitted && (
        <div style={{
          padding: '12px 18px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--accent-bg-subtle)',
          border: '1px solid var(--accent-border)',
          marginBottom: '18px',
          fontSize: '0.92rem',
          color: 'var(--accent)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <RefreshCw size={18} />
          <span><strong>Re-Test Mode Active:</strong> Focus on re-answering previously incorrect questions.</span>
        </div>
      )}

      {/* Quiz Question List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', marginBottom: '26px' }}>
        {quiz.map((q, idx) => {
          const selectedOption = userAnswers[q.id];
          const isAnswered = selectedOption !== undefined;
          const isCorrect = selectedOption === q.correctIndex;

          return (
            <div
              key={q.id || idx}
              className="glass-panel"
              style={{
                padding: '26px',
                border: isQuizSubmitted
                  ? isCorrect
                    ? '1.5px solid var(--success)'
                    : '1.5px solid var(--danger)'
                  : '1px solid var(--border-color)',
                transition: 'all 0.2s ease'
              }}
            >
              {/* Question Label */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                <span style={{
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  padding: '4px 12px',
                  borderRadius: '99px',
                  background: 'var(--bg-surface-hover)',
                  color: 'var(--text-muted)'
                }}>
                  Question {idx + 1}
                </span>

                {isQuizSubmitted && (
                  <span style={{
                    fontSize: '0.88rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    color: isCorrect ? 'var(--success)' : 'var(--danger)'
                  }}>
                    {isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                )}
              </div>

              {/* Question Text */}
              <h4 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '18px', lineHeight: '1.45' }}>
                {q.question}
              </h4>

              {/* Multiple Choice Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {q.options.map((optionText, optIdx) => {
                  const isSelected = selectedOption === optIdx;
                  let optionBg = 'var(--bg-surface)';
                  let optionBorder = '1px solid var(--border-color)';
                  let optionColor = 'var(--text-main)';

                  if (isQuizSubmitted) {
                    if (optIdx === q.correctIndex) {
                      optionBg = 'rgba(16, 185, 129, 0.15)';
                      optionBorder = '1.5px solid var(--success)';
                      optionColor = 'var(--success)';
                    } else if (isSelected && optIdx !== q.correctIndex) {
                      optionBg = 'rgba(239, 68, 68, 0.15)';
                      optionBorder = '1.5px solid var(--danger)';
                      optionColor = 'var(--danger)';
                    }
                  } else if (isSelected) {
                    optionBg = 'var(--accent-bg-subtle)';
                    optionBorder = '1.5px solid var(--accent)';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isQuizSubmitted}
                      onClick={() => onSelectAnswer(q.id, optIdx)}
                      style={{
                        padding: '14px 18px',
                        borderRadius: 'var(--radius-md)',
                        border: optionBorder,
                        background: optionBg,
                        color: optionColor,
                        textAlign: 'left',
                        fontSize: '1.0rem',
                        fontWeight: isSelected ? '600' : '400',
                        cursor: isQuizSubmitted ? 'default' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <span style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          border: isSelected ? '2px solid currentColor' : '1px solid var(--text-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          flexShrink: 0
                        }}>
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{optionText}</span>
                      </div>

                      {isQuizSubmitted && optIdx === q.correctIndex && (
                        <CheckCircle2 size={18} color="var(--success)" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation section after submit */}
              {isQuizSubmitted && q.explanation && (
                <div style={{
                  marginTop: '18px',
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  borderLeft: '4px solid var(--accent)',
                  fontSize: '0.95rem',
                  lineHeight: '1.6',
                  color: 'var(--text-muted)'
                }}>
                  <div style={{ fontWeight: '700', color: 'var(--text-main)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Info size={16} color="var(--accent)" /> Explanation:
                  </div>
                  <p>{q.explanation}</p>
                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* Quiz Action Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        {!isQuizSubmitted ? (
          <button
            onClick={handleSubmitQuiz}
            disabled={Object.keys(userAnswers).length === 0}
            style={{
              padding: '13px 26px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: Object.keys(userAnswers).length === 0 ? 'var(--bg-surface-hover)' : 'var(--accent)',
              color: Object.keys(userAnswers).length === 0 ? 'var(--text-subtle)' : '#ffffff',
              fontSize: '1.0rem',
              fontWeight: '700',
              cursor: Object.keys(userAnswers).length === 0 ? 'not-allowed' : 'pointer',
              boxShadow: Object.keys(userAnswers).length === 0 ? 'none' : '0 4px 16px var(--accent-glow)'
            }}
          >
            Submit Quiz for Evaluation
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            {incorrectCount > 0 && (
              <button
                onClick={onStartRetest}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 22px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--warning)',
                  background: 'rgba(245, 158, 11, 0.15)',
                  color: 'var(--warning)',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                <RefreshCw size={18} />
                <span>Re-Test {incorrectCount} Wrong Answer(s)</span>
              </button>
            )}

            <button
              onClick={handleResetQuiz}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 22px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-surface)',
                color: 'var(--text-main)',
                fontSize: '0.95rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <span>Retake Entire Quiz</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
