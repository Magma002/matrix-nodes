'use client';

import React, { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function ThemeSelector() {
  const { currentTheme, setTheme, themes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const iconBtnStyle = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 36, height: 36, borderRadius: 8, background: 'transparent',
    border: '1px solid transparent', color: '#94a3b8',
    cursor: 'pointer', textDecoration: 'none',
    transition: 'color .2s,background .2s,border-color .2s,transform .2s',
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Theme Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={iconBtnStyle}
        className="nn-icon-btn"
        title="Choose Theme"
        onMouseOver={e => {
          e.currentTarget.style.color = '#fff';
          e.currentTarget.style.background = 'rgba(255,255,255,.08)';
          e.currentTarget.style.borderColor = 'rgba(255,255,255,.15)';
          e.currentTarget.style.transform = 'translateY(-1px)';
        }}
        onMouseOut={e => {
          e.currentTarget.style.color = '#94a3b8';
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.borderColor = 'transparent';
          e.currentTarget.style.transform = '';
        }}
      >
        {/* Palette Icon */}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="13.5" cy="6.5" r=".5"/>
            <circle cx="17.5" cy="10.5" r=".5"/>
            <circle cx="8.5" cy="7.5" r=".5"/>
            <circle cx="6.5" cy="12.5" r=".5"/>
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>
          </svg>
        </button>

      {/* Theme Selector Modal */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,.65)',
              backdropFilter: 'blur(6px)', zIndex: 998
            }}
            onClick={() => setIsOpen(false)}
          />
          
          {/* Theme Panel - Navigation Style */}
          <div style={{
            position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 320,
            background: 'linear-gradient(160deg,#16191f 0%,#0e1117 100%)',
            border: '1px solid rgba(61,169,252,.15)', borderRadius: 12, padding: 16,
            boxShadow: '0 20px 50px rgba(0,0,0,.7),0 0 0 1px rgba(61,169,252,.06),0 4px 30px rgba(61,169,252,.08)',
            zIndex: 999,
          }}>
            {/* Top accent line */}
            <div style={{
              position: 'absolute', top: -1, left: 24, right: 24, height: 1,
              background: 'linear-gradient(90deg,transparent,#3da9fc 50%,transparent)',
            }}/>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ margin: 0, color: '#fff', fontSize: 16, fontWeight: 600 }}>Choose Theme</h3>
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  width: 24, height: 24, borderRadius: 6, background: 'rgba(255,255,255,.1)',
                  border: 'none', color: 'rgba(255,255,255,.7)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background .2s'
                }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,.2)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,.1)'; }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Theme Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {themes.map((theme) => (
                <button
                  key={theme.name}
                  onClick={() => {
                    setTheme(theme);
                    setIsOpen(false);
                  }}
                  style={{
                    position: 'relative', padding: 12, borderRadius: 8,
                    border: currentTheme.name === theme.name 
                      ? '2px solid rgba(61,169,252,.5)' 
                      : '2px solid rgba(255,255,255,.1)',
                    background: currentTheme.name === theme.name 
                      ? 'rgba(61,169,252,.1)' 
                      : 'rgba(255,255,255,.025)',
                    cursor: 'pointer',
                    transition: 'all .2s ease',
                  }}
                  onMouseOver={e => {
                    if (currentTheme.name !== theme.name) {
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,.3)';
                      e.currentTarget.style.background = 'rgba(255,255,255,.05)';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }
                  }}
                  onMouseOut={e => {
                    if (currentTheme.name !== theme.name) {
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,.1)';
                      e.currentTarget.style.background = 'rgba(255,255,255,.025)';
                      e.currentTarget.style.transform = '';
                    }
                  }}
                  title={theme.name}
                >
                  <div style={{
                    width: '100%', height: 32, borderRadius: 6,
                    background: theme.primary, marginBottom: 8,
                    transition: 'transform .2s'
                  }} />
                  <div style={{
                    fontSize: 12, color: '#e2e8f0', fontWeight: 500,
                    textAlign: 'center'
                  }}>
                    {theme.name}
                  </div>
                  {currentTheme.name === theme.name && (
                    <div style={{
                      position: 'absolute', top: -2, right: -2,
                      width: 16, height: 16, borderRadius: '50%',
                      background: '#3da9fc', color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Footer */}
            <div style={{
              marginTop: 16, paddingTop: 12,
              borderTop: '1px solid rgba(255,255,255,.1)'
            }}>
              <p style={{
                margin: 0, fontSize: 11, color: 'rgba(255,255,255,.5)',
                textAlign: 'center'
              }}>
                Theme changes apply instantly across the site
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
