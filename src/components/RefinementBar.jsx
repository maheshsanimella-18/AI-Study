import React, { useState } from 'react';
import { Sliders, Send, Sparkles } from 'lucide-react';

const SUGGESTED_REFINEMENTS = [
  'Focus on more advanced edge cases',
  'Simplify explanations for beginners',
  'Add mnemonics and memory tips',
  'Make quiz questions more challenging'
];

export default function RefinementBar({ onRefine, isLoading }) {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;
    onRefine(prompt);
    setPrompt('');
  };

  const handleChipClick = (suggestion) => {
    onRefine(suggestion);
  };

  return (
    <div className="glass-panel" style={{ padding: '16px 20px', marginBottom: '24px', borderLeft: '4px solid var(--accent-secondary)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <Sliders size={16} color="var(--accent-secondary)" />
        <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>
          Refinement Loop (Follow-Up Edit)
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          • Modify existing study kit dynamically
        </span>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask AI to refine current study kit (e.g. 'Add 2 more difficult questions', 'Rephrase answers simply')..."
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-surface)',
            color: 'var(--text-main)',
            fontSize: '0.85rem',
            outline: 'none'
          }}
        />
        <button
          type="submit"
          disabled={!prompt.trim() || isLoading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '10px 16px',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            background: 'var(--accent-secondary)',
            color: '#fff',
            fontSize: '0.85rem',
            fontWeight: '600',
            cursor: !prompt.trim() || isLoading ? 'not-allowed' : 'pointer',
            opacity: !prompt.trim() || isLoading ? 0.6 : 1
          }}
        >
          <Send size={14} />
          <span>Refine</span>
        </button>
      </form>

      {/* Suggested Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', fontWeight: '600' }}>
          Suggestions:
        </span>
        {SUGGESTED_REFINEMENTS.map((sugg, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleChipClick(sugg)}
            disabled={isLoading}
            style={{
              padding: '4px 10px',
              borderRadius: '99px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-surface-hover)',
              color: 'var(--text-muted)',
              fontSize: '0.73rem',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Sparkles size={10} color="var(--accent-secondary)" />
            <span>{sugg}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
