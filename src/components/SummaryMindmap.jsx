import React from 'react';
import { BookOpen, CheckSquare, Square, Star, Compass, CheckCircle2 } from 'lucide-react';

export default function SummaryMindmap({
  summary,
  keyConcepts = [],
  actionableChecklist = [],
  completedChecklist,
  onToggleChecklist
}) {
  return (
    <div style={{ marginBottom: '32px' }}>
      
      {/* Topic Overview Summary */}
      {summary && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', borderLeft: '4px solid var(--accent-primary)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '8px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Compass size={18} color="var(--accent-primary)" />
            <span>Executive Summary</span>
          </h3>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
            {summary}
          </p>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        {/* Key Concepts List */}
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '16px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Star size={18} color="var(--warning)" />
            <span>Key Core Concepts ({keyConcepts.length})</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {keyConcepts.map((item, idx) => (
              <div
                key={idx}
                className="glass-panel"
                style={{ padding: '16px', background: 'var(--bg-surface)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)' }}>
                    {item.concept}
                  </h4>
                  {item.importance && (
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: '99px',
                      background: item.importance.toLowerCase() === 'fundamental' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                      color: item.importance.toLowerCase() === 'fundamental' ? 'var(--danger)' : 'var(--accent-primary)'
                    }}>
                      {item.importance}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {item.definition}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Actionable Learning Checklist */}
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '16px', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckSquare size={18} color="var(--success)" />
            <span>Actionable Study Plan ({completedChecklist.size}/{actionableChecklist.length})</span>
          </h3>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {actionableChecklist.map((taskText, idx) => {
              const isChecked = completedChecklist.has(idx);

              return (
                <div
                  key={idx}
                  onClick={() => onToggleChecklist(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    background: isChecked ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-surface)',
                    border: isChecked ? '1px solid var(--success)' : '1px solid var(--border-color)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {isChecked ? (
                    <CheckCircle2 size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <Square size={18} color="var(--text-subtle)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <span style={{
                    fontSize: '0.88rem',
                    color: isChecked ? 'var(--text-muted)' : 'var(--text-main)',
                    textDecoration: isChecked ? 'line-through' : 'none'
                  }}>
                    {taskText}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
