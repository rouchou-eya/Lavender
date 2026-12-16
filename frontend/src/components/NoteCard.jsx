import { useState, useRef } from 'react';
import { API_URL, CUTE_PRESETS, TEXT_COLORS, FONTS } from '../themes';

function parseNoteData(rawContent) {
  try {
    const parsed = JSON.parse(rawContent);
    if (parsed && typeof parsed === 'object' && 'text' in parsed) return parsed;
  } catch {
    // Compatibility for plain text notes
  }
  return {
    text: rawContent || '',
    customBg: '#ffffff',
    borderColor: '#e2e8f0',
    shape: 'rounded',
    isHeadline: false,
    fontIdx: 0,
    textColor: '#1e293b',
  };
}

export default function NoteCard({ id, data, selected }) {
  const [styleState, setStyleState] = useState(() => parseNoteData(data.rawContent));
  const textareaRef = useRef(null);

  const persist = (nextState, el = textareaRef.current) => {
    setStyleState(nextState);
    fetch(API_URL + '/' + id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: JSON.stringify(nextState),
        width: el ? el.offsetWidth : data.width,
        height: el ? el.offsetHeight : data.height,
      }),
    });
  };

  const cardBg = styleState.customBg || '#ffffff';
  const cardBorder = styleState.borderColor || '#e2e8f0';

  const toolBtnStyle = {
    fontSize: '11px',
    fontWeight: '600',
    color: '#1e293b',
    padding: '3px 7px',
    borderRadius: '5px',
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    cursor: 'pointer',
  };

  return (
    <div style={{ position: 'relative' }}>
      {selected && (
        <div
          className="nodrag"
          style={{
            position: 'absolute',
            top: '-44px',
            left: '0',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '5px 8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            zIndex: 50,
            whiteSpace: 'nowrap',
          }}
        >
          <button
            onClick={() => persist({ ...styleState, isHeadline: !styleState.isHeadline })}
            style={{ ...toolBtnStyle, background: styleState.isHeadline ? '#fce7f3' : '#f8fafc' }}
            title="Toggle Headline"
          >
            H1
          </button>

          <button
            onClick={() => persist({ ...styleState, fontIdx: (styleState.fontIdx + 1) % FONTS.length })}
            style={toolBtnStyle}
            title="Switch Font"
          >
            {FONTS[styleState.fontIdx].label}
          </button>

          <button
            onClick={() =>
              persist({ ...styleState, shape: styleState.shape === 'rounded' ? 'square' : 'rounded' })
            }
            style={toolBtnStyle}
            title="Toggle Rounded vs Square"
          >
            {styleState.shape === 'rounded' ? '▢ Round' : '□ Square'}
          </button>

          <span style={{ color: '#cbd5e1' }}>|</span>

          {CUTE_PRESETS.map((c) => (
            <button
              key={c.name}
              onClick={() => persist({ ...styleState, customBg: c.bg, borderColor: c.border })}
              title={c.name}
              style={{
                width: '15px',
                height: '15px',
                borderRadius: '50%',
                background: c.bg,
                border: cardBg === c.bg ? '2px solid #475569' : '1px solid ' + c.border,
                cursor: 'pointer',
                padding: 0,
              }}
            />
          ))}

          <label
            title="Custom RGB Card Color"
            style={{
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)',
              border: '1px solid #cbd5e1',
              cursor: 'pointer',
              overflow: 'hidden',
              display: 'inline-block',
            }}
          >
            <input
              type="color"
              value={cardBg.startsWith('#') ? cardBg : '#ffffff'}
              onChange={(e) => persist({ ...styleState, customBg: e.target.value, borderColor: '#cbd5e1' })}
              style={{ opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }}
            />
          </label>

          <span style={{ color: '#cbd5e1' }}>|</span>

          {TEXT_COLORS.map((tc) => (
            <button
              key={tc}
              onClick={() => persist({ ...styleState, textColor: tc })}
              title="Text Color"
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '3px',
                background: tc,
                border: styleState.textColor === tc ? '2px solid #94a3b8' : 'none',
                cursor: 'pointer',
                padding: 0,
              }}
            />
          ))}
        </div>
      )}

      <div
        style={{
          background: cardBg,
          border: '1.5px solid ' + (selected ? '#f472b6' : cardBorder),
          borderRadius: styleState.shape === 'rounded' ? '12px' : '0px',
          padding: '8px 12px 12px 12px',
          width: 'fit-content',
          boxShadow: '0 3px 10px rgba(0,0,0,0.06)',
          transition: 'border-radius 0.15s ease',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2px' }}>
          <button
            className="nodrag"
            onClick={() => data.onDelete(id)}
            title="Delete note"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              fontSize: '14px',
              lineHeight: '1',
              padding: '0 2px',
            }}
          >
            ×
          </button>
        </div>

        <textarea
          ref={textareaRef}
          className="nodrag"
          defaultValue={styleState.text}
          onBlur={(e) => persist({ ...styleState, text: e.target.value }, e.target)}
          onMouseUp={(e) => persist({ ...styleState, text: e.target.value }, e.target)}
          placeholder={styleState.isHeadline ? 'Headline...' : 'Type a note...'}
          style={{
            display: 'block',
            width: (data.width || 200) + 'px',
            height: (data.height || 80) + 'px',
            minWidth: '140px',
            minHeight: '50px',
            border: 'none',
            outline: 'none',
            resize: 'both',
            fontFamily: FONTS[styleState.fontIdx].value,
            fontSize: styleState.isHeadline ? '20px' : '14px',
            fontWeight: styleState.isHeadline ? '700' : '400',
            color: styleState.textColor,
            background: 'transparent',
          }}
        />
      </div>
    </div>
  );
}
