import React from 'react';
import { CheckCircle2, Compass, Map as MapIcon, Navigation, X } from 'lucide-react';
import type { LandmarkSpec, Vec3 } from '../types/game';
import { HOI_AN_LANDMARKS } from '../world/data/hoiAnLandmarks';

interface TourismMapModalProps {
  playerPosition: Vec3;
  discoveredIds: string[];
  navTargetId: string | null;
  tourGuideEnabled: boolean;
  onEnableTourGuide: () => void;
  onSelectNavTarget: (landmark: LandmarkSpec) => void;
  onClearNavTarget: () => void;
  onClose: () => void;
}

// Map world coordinates (x: [-28, 28], z: [-86, 44]) -> SVG (width 360, height 460)
function worldToMap(x: number, z: number): { mx: number; my: number } {
  const mx = ((x + 28) / 56) * 360;
  const my = ((z + 86) / 130) * 460;
  return { mx, my };
}

export const TourismMapModal: React.FC<TourismMapModalProps> = ({
  playerPosition,
  discoveredIds,
  navTargetId,
  tourGuideEnabled,
  onEnableTourGuide,
  onSelectNavTarget,
  onClearNavTarget,
  onClose,
}) => {
  const playerPt = worldToMap(playerPosition.x, playerPosition.z);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 42,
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
          maxWidth: 700,
          background: '#1E1814',
          border: '1px solid rgba(245, 196, 81, 0.35)',
          borderRadius: 16,
          padding: 20,
          color: '#F8F4EC',
          boxShadow: '0 24px 64px rgba(0,0,0,0.65)',
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 360px) 1fr',
          gap: 18,
        }}
      >
        {/* 2D Map Canvas */}
        <div
          style={{
            background: '#27201A',
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.1)',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <svg viewBox="0 0 360 460" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Hoai River & Chua Cau Canal */}
            <rect x="0" y="0" width="360" height="80" fill="#1E4E54" />
            <rect x="0" y="114" width="360" height="32" fill="#1E4E54" />
            <text x="16" y="26" fill="#99F6E4" fontSize="11" fontWeight="700">
              SÔNG HOÀI (ĐÊM HOA ĐĂNG)
            </text>

            {/* Riverfront Promenade */}
            <rect x="16" y="78" width="328" height="36" fill="#443B32" />

            {/* Old Quarter Main Street */}
            <rect x="150" y="146" width="60" height="310" fill="#4E453B" />

            {/* Alleyway to Garden Cafe */}
            <rect x="44" y="282" width="110" height="36" fill="#473F35" />
            <text x="48" y="304" fill="#FDE68A" fontSize="9" fontWeight="600">
              Ngõ Cà Phê Cổ
            </text>

            {/* Chua Cau Covered Bridge */}
            <rect x="164" y="112" width="32" height="36" fill="#7C2D12" stroke="#F5C451" strokeWidth="1" />

            {/* Suggested Tour Route Path */}
            <polyline
              points={HOI_AN_LANDMARKS.map((lm) => {
                const pt = worldToMap(lm.position[0], lm.position[2]);
                return `${pt.mx},${pt.my}`;
              }).join(' ')}
              fill="none"
              stroke="rgba(251, 191, 36, 0.35)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />

            {/* Navigation Line */}
            {navTargetId &&
              (() => {
                const target = HOI_AN_LANDMARKS.find((l) => l.id === navTargetId);
                if (!target) return null;
                const tPt = worldToMap(target.position[0], target.position[2]);
                return (
                  <line
                    x1={playerPt.mx}
                    y1={playerPt.my}
                    x2={tPt.mx}
                    y2={tPt.my}
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />
                );
              })()}

            {/* Landmarks */}
            {HOI_AN_LANDMARKS.map((lm) => {
              const pt = worldToMap(lm.position[0], lm.position[2]);
              const isDone = discoveredIds.includes(lm.id);
              const isNav = navTargetId === lm.id;
              return (
                <g
                  key={lm.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectNavTarget(lm)}
                >
                  {isNav && (
                    <circle cx={pt.mx} cy={pt.my} r="13" fill="none" stroke="#38BDF8" strokeWidth="2" />
                  )}
                  <circle
                    cx={pt.mx}
                    cy={pt.my}
                    r="7.5"
                    fill={isDone ? '#10B981' : '#F59E0B'}
                    stroke="#FFF"
                    strokeWidth="1.5"
                  />
                  <text
                    x={pt.mx + 11}
                    y={pt.my + 4}
                    fill="#FFF7ED"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {lm.name}
                  </text>
                </g>
              );
            })}

            {/* Player Current Position */}
            <circle cx={playerPt.mx} cy={playerPt.my} r="8" fill="rgba(56, 189, 248, 0.35)" />
            <circle cx={playerPt.mx} cy={playerPt.my} r="4.5" fill="#38BDF8" stroke="#FFF" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Right Info & Navigation List */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 17, color: '#F5C451' }}>
                <MapIcon size={18} />
                <span>Bản đồ Du lịch Hội An</span>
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
                }}
              >
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: 12.8, color: '#D6CFC4', lineHeight: 1.5, marginBottom: 12 }}>
              Chọn một địa danh bên dưới hoặc nhấn trực tiếp lên bản đồ để bật dẫn đường từ vị trí hiện tại của bạn.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {HOI_AN_LANDMARKS.map((lm) => {
                const isDone = discoveredIds.includes(lm.id);
                const isNav = navTargetId === lm.id;
                const dist = Math.round(
                  Math.hypot(playerPosition.x - lm.position[0], playerPosition.z - lm.position[2]),
                );
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => onSelectNavTarget(lm)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 11px',
                      borderRadius: 10,
                      border: isNav
                        ? '1px solid #38BDF8'
                        : '1px solid rgba(255,255,255,0.1)',
                      background: isNav ? 'rgba(56, 189, 248, 0.14)' : 'rgba(255,255,255,0.04)',
                      color: '#F8F4EC',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontSize: 12.8,
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      {isDone ? (
                        <CheckCircle2 size={14} color="#10B981" />
                      ) : (
                        <Compass size={14} color="#F59E0B" />
                      )}
                      <span>{lm.name}</span>
                    </span>
                    <span style={{ fontSize: 11.5, color: '#CBD5E1', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Navigation size={11} />
                      {dist}m
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: 11.5, color: '#CBD5E1' }}>
              <span style={{ color: '#38BDF8' }}>●</span> Bạn &nbsp;
              <span style={{ color: '#10B981' }}>●</span> Đã đến &nbsp;
              <span style={{ color: '#F59E0B' }}>●</span> Chưa đến
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {!tourGuideEnabled && (
                <button
                  type="button"
                  onClick={onEnableTourGuide}
                  style={{
                    background: 'rgba(245, 158, 11, 0.2)',
                    color: '#FCD34D',
                    border: '1px solid rgba(245, 158, 11, 0.4)',
                    borderRadius: 8,
                    padding: '7px 12px',
                    fontSize: 12.5,
                    cursor: 'pointer',
                  }}
                >
                  Theo tuyến gợi ý
                </button>
              )}
              {(navTargetId || tourGuideEnabled) && (
                <button
                  type="button"
                  onClick={onClearNavTarget}
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    color: '#E2E8F0',
                    border: 'none',
                    borderRadius: 8,
                    padding: '7px 12px',
                    fontSize: 12.5,
                    cursor: 'pointer',
                  }}
                >
                  Bỏ qua tuyến
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                style={{
                  background: '#D97706',
                  color: '#FFF',
                  border: 'none',
                  borderRadius: 8,
                  padding: '7px 14px',
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                Đóng (M / ESC)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
