import React from 'react';
import { Award, CheckCircle2, MapPin, Sparkles, X } from 'lucide-react';
import type { LandmarkSpec } from '../types/game';

interface TourismModalProps {
  landmark: LandmarkSpec;
  isNewlyDiscovered: boolean;
  discoveredCount: number;
  totalLandmarks: number;
  onClose: () => void;
}

function LandmarkIllustration({ landmark }: { landmark: LandmarkSpec }) {
  return (
    <div
      style={{
        position: 'relative',
        height: 158,
        borderRadius: 12,
        overflow: 'hidden',
        background: `linear-gradient(135deg, ${landmark.accentColor}dd 0%, #2b1a12 100%)`,
        border: '1px solid rgba(255, 255, 255, 0.14)',
        display: 'flex',
        alignItems: 'flex-end',
        padding: 16,
      }}
    >
      <svg
        viewBox="0 0 400 140"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.28,
        }}
        preserveAspectRatio="none"
      >
        <path d="M0 110 Q100 60 200 105 T400 95 L400 140 L0 140 Z" fill="#F5C451" />
        <path d="M40 115 L90 55 L140 115 Z" fill="#FFF4DF" />
        <path d="M145 115 L205 42 L265 115 Z" fill="#FFF4DF" />
        <circle cx="330" cy="40" r="22" fill="#FDE68A" />
      </svg>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 10px',
            borderRadius: 999,
            background: 'rgba(15, 12, 10, 0.65)',
            color: '#FCD34D',
            fontSize: 11,
            fontWeight: 700,
            marginBottom: 6,
          }}
        >
          <MapPin size={12} />
          <span>{landmark.category}</span>
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#FFFDF8', margin: 0 }}>
          {landmark.name}
        </h2>
      </div>
    </div>
  );
}

export const TourismModal: React.FC<TourismModalProps> = ({
  landmark,
  isNewlyDiscovered,
  discoveredCount,
  totalLandmarks,
  onClose,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        background: 'rgba(14, 11, 9, 0.72)',
        backdropFilter: 'blur(6px)',
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        style={{
          width: '100%',
          maxWidth: 560,
          maxHeight: '88vh',
          overflowY: 'auto',
          background: '#1E1814',
          border: '1px solid rgba(245, 196, 81, 0.35)',
          borderRadius: 16,
          padding: 22,
          color: '#F8F4EC',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#34D399', fontSize: 13, fontWeight: 700 }}>
            <CheckCircle2 size={16} />
            <span>
              {isNewlyDiscovered
                ? `Mở khóa địa điểm mới! (${discoveredCount}/${totalLandmarks})`
                : `Đã khám phá (${discoveredCount}/${totalLandmarks})`}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: 8,
              color: '#F8F4EC',
              padding: '5px 8px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
            }}
            aria-label="Đóng"
          >
            <X size={16} />
          </button>
        </div>

        <LandmarkIllustration landmark={landmark} />

        <p style={{ fontSize: 14.5, lineHeight: 1.55, color: '#FDE68A', fontWeight: 500 }}>
          {landmark.summary}
        </p>

        <div>
          <h3 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#D6C7B2', marginBottom: 6 }}>
            Lịch sử &amp; Kiến trúc
          </h3>
          <p style={{ fontSize: 13.8, lineHeight: 1.6, color: '#E7E0D6' }}>{landmark.history}</p>
        </div>

        <div>
          <h3 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#D6C7B2', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={14} color="#FBBF24" />
            <span>Điểm thú vị</span>
          </h3>
          <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13.4, lineHeight: 1.5, color: '#DDD4C8' }}>
            {landmark.funFacts.map((fact, idx) => (
              <li key={idx}>{fact}</li>
            ))}
          </ul>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            paddingTop: 10,
            borderTop: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#FBBF24' }}>
            <Award size={16} />
            <span>Huy hiệu: <strong>{landmark.badgeTitle}</strong></span>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#D97706',
              color: '#FFF',
              border: 'none',
              borderRadius: 10,
              padding: '9px 18px',
              fontWeight: 700,
              fontSize: 13.5,
              cursor: 'pointer',
            }}
          >
            Tiếp tục khám phá (E / ESC)
          </button>
        </div>
      </div>
    </div>
  );
};

