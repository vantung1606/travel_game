import React from 'react';
import { Camera, Compass, LogOut, Sun, Sunset } from 'lucide-react';
import type { CameraMode, PlayerTelemetry, TimeOfDay } from '../types/game';

interface GameHudProps {
  zoneName: string;
  cameraMode: CameraMode;
  timeOfDay: TimeOfDay;
  telemetry: PlayerTelemetry | null;
  onToggleCamera: () => void;
  onToggleTimeOfDay: () => void;
  onExitToMenu: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  zoneName,
  cameraMode,
  timeOfDay,
  telemetry,
  onToggleCamera,
  onToggleTimeOfDay,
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
            className="hud-btn danger"
            onClick={onExitToMenu}
            title="Quay lại màn hình chính"
          >
            <LogOut size={15} />
            <span>Menu</span>
          </button>
        </div>
      </div>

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
