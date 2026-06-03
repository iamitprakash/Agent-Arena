import React, { useState } from 'react';

export function LogPanel({ logs }) {
  const [activeTab, setActiveTab] = useState('activity');

  const activityLogs = logs.filter(l => l.type === 'activity');
  const socialLogs = logs.filter(l => l.type === 'social');

  return (
    <div className="glass-panel" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '350px',
      overflow: 'hidden'
    }}>
      {/* Header Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(0, 0, 0, 0.2)',
        padding: '0 10px'
      }}>
        <button
          onClick={() => setActiveTab('activity')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'activity' ? '2px solid #ffaa00' : '2px solid transparent',
            color: activeTab === 'activity' ? '#ffaa00' : 'rgba(255,255,255,0.4)',
            padding: '12px 16px',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer',
            fontFamily: 'var(--font-ui)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}
        >
          ⚙️ Activity Feed ({activityLogs.length})
        </button>
        <button
          onClick={() => setActiveTab('social')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'social' ? '2px solid #00f0ff' : '2px solid transparent',
            color: activeTab === 'social' ? '#00f0ff' : 'rgba(255,255,255,0.4)',
            padding: '12px 16px',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer',
            fontFamily: 'var(--font-ui)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}
        >
          💬 Social Transcripts ({socialLogs.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
        {activeTab === 'activity' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
            {activityLogs.length === 0 ? (
              <div style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', marginTop: '40px' }}>
                No events recorded. Play the simulation to generate activity.
              </div>
            ) : (
              activityLogs.map((log) => (
                <div key={log.id} style={{
                  display: 'flex',
                  gap: '12px',
                  lineHeight: '140%',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
                  paddingBottom: '6px'
                }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.3)', flexShrink: 0 }}>[{log.time}]</span>
                  <div>
                    <span style={{ color: '#fff', fontWeight: '500' }}>{log.text}</span>
                    {log.details && (
                      <div style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '10px', marginTop: '2px' }}>
                        &rsaquo; {log.details}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {socialLogs.length === 0 ? (
              <div style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', marginTop: '40px', fontSize: '12px' }}>
                No social dialogues recorded yet. Agents converse when crossing adjacent paths!
              </div>
            ) : (
              socialLogs.map((log) => (
                <div key={log.id} style={{
                  background: 'rgba(255,255,255,0.01)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: '8px',
                  padding: '12px'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '10px',
                    color: 'rgba(255, 255, 255, 0.4)',
                    marginBottom: '10px',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    <span>{log.text}</span>
                    <span>[{log.time}]</span>
                  </div>
                  
                  {/* Speech dialogues */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {Array.isArray(log.details) && log.details.map((chat, idx) => (
                      <div key={idx} style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: idx % 2 === 0 ? 'flex-start' : 'flex-end'
                      }}>
                        <span style={{ fontSize: '9px', color: chat.color, fontWeight: 'bold', marginBottom: '2px' }}>
                          {chat.speaker}
                        </span>
                        <div style={{
                          maxWidth: '85%',
                          backgroundColor: idx % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0, 240, 255, 0.05)',
                          border: `1px solid ${idx % 2 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(0, 240, 255, 0.2)'}`,
                          borderRadius: '6px',
                          padding: '6px 10px',
                          fontSize: '11px',
                          color: '#fff',
                          lineHeight: '135%'
                        }}>
                          {chat.text}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
