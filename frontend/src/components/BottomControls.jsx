import { useState } from 'react';
import { Controls, useReactFlow } from '@xyflow/react';
import { BOARD_THEMES } from '../themes';

export default function BottomControls({ zoomPercent, boardBg, setBoardBg, setDotColor }) {
  const [showBgPicker, setShowBgPicker] = useState(false);
  const { zoomTo } = useReactFlow();

  return (
    <>
      <Controls position="bottom-left" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <button
          className="react-flow__controls-button"
          onClick={() => setShowBgPicker(!showBgPicker)}
          title="Board Background Color"
          style={{ fontSize: '13px' }}
        >
          🎨
        </button>
      </Controls>

      {showBgPicker && (
        <div
          style={{
            position: 'absolute',
            bottom: '18px',
            left: '58px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '8px 10px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            zIndex: 30,
          }}
        >
          {BOARD_THEMES.map((t) => (
            <button
              key={t.name}
              onClick={() => {
                setBoardBg(t.bg);
                setDotColor(t.dots);
              }}
              title={t.name}
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                background: t.bg,
                border: boardBg === t.bg ? '2px solid #db2777' : '1px solid #cbd5e1',
                cursor: 'pointer',
                padding: 0,
              }}
            />
          ))}
          <label
            title="Custom Board RGB Color"
            style={{
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)',
              border: '1px solid #cbd5e1',
              cursor: 'pointer',
              overflow: 'hidden',
            }}
          >
            <input
              type="color"
              value={boardBg}
              onChange={(e) => {
                setBoardBg(e.target.value);
                setDotColor('#cbd5e1');
              }}
              style={{ opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }}
            />
          </label>
        </div>
      )}

      <button
        onClick={() => zoomTo(1)}
        title="Click to reset zoom to 100%"
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(255, 255, 255, 0.9)',
          border: '1px solid #e2e8f0',
          borderRadius: '999px',
          padding: '4px 12px',
          fontSize: '12px',
          fontWeight: '600',
          color: '#475569',
          cursor: 'pointer',
          boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
          zIndex: 20,
        }}
      >
        {zoomPercent}%
      </button>
    </>
  );
}