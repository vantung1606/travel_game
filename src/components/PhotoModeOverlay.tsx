import React, { useState } from 'react';
import { Camera, Download, Sparkles, X } from 'lucide-react';
import { playTogetherActions } from '../systems/playTogetherStore';

export type PhotoFilterId = 'none' | 'warm' | 'retro' | 'night';

const FILTERS: Array<{ id: PhotoFilterId; name: string; css: string }> = [
  { id: 'none', name: 'Tự nhiên', css: 'none' },
  { id: 'warm', name: 'Ấm áp Hội An', css: 'sepia(0.28) saturate(1.25) brightness(1.05)' },
  { id: 'retro', name: 'Retro Phim Cũ', css: 'sepia(0.45) contrast(1.12) brightness(0.95)' },
  { id: 'night', name: 'Đêm Rực Rỡ', css: 'contrast(1.18) saturate(1.38)' },
];

interface PhotoModeOverlayProps {
  onClose: () => void;
}

export const PhotoModeOverlay: React.FC<PhotoModeOverlayProps> = ({ onClose }) => {
  const [filter, setFilter] = useState<PhotoFilterId>('warm');
  const [showFrame, setShowFrame] = useState(true);
  const [flash, setFlash] = useState(false);

  const activeFilter = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];

  const handleCapture = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    setFlash(true);
    window.setTimeout(() => setFlash(false), 180);

    try {
      const dataUrl = canvas.toDataURL('image/png');
      playTogetherActions.savePhotoToAlbum(dataUrl, activeFilter.name);

      const link = document.createElement('a');
      link.download = `hoi-an-checkin-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // ignore if tainted
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        pointerEvents: 'none',
        backdropFilter: activeFilter.css !== 'none' ? activeFilter.css : undefined,
      }}
    >
      {/* Flash animation */}
      {flash && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#fff',
            opacity: 0.75,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Decorative Postcard Frame */}
      {showFrame && (
        <div
          style={{
            position: 'fixed',
            inset: 14,
            border: '4px solid rgba(250, 204, 21, 0.75)',
            borderRadius: 20,
            pointerEvents: 'none',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            padding: 16,
          }}
        >
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.78)',
              color: '#FDE047',
              padding: '6px 14px',
              borderRadius: 999,
              fontWeight: 800,
              fontSize: 13,
              border: '1px solid #FACC15',
            }}
          >
            🏮 Tôi ❤️ Hội An — Virtual Journey
          </div>
        </div>
      )}

      {/* Bottom Photo Controls */}
      <div
        style={{
          position: 'fixed',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(15, 23, 42, 0.92)',
          border: '1.5px solid #FACC15',
          borderRadius: 999,
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          pointerEvents: 'auto',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            style={{
              background: filter === f.id ? '#EAB308' : '#1E293B',
              color: filter === f.id ? '#0F172A' : '#F8FAFC',
              border: 'none',
              padding: '6px 12px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {f.name}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setShowFrame((v) => !v)}
          style={{
            background: showFrame ? '#0284C7' : '#334155',
            color: '#fff',
            border: 'none',
            padding: '6px 12px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Sparkles size={13} style={{ display: 'inline', marginRight: 4 }} />
          Khung Ảnh
        </button>

        <button
          type="button"
          onClick={handleCapture}
          style={{
            background: '#16A34A',
            color: '#fff',
            border: 'none',
            padding: '7px 16px',
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Camera size={15} /> Chụp & Tải PNG <Download size={13} />
        </button>

        <button
          type="button"
          onClick={onClose}
          style={{
            background: '#EF4444',
            color: '#fff',
            border: 'none',
            width: 30,
            height: 30,
            borderRadius: 999,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          title="Thoát Chế Độ Chụp Ảnh"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

