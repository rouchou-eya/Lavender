import { useState } from 'react';
import { SIDEBAR_TOOLS, MORE_TOOLS } from '../constants/tools';

export default function Sidebar({ onSpawnCenter, onDropAtScreenPos, onUploadImageClick }) {
  const [moreOpen, setMoreOpen] = useState(false);

  // Combines click-to-center AND icon-only ghost drag
  const handleToolPointerDown = (e, tool) => {
    if (e.button !== 0) return;
    if (tool.key === 'image') {
      onUploadImageClick();
      return;
    }

    const startX = e.clientX;
    const startY = e.clientY;
    let ghost = null;

    const onMove = (ev) => {
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (!ghost && dist > 6) {
        ghost = document.createElement('div');
        ghost.innerHTML = tool.svg;
        ghost.style.cssText = `
          position: fixed;
          pointer-events: none;
          z-index: 9999;
          transform: translate(-50%, -50%);
          background: ${tool.accent};
          color: ${tool.stroke};
          border: 1.5px solid ${tool.stroke};
          border-radius: 10px;
          padding: 8px;
          box-shadow: 0 6px 16px rgba(0,0,0,0.12);
        `;
        document.body.appendChild(ghost);
      }
      if (ghost) {
        ghost.style.left = ev.clientX + 'px';
        ghost.style.top = ev.clientY + 'px';
      }
    };

    const onUp = (ev) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);

      if (ghost) {
        ghost.remove();
        // Dropped onto canvas area (past the 68px sidebar)
        if (ev.clientX > 68) {
          onDropAtScreenPos(tool.key, ev.clientX, ev.clientY);
        }
      } else {
        // Simple click without dragging -> spawn at center
        onSpawnCenter(tool.key);
      }
      setMoreOpen(false);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div
      style={{
        width: '68px',
        background: '#ffffff',
        borderRight: '1px solid #fce7f3',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: '18px',
        gap: '14px',
        zIndex: 20,
        position: 'relative',
        userSelect: 'none',
      }}
    >
      {SIDEBAR_TOOLS.map((tool) => (
        <div
          key={tool.key}
          onPointerDown={(e) => handleToolPointerDown(e, tool)}
          title={`Click or drag to add ${tool.label}`}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            cursor: 'grab',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: tool.accent,
              color: tool.stroke,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}
            dangerouslySetInnerHTML={{ __html: tool.svg }}
          />
          <span style={{ fontSize: '11px', fontWeight: '600', color: '#475569' }}>
            {tool.label}
          </span>
        </div>
      ))}

      {/* More (...) Button */}
      <button
        onClick={() => setMoreOpen(!moreOpen)}
        title="More tools"
        style={{
          width: '36px',
          height: '24px',
          borderRadius: '999px',
          border: '1px solid #e2e8f0',
          background: moreOpen ? '#fce7f3' : '#f8fafc',
          color: '#475569',
          fontWeight: '700',
          cursor: 'pointer',
          marginTop: '4px',
        }}
      >
        •••
      </button>

      {/* Popover Menu for Extra Tools */}
      {moreOpen && (
        <div
          style={{
            position: 'absolute',
            left: '76px',
            top: '260px',
            background: '#ffffff',
            border: '1px solid #fce7f3',
            borderRadius: '12px',
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
            width: '120px',
            zIndex: 40,
          }}
        >
          {MORE_TOOLS.map((m) => (
            <button
              key={m.key}
              onClick={() => {
                onSpawnCenter(m.key);
                setMoreOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 8px',
                border: 'none',
                borderRadius: '8px',
                background: 'transparent',
                color: '#1e293b',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span>{m.icon}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
