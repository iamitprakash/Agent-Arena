import React from 'react';

// Custom icons
const HeartIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="#ff0055">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

const GoldIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="#ffaa00">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const WoodIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="#8d5b4c">
    <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm1 15.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v.93zm4.9-1.97c-.18-.57-.55-1.05-1.13-1.28L15 14v-2c0-1.1-.9-2-2-2h-2V8h2c.55 0 1-.45 1-1V5.5c2.93.81 5.16 3.26 5.67 6.34l-1.77 1.12z" />
  </svg>
);

export function AgentInspector({ agent, onClose }) {
  if (!agent) {
    return (
      <div className="glass-panel" style={{
        padding: '30px 20px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        minHeight: '250px',
        color: 'rgba(255,255,255,0.4)'
      }}>
        <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1" style={{ opacity: 0.3 }}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
        <span style={{ fontSize: '13px', lineHeight: '140%' }}>
          No agent selected.<br />Click on an agent's badge in the grid to inspect their memory, goal state, and active thoughts.
        </span>
      </div>
    );
  }

  // Stat color calculation helper
  const getStatColor = (val, type) => {
    if (val < 25) return 'var(--agent-red)';
    if (val < 50) return 'var(--agent-amber)';
    if (type === 'energy') return 'var(--agent-green)';
    if (type === 'hydration') return 'var(--agent-cyan)';
    return 'var(--agent-cyan)';
  };

  return (
    <div className="glass-panel" style={{
      padding: '20px',
      position: 'relative',
      borderLeft: `3px solid ${agent.color}`,
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: agent.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            boxShadow: `0 0 12px ${agent.color}`
          }}>
            {agent.badge}
          </div>
          <div>
            <h2 style={{ fontSize: '20px', color: '#fff', lineHeight: '100%' }}>{agent.name}</h2>
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-mono)' }}>
              {agent.personality}
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.4)',
            cursor: 'pointer',
            fontSize: '18px'
          }}
          title="Deselect Agent"
        >
          &times;
        </button>
      </div>

      {/* Mind State Card */}
      <div style={{
        background: 'rgba(0, 0, 0, 0.25)',
        border: '1px solid rgba(255,255,255,0.05)',
        padding: '10px 12px',
        borderRadius: '8px',
        fontSize: '12px'
      }}>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', textTransform: 'uppercase', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>
          Active Mind Thought
        </div>
        <div style={{ color: '#fff', fontWeight: 'bold' }}>
          {agent.status}
        </div>
        <div style={{ display: 'flex', gap: '6px', fontSize: '10px', marginTop: '6px', color: 'rgba(255,255,255,0.5)' }}>
          <span>Goal:</span>
          <span style={{ color: agent.color, fontFamily: 'var(--font-mono)' }}>{agent.goal?.toUpperCase()}</span>
        </div>
      </div>

      {/* Needs / Stats */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h3 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.5px' }}>
          Biological Needs
        </h3>
        
        {/* Energy */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
            <span>Energy (Rest)</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{Math.round(agent.energy)}%</span>
          </div>
          <div className="stat-bar-container">
            <div className="stat-bar" style={{
              width: `${agent.energy}%`,
              backgroundColor: getStatColor(agent.energy, 'energy'),
              boxShadow: `0 0 6px ${getStatColor(agent.energy, 'energy')}`
            }} />
          </div>
        </div>

        {/* Hydration */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
            <span>Hydration (Water)</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{Math.round(agent.hydration)}%</span>
          </div>
          <div className="stat-bar-container">
            <div className="stat-bar" style={{
              width: `${agent.hydration}%`,
              backgroundColor: getStatColor(agent.hydration, 'hydration'),
              boxShadow: `0 0 6px ${getStatColor(agent.hydration, 'hydration')}`
            }} />
          </div>
        </div>

        {/* Social */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
            <span>Social Satisfaction</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{Math.round(agent.social)}%</span>
          </div>
          <div className="stat-bar-container">
            <div className="stat-bar" style={{
              width: `${agent.social}%`,
              backgroundColor: getStatColor(agent.social, 'social'),
              boxShadow: `0 0 6px ${getStatColor(agent.social, 'social')}`
            }} />
          </div>
        </div>
      </div>

      {/* Inventory */}
      <div>
        <h3 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.5px', marginBottom: '8px' }}>
          Inventory Stock
        </h3>
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{
            flex: 1,
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '6px',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <GoldIcon />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>Gold</span>
              <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#ffbb00', fontFamily: 'var(--font-mono)' }}>
                {agent.gold}
              </span>
            </div>
          </div>

          <div style={{
            flex: 1,
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '6px',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <WoodIcon />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>Wood</span>
              <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#c3876e', fontFamily: 'var(--font-mono)' }}>
                {agent.wood}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Memory Bank */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '150px' }}>
        <h3 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.5px', marginBottom: '8px' }}>
          Memory Log & Rumors
        </h3>
        <div style={{
          flex: 1,
          maxHeight: '200px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          paddingRight: '4px'
        }}>
          {agent.memories.map((memory, i) => {
            const isRumor = memory.includes('Rumor') || memory.includes('Deity');
            return (
              <div
                key={i}
                style={{
                  background: isRumor ? 'rgba(0, 240, 255, 0.04)' : 'rgba(255,255,255,0.01)',
                  border: isRumor ? '1px solid rgba(0, 240, 255, 0.15)' : '1px solid rgba(255,255,255,0.03)',
                  borderRadius: '6px',
                  padding: '8px 10px',
                  fontSize: '11px',
                  lineHeight: '135%',
                  color: isRumor ? '#99f3ff' : '#cbd5e1'
                }}
              >
                {isRumor && (
                  <span style={{
                    fontSize: '8px',
                    backgroundColor: 'rgba(0,240,255,0.2)',
                    color: '#00f0ff',
                    padding: '1px 4px',
                    borderRadius: '3px',
                    marginRight: '6px',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    RUMOR
                  </span>
                )}
                {memory}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
