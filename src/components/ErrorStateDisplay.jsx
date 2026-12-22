import React, { useState } from 'react';
import { AlertCircle, RefreshCw, ChevronDown, ChevronUp, Code2 } from 'lucide-react';

export default function ErrorStateDisplay({ error, onRetry, isChaosActive }) {
  const [showRaw, setShowRaw] = useState(false);

  if (!error) return null;

  return (
    <div className="glass-panel" style={{
      padding: '24px',
      marginBottom: '24px',
      borderLeft: '5px solid var(--danger)',
      background: 'rgba(239, 68, 68, 0.05)'
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flex: 1 }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'rgba(239, 68, 68, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <AlertCircle size={22} color="var(--danger)" />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--danger)' }}>
                {error.name === 'AIParseError' ? `AI Handling Error: ${error.code || 'FAIL'}` : 'Generation Error'}
              </h3>
              {isChaosActive && (
                <span style={{
                  fontSize: '0.7rem',
                  padding: '2px 8px',
                  borderRadius: '99px',
                  background: 'rgba(245, 158, 11, 0.2)',
                  color: 'var(--warning)',
                  fontWeight: '700'
                }}>
                  Simulated Chaos Fault
                </span>
              )}
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '8px' }}>
              {error.message}
            </p>
            
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              The application prevented a UI crash by intercepting this failure. You can retry the request or adjust your prompt notes.
            </p>

            {/* Toggle Raw Content Debug Viewer */}
            {error.rawContent && (
              <div style={{ marginTop: '12px' }}>
                <button
                  onClick={() => setShowRaw(!showRaw)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--accent-primary)',
                    fontSize: '0.78rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  <Code2 size={14} />
                  <span>{showRaw ? 'Hide Raw AI Payload' : 'Inspect Raw AI Output Payload'}</span>
                  {showRaw ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>

                {showRaw && (
                  <pre style={{
                    marginTop: '8px',
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--warning)',
                    fontSize: '0.75rem',
                    fontFamily: 'var(--font-mono)',
                    overflowX: 'auto',
                    whiteSpace: 'pre-wrap',
                    maxHeight: '200px'
                  }}>
                    {error.rawContent}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Retry Button */}
        <button
          onClick={onRetry}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            background: 'var(--accent-primary)',
            color: '#ffffff',
            fontSize: '0.88rem',
            fontWeight: '700',
            cursor: 'pointer',
            boxShadow: '0 4px 12px var(--accent-glow)'
          }}
        >
          <RefreshCw size={16} />
          <span>Retry Generation</span>
        </button>

      </div>
    </div>
  );
}
