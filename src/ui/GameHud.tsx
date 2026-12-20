import React from 'react';
import { Activity, Camera, Compass, LogOut, SlidersHorizontal, Sun, Sunset } from 'lucide-react';
import type {
  CameraMode,
  GraphicsQuality,
  PerformanceStats,
  PlayerTelemetry,
  TimeOfDay,
} from '../types/game';

interface GameHudProps {
  zoneName: string;
  cameraMode: CameraMode;
  timeOfDay: TimeOfDay;
  graphicsQuality: GraphicsQuality;
  showPerfHud: boolean;
  perfStats: PerformanceStats | null;
  telemetry: PlayerTelemetry | null;
  onToggleCamera: () => void;
  onToggleTimeOfDay: () => void;
  onCycleQuality: () => void;
  onTogglePerfHud: () => void;
  onExitToMenu: () => void;
}

const QUALITY_LABEL: Record<GraphicsQuality, string> = {
  high: 'Cao (High)',
  medium: 'Trung bình',
  low: 'Nhẹ (Low)',
};

export const GameHud: React.FC<GameHudProps> = ({
  zoneName,
  cameraMode,
  timeOfDay,
  graphicsQuality,
  showPerfHud,
  perfStats,
  telemetry,
  onToggleCamera,
  onToggleTimeOfDay,
  onCycleQuality,
  onTogglePerfHud,
  onExitToMenu,
}) => {
  const isFirstPerson = cameraMode === 'first-person';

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
            title="Đổi thời điểm ánh sáng"
          >
            {timeOfDay === 'morning' ? <Sun size={15} /> : <Sunset size={15} />}
            <span>{timeOfDay === 'morning' ? 'Ban ngày' : 'Hoàng hôn'}</span>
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
            className="hud-btn danger"
            onClick={onExitToMenu}
            title="Quay lại màn hình chính"
          >
            <LogOut size={15} />
            <span>Menu</span>
          </button>
        </div>
      </div>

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

      {/* Bottom Controls Hint */}
      <div className="hud-bottom">
        <div className="hud-hint-pill">
          {telemetry?.pointerLocked
            ? 'ESC: Mở khóa chuột • WASD: Di chuyển • Shift: Chạy • V: Đổi góc nhìn'
            : 'Nhấp vào khung hình 3D (hoặc giữ chuột trái kéo) để xoay camera • WASD để đi bộ'}
        </div>
      </div>
    </div>
  );
};
