import React from 'react';

// Custom mini inline SVGs for premium visuals
const TreeIcon = () => (
  <svg viewBox="0 0 24 24" width="60%" height="60%" style={{ opacity: 0.6, fill: '#39ff14' }}>
    <path d="M12 2L4 15h6v7h4v-7h6L12 2z" />
  </svg>
);

const GoldIcon = () => (
  <svg viewBox="0 0 24 24" width="55%" height="55%" style={{ opacity: 0.8, fill: '#ffbb00' }}>
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const WaterIcon = () => (
  <svg viewBox="0 0 24 24" width="50%" height="50%" style={{ opacity: 0.5, stroke: '#00f0ff', fill: 'none', strokeWidth: 2 }}>
    <path d="M2 12c3 2 5-2 8 0s5 2 8 0 4-2 4-2" />
    <path d="M2 16c3 2 5-2 8 0s5 2 8 0 4-2 4-2" style={{ opacity: 0.5 }} />
  </svg>
);

const HouseIcon = () => (
  <svg viewBox="0 0 24 24" width="65%" height="65%" style={{ opacity: 0.7, fill: '#bb86fc' }}>
    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
  </svg>
);

const FireIcon = () => (
  <svg viewBox="0 0 24 24" width="70%" height="70%" className="fire-animate" style={{ fill: '#ff3c00' }}>
    <path d="M12 2C12 2 7 7.5 7 11.5c0 2.76 2.24 5 5 5s5-2.24 5-5C17 7.5 12 2 12 2zm1 11.96C12.35 14 12 13.5 12 13c0-1.1.9-2 2-2 1.1 0 2 .9 2 2 0 1.66-1.34 3-3 3.96z" />
  </svg>
);

export function ArenaGrid({
  grid,
  agents,
  activeTool,
  handleCellClick,
  lightningStrikes,
  selectedAgentId,
  setSelectedAgentId
}) {
  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '580px', margin: '0 auto' }}>
      {/* Simulation Grid Box */}
      <div className="simulation-grid" style={{ width: '100%' }}>
        {grid.map((row, y) =>
          row.map((cell, x) => {
            const hasFire = cell.isFire;
            const agentsOnCell = agents.filter(a => a.x === x && a.y === y);
            const isLightningActive = lightningStrikes.some(strike => strike.x === x && strike.y === y);

            // Determine classes
            let cellClass = `grid-cell cell-${cell.type}`;
            if (hasFire) cellClass += ' cell-fire';

            // Custom cursor depending on Deity tool
            let cursorStyle = 'default';
            if (activeTool === 'lightning') cursorStyle = 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' style=\'fill:%23ffbb00\'><path d=\'M19 11h-6v-7l-10 11h8v7z\'/></svg>") 8 8, pointer';
            else if (activeTool === 'fire') cursorStyle = 'crosshair';
            else if (activeTool === 'extinguish') cursorStyle = 'cell';
            else if (activeTool === 'gold' || activeTool === 'water') cursorStyle = 'copy';
            else if (activeTool === 'select') cursorStyle = 'pointer';

            return (
              <div
                key={`${x}-${y}`}
                className={cellClass}
                style={{
                  cursor: cursorStyle,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRight: '1px solid rgba(255, 255, 255, 0.02)',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
                  position: 'relative'
                }}
                onClick={() => handleCellClick(x, y)}
              >
                {/* Terrain Vector Overlay */}
                {cell.type === 'forest' && !hasFire && <TreeIcon />}
                {cell.type === 'goldmine' && !hasFire && <GoldIcon />}
                {cell.type === 'water' && !hasFire && <WaterIcon />}
                {cell.type === 'house' && !hasFire && <HouseIcon />}
                {hasFire && <FireIcon />}

                {/* Agent Overlay */}
                {agentsOnCell.map(agent => {
                  const isSelected = selectedAgentId === agent.id;
                  return (
                    <div
                      key={agent.id}
                      className={`agent-node ${isSelected ? 'agent-glow' : ''}`}
                      style={{
                        backgroundColor: agent.color,
                        borderColor: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.4)',
                        color: '#000',
                        boxShadow: `0 0 10px ${agent.color}`,
                        zIndex: isSelected ? 30 : 20
                      }}
                      onClick={(e) => {
                        e.stopPropagation(); // Avoid cell trigger
                        setSelectedAgentId(agent.id);
                      }}
                      title={`${agent.name} (${agent.personality})`}
                    >
                      {agent.badge}

                      {/* Floating Speech Bubble */}
                      {agent.speechBubble && (
                        <div className="speech-bubble">
                          {agent.speechBubble}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Lightning strike overlay animation */}
                {isLightningActive && (
                  <div
                    className="lightning-flash lightning-active"
                    style={{
                      boxShadow: '0 0 40px #fff, inset 0 0 20px #fff'
                    }}
                  />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Grid Coordinates Label */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '6px 12px',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)',
        color: 'rgba(255, 255, 255, 0.4)'
      }}>
        <span>(0, 0) Pond Side</span>
        <span>(15, 15) Town Outpost</span>
      </div>
    </div>
  );
}
