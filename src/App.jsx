import React, { useState } from 'react';
import { useAgentSimulation } from './hooks/useAgentSimulation';
import { ArenaGrid } from './components/ArenaGrid';
import { DeityPanel } from './components/DeityPanel';
import { AgentInspector } from './components/AgentInspector';
import { LogPanel } from './components/LogPanel';
import { SoundEngine } from './components/SoundEngine';

function App() {
  const {
    grid,
    agents,
    logs,
    activeTool,
    setActiveTool,
    tickSpeed,
    setTickSpeed,
    isPlaying,
    setIsPlaying,
    lightningStrikes,
    selectedAgentId,
    setSelectedAgentId,
    handleCellClick,
    whisperRumorToAgent,
    resetSimulation,
    triggerSound
  } = useAgentSimulation();

  const [isMuted, setIsMuted] = useState(SoundEngine.getMuted());

  const handleMuteToggle = () => {
    const nextMuted = SoundEngine.toggleMute();
    setIsMuted(nextMuted);
    SoundEngine.playClick();
  };

  const selectedAgent = agents.find(a => a.id === selectedAgentId);

  return (
    <div style={{
      maxWidth: '1280px',
      margin: '0 auto',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
      minHeight: '100vh'
    }}>
      {/* Header Panel */}
      <header className="glass-panel" style={{
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        {/* Title */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <h1 style={{
            fontFamily: 'var(--font-ui)',
            fontWeight: '800',
            fontSize: '22px',
            letterSpacing: '2px',
            color: '#fff',
            textTransform: 'uppercase',
            margin: 0,
            textShadow: '0 0 10px rgba(255, 255, 255, 0.2)'
          }}>
            🤖 AGENT ARENA <span style={{ color: 'var(--agent-cyan)' }}>// MICRO-SOCIETY</span>
          </h1>
          <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-mono)' }}>
            v1.2.0 - Local Generative Rule Engine
          </span>
        </div>

        {/* Global Controls */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Play/Pause */}
          <button
            className="btn-neon"
            onClick={() => {
              triggerSound('click');
              setIsPlaying(!isPlaying);
            }}
            style={{
              backgroundColor: isPlaying ? 'rgba(57, 255, 20, 0.1)' : 'rgba(0, 240, 255, 0.1)',
              borderColor: isPlaying ? 'var(--agent-green)' : 'var(--agent-cyan)',
              color: isPlaying ? 'var(--agent-green)' : 'var(--agent-cyan)',
              boxShadow: isPlaying ? 'var(--glow-green)' : 'var(--glow-cyan)'
            }}
          >
            {isPlaying ? '⏸️ PAUSE' : '▶️ PLAY SIMULATION'}
          </button>

          {/* Tick Speed */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', padding: '4px 8px', borderRadius: '8px' }}>
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-mono)' }}>SPEED:</span>
            <select
              value={tickSpeed}
              onChange={(e) => {
                triggerSound('click');
                setTickSpeed(Number(e.target.value));
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#fff',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value={2000} style={{ backgroundColor: '#121420' }}>0.5x (2s/tick)</option>
              <option value={1000} style={{ backgroundColor: '#121420' }}>1.0x (1s/tick)</option>
              <option value={500} style={{ backgroundColor: '#121420' }}>2.0x (0.5s/tick)</option>
            </select>
          </div>

          {/* Audio Synth Toggle */}
          <button
            className="btn-neon"
            onClick={handleMuteToggle}
            style={{ padding: '8px 12px' }}
            title={isMuted ? 'Unmute Synthesizer SFX' : 'Mute Synthesizer SFX'}
          >
            {isMuted ? '🔇 SOUND OFF' : '🔊 SOUND ON'}
          </button>

          {/* Reset */}
          <button
            className="btn-neon btn-neon-danger"
            onClick={() => {
              triggerSound('lightning');
              resetSimulation();
            }}
            style={{ padding: '8px 12px' }}
          >
            🔄 RESET
          </button>
        </div>
      </header>

      {/* Main Dashboard Workspace Grid */}
      <main style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(280px, 1.2fr) minmax(320px, 2fr) minmax(280px, 1.2fr)',
        gap: '20px',
        alignItems: 'start',
        width: '100%',
        minHeight: '650px'
      }}>
        
        {/* Left Side: Deity Intervention Panel */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <DeityPanel
            activeTool={activeTool}
            setActiveTool={setActiveTool}
            agents={agents}
            whisperRumorToAgent={whisperRumorToAgent}
            triggerSound={triggerSound}
          />
        </section>

        {/* Center: Grid Arena and Logs */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <ArenaGrid
            grid={grid}
            agents={agents}
            activeTool={activeTool}
            handleCellClick={handleCellClick}
            lightningStrikes={lightningStrikes}
            selectedAgentId={selectedAgentId}
            setSelectedAgentId={setSelectedAgentId}
          />

          <LogPanel logs={logs} />
        </section>

        {/* Right Side: Mind & Inventory Inspector */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <AgentInspector
            agent={selectedAgent}
            onClose={() => {
              triggerSound('click');
              setSelectedAgentId(null);
            }}
          />
        </section>
      </main>

      {/* Footer Info */}
      <footer style={{
        textAlign: 'center',
        padding: '16px 0',
        fontSize: '11px',
        color: 'rgba(255, 255, 255, 0.3)',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        marginTop: 'auto',
        fontFamily: 'var(--font-mono)'
      }}>
        AGENT ARENA // Designed with high-fidelity glassmorphism, procedural synth audio, and reactive pathfinding.
      </footer>
    </div>
  );
}

export default App;
