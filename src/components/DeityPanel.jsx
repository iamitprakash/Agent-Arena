import React, { useState } from 'react';

// Custom icons
const PointerIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M10.3 22.8a1 1 0 0 1-.8-.4l-4-7a1 1 0 0 1 .2-1.3l3-2.2a1 1 0 0 1 1.2 0l3 2.2a1 1 0 0 1 .2 1.3l-2.4 4.2 3.1 3.1a1 1 0 0 1-.7 1.7h-3.6zM13 2L3.4 11.6a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0L16 5V2h-3z" />
  </svg>
);

const LightningIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M19 11h-6v-7l-10 11h8v7z" />
  </svg>
);

const FireIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M12 2C12 2 7 7.5 7 11.5c0 2.76 2.24 5 5 5s5-2.24 5-5C17 7.5 12 2 12 2z" />
  </svg>
);

const WaterIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
  </svg>
);

const GoldIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const ExtinguishIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-11-7-11S5 10.7 5 15a7 7 0 0 0 7 7z" />
    <path d="M12 18V12" />
    <path d="M9 15h6" />
  </svg>
);

export function DeityPanel({
  activeTool,
  setActiveTool,
  agents,
  whisperRumorToAgent,
  triggerSound
}) {
  const [rumorText, setRumorText] = useState('');
  const [targetAgentId, setTargetAgentId] = useState(agents[0]?.id || 'aero');

  const tools = [
    { id: 'select', name: 'Inspect Tool', icon: <PointerIcon />, desc: 'Click agents or tiles to inspect details.', type: 'normal' },
    { id: 'lightning', name: 'Lightning Bolt', icon: <LightningIcon />, desc: 'Strike a cell: shock agent energy, ignite fire.', type: 'danger' },
    { id: 'fire', name: 'Ignite Fire', icon: <FireIcon />, desc: 'Spawn fire hazard. Agents run away.', type: 'danger' },
    { id: 'extinguish', name: 'Water Bucket', icon: <ExtinguishIcon />, desc: 'Put out fires and restore grassland.', type: 'normal' },
    { id: 'gold', name: 'Spawn Gold', icon: <GoldIcon />, desc: 'Convert grass to a harvestable Gold Mine.', type: 'normal' },
    { id: 'water', name: 'Spawn Water', icon: <WaterIcon />, desc: 'Convert grass to a refreshing Water Pond.', type: 'normal' },
  ];

  const handleWhisper = (e) => {
    e.preventDefault();
    if (!rumorText.trim()) return;
    whisperRumorToAgent(targetAgentId, rumorText);
    setRumorText('');
  };

  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '18px', fontWeight: '800', letterSpacing: '1px', color: '#ffb300', marginBottom: '4px', textTransform: 'uppercase' }}>
          ⚡ Deity Intervention Deck
        </h2>
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>
          Click a tool, then select a tile on the grid to manifest your will.
        </p>
      </div>

      {/* Tools List */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        {tools.map(tool => {
          const isDanger = tool.type === 'danger';
          const isActive = activeTool === tool.id;
          const btnClass = `btn-neon ${isDanger ? 'btn-neon-danger' : ''} ${isActive ? 'active' : ''}`;

          return (
            <button
              key={tool.id}
              className={btnClass}
              onClick={() => {
                triggerSound('click');
                setActiveTool(tool.id);
              }}
              style={{
                justifyContent: 'center',
                fontSize: '12px',
                padding: '10px 8px',
                textAlign: 'center',
                flexDirection: 'column',
                gap: '4px',
                height: '75px'
              }}
            >
              {tool.icon}
              <span>{tool.name}</span>
            </button>
          );
        })}
      </div>

      {/* Tool description */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.02)',
        border: '1px dashed rgba(255, 255, 255, 0.1)',
        padding: '10px',
        borderRadius: '8px',
        fontSize: '11px',
        lineHeight: '135%',
        color: 'rgba(255, 255, 255, 0.6)'
      }}>
        <strong>Active Tool Tip:</strong> {tools.find(t => t.id === activeTool)?.desc}
      </div>

      {/* Rumor Whisperer */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '15px' }}>
        <h3 style={{ fontSize: '14px', color: '#00f0ff', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          ✨ Rumor Whisperer
        </h3>
        <form onSubmit={handleWhisper} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', alignSelf: 'center' }}>Whisper to:</span>
            <select
              value={targetAgentId}
              onChange={(e) => setTargetAgentId(e.target.value)}
              style={{
                flex: 1,
                background: 'rgba(10,11,16,0.9)',
                border: '1px solid var(--border-neon-dim)',
                borderRadius: '6px',
                color: '#fff',
                padding: '4px 8px',
                fontSize: '12px'
              }}
            >
              {agents.map(a => (
                <option key={a.id} value={a.id}>{a.name} ({a.badge})</option>
              ))}
            </select>
          </div>
          
          <input
            type="text"
            placeholder="Type a rumor... (e.g. The mine is dry!)"
            value={rumorText}
            onChange={(e) => setRumorText(e.target.value)}
            style={{
              background: 'rgba(0,0,0,0.2)',
              border: '1px solid var(--border-neon-dim)',
              borderRadius: '6px',
              color: '#fff',
              padding: '8px 10px',
              fontSize: '12px'
            }}
          />

          <button
            type="submit"
            className="btn-neon"
            style={{
              justifyContent: 'center',
              backgroundColor: 'rgba(0, 240, 255, 0.1)',
              borderColor: 'rgba(0, 240, 255, 0.3)',
              color: '#00f0ff',
              fontSize: '12px'
            }}
          >
            Whisper Thought
          </button>
        </form>
      </div>
    </div>
  );
}
