import React, { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  Camera,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  HelpCircle,
  LogOut,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Moon,
  Navigation,
  Pause,
  Play,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import type {
  CameraMode,
  GraphicsQuality,
  LandmarkSpec,
  NpcSpec,
  PerformanceStats,
  PlayerTelemetry,
  TimeOfDay,
} from '../types/game';
import { TIME_PHASE_HOURS, TIME_PHASE_LABELS } from '../types/game';
import type { NearbyInteractionTarget } from '../world/components/LandmarkMarkers';
import { HOI_AN_LANDMARKS, getQuestRewardBadge } from '../world/data/hoiAnLandmarks';
import { formatGameClock, subscribeGameClock } from '../world/systems/dayNightCycle';

interface GameHudProps {
  zoneName: string;
  cameraMode: CameraMode;
  timeOfDay: TimeOfDay;
  autoCycle: boolean;
  graphicsQuality: GraphicsQuality;
  showPerfHud: boolean;
  showControlsHint: boolean;
  perfStats: PerformanceStats | null;
  telemetry: PlayerTelemetry | null;
  discoveredIds: string[];
  nearbyTarget: NearbyInteractionTarget;
  activeNpcChat: NpcSpec | null;
  navTarget: LandmarkSpec | null;
  souvenirCount: number;
  onBuySouvenir: () => void;
  onToggleMap: () => void;
  onClearNavTarget: () => void;
  onInteract: () => void;
  onCloseNpcChat: () => void;
  onToggleCamera: () => void;
  onToggleTimeOfDay: () => void;
  onToggleAutoCycle: () => void;
  onCycleQuality: () => void;
  onTogglePerfHud: () => void;
  onToggleControlsHint: () => void;
  onExitToMenu: () => void;
}

const QUALITY_LABEL: Record<GraphicsQuality, string> = {
  high: 'Cao (High)',
  medium: 'Trung bình',
  low: 'Nhẹ (Low)',
};

function renderPhaseIcon(phase: TimeOfDay) {
  if (phase === 'dawn') return <Sunrise size={15} />;
  if (phase === 'day') return <Sun size={15} />;
  if (phase === 'sunset') return <Sunset size={15} />;
  return <Moon size={15} />;
}

export const GameHud: React.FC<GameHudProps> = ({
  zoneName,
  cameraMode,
  timeOfDay,
  autoCycle,
  graphicsQuality,
  showPerfHud,
  showControlsHint,
  perfStats,
  telemetry,
  discoveredIds,
  nearbyTarget,
  activeNpcChat,
  navTarget,
  souvenirCount,
  onBuySouvenir,
  onToggleMap,
  onClearNavTarget,
  onInteract,
  onCloseNpcChat,
  onToggleCamera,
  onToggleTimeOfDay,
  onToggleAutoCycle,
  onCycleQuality,
  onTogglePerfHud,
  onToggleControlsHint,
  onExitToMenu,
}) => {
  const isFirstPerson = cameraMode === 'first-person';
  const [clockText, setClockText] = useState(() => formatGameClock(TIME_PHASE_HOURS[timeOfDay]));
  const [livePhase, setLivePhase] = useState<TimeOfDay>(timeOfDay);
  const [showQuestList, setShowQuestList] = useState(false);

  const rewardBadge = getQuestRewardBadge(discoveredIds.length, HOI_AN_LANDMARKS.length);

  useEffect(() => {
    setLivePhase(timeOfDay);
    setClockText(formatGameClock(TIME_PHASE_HOURS[timeOfDay]));
  }, [timeOfDay]);

  useEffect(() => {
    return subscribeGameClock((text, phase) => {
      setClockText(text);
      setLivePhase(phase);
    });
  }, []);

  return (
    <div className="hud-layer" aria-live="polite">
      {/* Top Bar */}
      <div className="hud-top">
        <div className="hud-zone-pill">
          <Compass size={16} />
          <div>
            <strong>{zoneName}</strong>
            <span>
              {telemetry
                ? `Tọa độ: ${telemetry.position.x.toFixed(1)}, ${telemetry.position.z.toFixed(1)}`
                : 'Đang đồng bộ vị trí...'}
            </span>
          </div>
        </div>

        <div className="hud-actions">
          <button
            type="button"
            className="hud-btn"
            onClick={onToggleCamera}
            title="Chuyển góc nhìn (Phím V)"
          >
            <Camera size={15} />
            <span>{isFirstPerson ? 'Góc nhìn 1' : 'Góc nhìn 3'} (V)</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onToggleTimeOfDay}
            title="Chuyển nhanh mốc thời gian (Bình minh / Ban ngày / Hoàng hôn / Ban đêm)"
          >
            {renderPhaseIcon(livePhase)}
            <Clock size={13} style={{ opacity: 0.75 }} />
            <span>
              {clockText} • {TIME_PHASE_LABELS[livePhase]}
            </span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onToggleAutoCycle}
            title={autoCycle ? 'Tạm dừng trôi thời gian' : 'Bật tự động trôi thời gian'}
          >
            {autoCycle ? <Pause size={14} /> : <Play size={14} />}
            <span>{autoCycle ? 'Tự động' : 'Đang dừng'}</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onCycleQuality}
            title="Đổi mức chất lượng đồ họa"
          >
            <SlidersHorizontal size={15} />
            <span>{QUALITY_LABEL[graphicsQuality]}</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onTogglePerfHud}
            title="Bật/tắt bảng thông số hiệu năng (F3)"
          >
            <Activity size={15} />
            <span>F3</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onToggleMap}
            title="Mở Bản đồ Du lịch 2D (Phím M)"
          >
            <MapIcon size={15} color="#38BDF8" />
            <span>Bản đồ (M)</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={() => setShowQuestList((prev) => !prev)}
            title="Xem danh sách nhiệm vụ khám phá Hội An"
          >
            <Award size={15} color="#FBBF24" />
            <span>
              Khám phá {discoveredIds.length}/{HOI_AN_LANDMARKS.length}
            </span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onToggleControlsHint}
            title="Bật/tắt thanh hướng dẫn (Phím H)"
          >
            <HelpCircle size={15} />
            <span>H</span>
          </button>

          <button
            type="button"
            className="hud-btn danger"
            onClick={onExitToMenu}
            title="Quay lại màn hình chính"
          >
            <LogOut size={15} />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Compact Quest Tracker Panel */}
      {showQuestList && (
        <div
          style={{
            position: 'fixed',
            top: 78,
            right: 20,
            width: 268,
            background: 'rgba(20, 17, 15, 0.86)',
            color: '#F5EFE6',
            border: '1px solid rgba(245, 196, 81, 0.28)',
            borderRadius: 12,
            padding: '12px 14px',
            fontSize: 12.5,
            backdropFilter: 'blur(8px)',
            zIndex: 25,
          }}
        >
          <div style={{ fontWeight: 700, color: '#F5C451', marginBottom: 4 }}>
            Nhiệm vụ Khám phá Hội An ({discoveredIds.length}/{HOI_AN_LANDMARKS.length})
          </div>
          <div style={{ fontSize: 11.5, color: '#FCD34D', marginBottom: 8 }}>
            Huy hiệu: <strong>{rewardBadge}</strong>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {HOI_AN_LANDMARKS.map((lm) => {
              const done = discoveredIds.includes(lm.id);
              return (
                <div
                  key={lm.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 7,
                    color: done ? '#6EE7B7' : '#D6CFC4',
                  }}
                >
                  {done ? <CheckCircle2 size={14} /> : <Circle size={14} style={{ opacity: 0.55 }} />}
                  <span>{lm.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Performance HUD (F3) */}
      {showPerfHud && (
        <div
          style={{
            position: 'fixed',
            top: 78,
            left: 20,
            background: 'rgba(20, 17, 15, 0.78)',
            color: '#F5EFE6',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderRadius: 10,
            padding: '10px 14px',
            fontSize: 12.5,
            lineHeight: 1.55,
            backdropFilter: 'blur(8px)',
            pointerEvents: 'none',
            minWidth: 195,
          }}
        >
          <div style={{ fontWeight: 700, color: '#F5C451', marginBottom: 4 }}>
            Hiệu năng 3D (F3 để ẩn/hiện)
          </div>
          <div>FPS: <strong>{perfStats ? perfStats.fps : '--'}</strong></div>
          <div>Draw Calls: <strong>{perfStats ? perfStats.drawCalls : '--'}</strong></div>
          <div>Triangles: <strong>{perfStats ? perfStats.triangles.toLocaleString('en-US') : '--'}</strong></div>
          <div>Đồ họa: <strong>{QUALITY_LABEL[graphicsQuality]}</strong></div>
        </div>
      )}

      {/* Center Crosshair in First Person */}
      {isFirstPerson && <div className="hud-crosshair" />}

      {/* Active Navigation Banner */}
      {navTarget && telemetry && (
        <div
          style={{
            position: 'fixed',
            top: 78,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(56, 189, 248, 0.45)',
            borderRadius: 999,
            padding: '6px 14px',
            color: '#E0F2FE',
            fontSize: 12.5,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            backdropFilter: 'blur(6px)',
            zIndex: 25,
          }}
        >
          <Navigation size={13} color="#38BDF8" />
          <span>
            Dẫn đường: <strong>{navTarget.name}</strong> (
            {Math.round(
              Math.hypot(
                telemetry.position.x - navTarget.position[0],
                telemetry.position.z - navTarget.position[2],
              ),
            )}
            m)
          </span>
          <button
            type="button"
            onClick={onClearNavTarget}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              fontSize: 12,
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* NPC Speech Bubble */}
      {activeNpcChat && (
        <div
          style={{
            position: 'fixed',
            bottom: 84,
            left: '50%',
            transform: 'translateX(-50%)',
            maxWidth: 460,
            width: 'calc(100% - 32px)',
            background: 'rgba(24, 19, 15, 0.92)',
            border: '1px solid rgba(245, 196, 81, 0.42)',
            borderRadius: 12,
            padding: '12px 16px',
            color: '#F8F4EC',
            boxShadow: '0 14px 34px rgba(0,0,0,0.45)',
            zIndex: 26,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <span style={{ fontWeight: 700, fontSize: 13, color: '#FBBF24', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <MessageCircle size={14} />
              {activeNpcChat.name} ({activeNpcChat.roleLabel})
            </span>
            <button
              type="button"
              onClick={onCloseNpcChat}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#CBD5E1',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              Đóng
            </button>
          </div>
          <p style={{ fontSize: 13.5, lineHeight: 1.45, color: '#EFE8DC' }}>{activeNpcChat.greeting}</p>
          {activeNpcChat.role === 'vendor' && (
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontSize: 12, color: '#FDE68A' }}>
                Đã mua kỷ niệm: <strong>{souvenirCount} món</strong>
              </span>
              <button
                type="button"
                onClick={onBuySouvenir}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: '#D97706',
                  color: '#FFF',
                  border: 'none',
                  borderRadius: 8,
                  padding: '6px 12px',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <ShoppingBag size={13} />
                <span>Mua đặc sản / Hoa đăng</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Nearby Interaction Prompt (E key) */}
      {nearbyTarget && !activeNpcChat && (
        <div
          style={{
            position: 'fixed',
            bottom: 66,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 25,
          }}
        >
          <button
            type="button"
            onClick={onInteract}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(217, 119, 6, 0.92)',
              color: '#FFF',
              border: '1px solid rgba(253, 224, 71, 0.5)',
              borderRadius: 999,
              padding: '8px 18px',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 10px 26px rgba(0,0,0,0.4)',
            }}
          >
            <MapPin size={15} />
            <span>
              {nearbyTarget.kind === 'landmark'
                ? `Nhấn [E] để khám phá: ${nearbyTarget.landmark.name}`
                : `Nhấn [E] để trò chuyện với ${nearbyTarget.npc.name}`}
            </span>
          </button>
        </div>
      )}

      {/* Bottom Controls Hint */}
      {showControlsHint && (
        <div className="hud-bottom">
          <div className="hud-hint-pill">
            {telemetry?.pointerLocked
              ? 'ESC: Mở khóa chuột • WASD: Di chuyển • E: Tương tác • M: Bản đồ • V: Góc nhìn • H: Ẩn hướng dẫn'
              : 'Nhấp màn hình để xoay camera • WASD: Đi bộ • E: Khám phá • M: Bản đồ • V: Góc nhìn'}
          </div>
        </div>
      )}
    </div>
  );
};
