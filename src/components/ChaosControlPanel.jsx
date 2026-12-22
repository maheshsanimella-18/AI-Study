import React from 'react';
import { AlertTriangle, ShieldCheck, Zap, Bug, Clock, Server, AlertOctagon } from 'lucide-react';

const CHAOS_OPTIONS = [
  {
    id: 'none',
    label: 'Normal Operation',
    icon: ShieldCheck,
    description: 'Clean LLM response or zero-config mock engine.',
    badgeColor: 'var(--success)'
  },
  {
    id: 'malformed_json',
    label: 'Malformed JSON',
    icon: Bug,
    description: 'Simulates raw LLM output with unclosed brackets & syntax errors. Tests JSON repair parser.',
    badgeColor: 'var(--warning)'
  },
  {
    id: 'wrong_schema',
    label: 'Wrong Schema Shape',
    icon: AlertOctagon,
    description: 'Simulates missing keys and unexpected data types. Tests schema normalization.',
    badgeColor: 'var(--accent-secondary)'
  },
  {
    id: 'slow_network',
    label: 'Slow Network (8s)',
    icon: Clock,
    description: 'Simulates heavy network delay. Tests AbortController cancellation when new requests start.',
    badgeColor: 'var(--accent-primary)'
  },
  {
    id: 'server_error',
    label: '500 Server Fault',
    icon: Server,
    description: 'Simulates 500 Internal Error. Tests contextual UI error state & retry button.',
    badgeColor: 'var(--danger)'
  },
  {
    id: 'rate_limit',
    label: '429 Rate Limited',
    icon: Zap,
    description: 'Simulates 429 Too Many Requests. Tests rate limit handling.',
    badgeColor: 'var(--danger)'
  }
];

export default function ChaosControlPanel({ chaosMode, setChaosMode, onClose }) {
  return (
    <div className="glass-panel" style={{
      padding: '24px',
      marginBottom: '24px',
      border: '2px solid var(--warning)',
      background: 'rgba(245, 158, 11, 0.05)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <AlertTriangle size={22} color="var(--warning)" />
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--warning)' }}>
              Interview Demo Mode: Chaos Engineering & Failure Testing
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Select a failure scenario below to test how MindForge handles bad AI output, network issues, and schema breaks gracefully without crashing.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          style={{
            padding: '4px 10px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-surface)',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: '0.78rem'
          }}
        >
          Close Panel
        </button>
      </div>

      {/* Mode Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
        {CHAOS_OPTIONS.map((opt) => {
          const IconComp = opt.icon;
          const isSelected = chaosMode === opt.id;

          return (
            <div
              key={opt.id}
              onClick={() => setChaosMode(opt.id)}
              style={{
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                border: isSelected ? `2px solid ${opt.badgeColor}` : '1px solid var(--border-color)',
                background: isSelected ? 'var(--bg-surface)' : 'var(--bg-glass)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                  <IconComp size={16} color={opt.badgeColor} />
                  <span>{opt.label}</span>
                </div>
                {isSelected && (
                  <span style={{
                    fontSize: '0.65rem',
                    fontWeight: '800',
                    padding: '2px 6px',
                    borderRadius: '99px',
                    background: opt.badgeColor,
                    color: '#fff'
                  }}>
                    ACTIVE
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                {opt.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
