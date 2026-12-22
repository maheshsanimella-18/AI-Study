import React from 'react';
import { BrainCircuit, History, AlertTriangle, Download } from 'lucide-react';

export default function Header({ 
  onToggleHistory, 
  onToggleChaos, 
  isChaosOpen, 
  studyData,
  historyCount
}) {
  const handleExportJSON = () => {
    if (!studyData) return;
    const blob = new Blob([JSON.stringify(studyData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `synapse_${studyData.topicTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <header style={{
      background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 50%, #06b6d4 100%)',
      borderRadius: '28px',
      padding: '20px 28px',
      marginBottom: '24px',
      boxShadow: '0 12px 40px rgba(124, 58, 237, 0.25), 0 4px 12px rgba(37, 99, 235, 0.15)',
      border: 'none'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            background: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(255, 255, 255, 0.3)'
          }}>
            <BrainCircuit size={26} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '1.7rem', fontWeight: '800', letterSpacing: '-0.02em', color: '#ffffff' }}>
                Synapse
              </h1>
              <span style={{ 
                fontSize: '0.72rem', 
                fontWeight: '700', 
                padding: '3px 10px', 
                borderRadius: '99px', 
                background: 'rgba(255, 255, 255, 0.2)', 
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.3)' 
              }}>
                NEURAL ENGINE v2.0
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.8)' }}>
              Cognitive Study Assistant • Groq Llama-3.3-70B AI
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          
          <button
            onClick={onToggleChaos}
            title="Toggle Failure Testing Mode"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '14px',
              border: isChaosOpen ? '1.5px solid #fbbf24' : '1px solid rgba(255,255,255,0.3)',
              background: isChaosOpen ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(8px)',
              color: '#ffffff',
              fontSize: '0.88rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <AlertTriangle size={17} />
            <span>Failure Demo</span>
          </button>

          {studyData && (
            <button
              onClick={handleExportJSON}
              title="Export JSON"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 16px',
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.3)',
                background: 'rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(8px)',
                color: '#ffffff',
                fontSize: '0.88rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <Download size={17} />
              <span>Export</span>
            </button>
          )}

          <button
            onClick={onToggleHistory}
            title="Saved Study Sessions"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '14px',
              border: '1px solid rgba(255,255,255,0.3)',
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(8px)',
              color: '#ffffff',
              fontSize: '0.88rem',
              fontWeight: '600',
              cursor: 'pointer',
              position: 'relative'
            }}
          >
            <History size={17} />
            <span>History</span>
            {historyCount > 0 && (
              <span style={{
                background: '#fbbf24',
                color: '#1e293b',
                borderRadius: '99px',
                fontSize: '0.72rem',
                padding: '2px 7px',
                marginLeft: '4px',
                fontWeight: '800'
              }}>
                {historyCount}
              </span>
            )}
          </button>
        </div>

      </div>
    </header>
  );
}
