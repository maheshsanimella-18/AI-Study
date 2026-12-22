import React from 'react';
import { Layers, HelpCircle, FileText, ArrowRight, Zap } from 'lucide-react';

const PRESET_NOTE_TEMPLATES = [
  {
    title: 'React Hooks & Virtual DOM',
    color: '#8b5cf6',
    content: `React uses a virtual DOM to optimize UI updates. When component state changes, React creates a new virtual DOM tree and compares it with the previous one using a diffing algorithm (Reconciliation). Key hooks include useState for local state management, useEffect for side effects, useMemo for expensive calculations, and useCallback to memoize functions.`
  },
  {
    title: 'Photosynthesis Mechanics',
    color: '#10b981',
    content: `Photosynthesis takes place in two primary stages: Light-Dependent Reactions and the Calvin Cycle (Light-Independent Reactions). Light reactions occur in the thylakoid membrane of chloroplasts, absorbing light energy to produce ATP and NADPH while releasing oxygen as a byproduct. The Calvin Cycle occurs in the stroma, utilizing ATP and NADPH to convert carbon dioxide into G3P and glucose.`
  },
  {
    title: 'Quantum Computing',
    color: '#06b6d4',
    content: `Quantum computing replaces classical binary bits with qubits. Qubits leverage superposition to exist in multiple states simultaneously (alpha|0> + beta|1>) until measured. Quantum entanglement links qubits such that the state of one instantaneously influences another. Key quantum algorithms include Shor's algorithm for factoring and Grover's algorithm for unsorted search.`
  },
  {
    title: 'Spanish Subjunctive',
    color: '#f59e0b',
    content: `The Spanish subjunctive (subjuntivo) expresses doubt, wishes, uncertainty, emotions, and hypothetical situations rather than concrete facts. Common trigger acronym WEIRDOS: Wishes, Emotions, Impersonal expressions, Recommendations, Doubt, Ojalá. For example: "Espero que tengas un buen día" (I hope you have a good day).`
  }
];

export default function InputForm({
  inputText,
  setInputText,
  cardCount,
  setCardCount,
  quizCount,
  setQuizCount,
  onGenerate,
  isLoading
}) {
  const handlePresetSelect = (presetContent) => {
    setInputText(presetContent);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onGenerate();
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700', fontSize: '0.95rem', color: '#1e293b' }}>
            <FileText size={18} color="#8b5cf6" />
            <span>Paste Notes, Chapter Material, or Study Topic</span>
          </label>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
            Free-form Text Input
          </span>
        </div>

        {/* Text Area */}
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste your raw lecture notes, article text, or enter a topic..."
            rows={5}
            style={{
              width: '100%',
              padding: '14px 16px',
              borderRadius: '16px',
              border: '1.5px solid #e2e8f0',
              background: 'rgba(255, 255, 255, 0.9)',
              color: '#1e293b',
              fontSize: '0.95rem',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              resize: 'vertical',
              outline: 'none',
              transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
            }}
          />
        </div>

        {/* Quick Presets - Colorful chips */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '8px', fontWeight: '600' }}>
            ✨ Try Quick Preset Study Notes:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {PRESET_NOTE_TEMPLATES.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePresetSelect(preset.content)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '99px',
                  border: `1.5px solid ${preset.color}30`,
                  background: `${preset.color}10`,
                  color: preset.color,
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                + {preset.title}
              </button>
            ))}
          </div>
        </div>

        {/* Settings & Submission Bar */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'wrap', 
          gap: '16px',
          paddingTop: '16px',
          borderTop: '1px solid #f1f5f9'
        }}>
          
          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Layers size={16} color="#8b5cf6" />
              <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>
                Cards: <strong style={{ color: '#7c3aed' }}>{cardCount}</strong>
              </span>
              <input
                type="range"
                min={3}
                max={10}
                value={cardCount}
                onChange={(e) => setCardCount(Number(e.target.value))}
                style={{ accentColor: '#8b5cf6', width: '90px', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <HelpCircle size={16} color="#06b6d4" />
              <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>
                Questions: <strong style={{ color: '#0891b2' }}>{quizCount}</strong>
              </span>
              <input
                type="range"
                min={3}
                max={10}
                value={quizCount}
                onChange={(e) => setQuizCount(Number(e.target.value))}
                style={{ accentColor: '#06b6d4', width: '90px', cursor: 'pointer' }}
              />
            </div>

          </div>

          {/* Submit Button - Vibrant Gradient */}
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 26px',
              borderRadius: '99px',
              border: 'none',
              background: !inputText.trim() || isLoading 
                ? '#e2e8f0' 
                : 'linear-gradient(135deg, #7c3aed 0%, #2563eb 50%, #06b6d4 100%)',
              color: !inputText.trim() || isLoading ? '#94a3b8' : '#ffffff',
              fontSize: '0.95rem',
              fontWeight: '700',
              cursor: !inputText.trim() || isLoading ? 'not-allowed' : 'pointer',
              boxShadow: !inputText.trim() || isLoading ? 'none' : '0 6px 20px rgba(124, 58, 237, 0.3)',
            }}
          >
            {isLoading ? (
              <>
                <span className="skeleton-loading" style={{ width: '16px', height: '16px', borderRadius: '50%' }} />
                <span>Synthesizing...</span>
              </>
            ) : (
              <>
                <Zap size={18} />
                <span>Forge Study Kit</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>

        </div>
      </form>
    </div>
  );
}
