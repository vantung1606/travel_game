import React from 'react';

function dispatchKey(code: string, key: string, down: boolean) {
  window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key, bubbles: true }));
}

export const MobileControls: React.FC = () => {
  const padBtn = (label: string, code: string, key: string): React.ReactNode => (
    <button
      type="button"
      onPointerDown={() => dispatchKey(code, key, true)}
      onPointerUp={() => dispatchKey(code, key, false)}
      onPointerLeave={() => dispatchKey(code, key, false)}
      style={{
        width: 46,
        height: 46,
        borderRadius: 12,
        background: 'rgba(15, 23, 42, 0.72)',
        border: '1.5px solid rgba(250, 204, 21, 0.65)',
        color: '#FEF08A',
        fontWeight: 800,
        fontSize: 16,
        touchAction: 'none',
        userSelect: 'none',
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 64,
        left: 16,
        zIndex: 42,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <div>{padBtn('▲', 'KeyW', 'w')}</div>
      <div style={{ display: 'flex', gap: 6 }}>
        {padBtn('◀', 'KeyA', 'a')}
        {padBtn('▼', 'KeyS', 's')}
        {padBtn('▶', 'KeyD', 'd')}
      </div>
      <div style={{ marginTop: 4 }}>{padBtn('🦘', 'Space', ' ')}</div>
    </div>
  );
};

