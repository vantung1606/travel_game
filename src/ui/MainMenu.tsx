import React from 'react';
import { Compass, Eye, Keyboard, Mouse, Play, Sun, Sunset } from 'lucide-react';
import type { TimeOfDay } from '../types/game';

interface MainMenuProps {
  zoneName: string;
  zoneSubtitle: string;
  timeOfDay: TimeOfDay;
  onChangeTimeOfDay: (time: TimeOfDay) => void;
  onStart: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  zoneName,
  zoneSubtitle,
  timeOfDay,
  onChangeTimeOfDay,
  onStart,
}) => {
  return (
    <div className="menu-backdrop">
      <div className="menu-card">
        <div className="menu-badge">
          <Compass size={15} />
          <span>TRẢI NGHIỆM DU LỊCH 3D TRÊN TRÌNH DUYỆT</span>
        </div>

        <h1 className="menu-title">Hội An – Virtual Journey</h1>
        <p className="menu-subtitle">
          {zoneName} • {zoneSubtitle}
        </p>

        {/* Time of Day Selector */}
        <div className="menu-section">
          <span className="menu-section-label">Ánh sáng không gian</span>
          <div className="time-toggle-row">
            <button
              type="button"
              onClick={() => onChangeTimeOfDay('morning')}
              className={`time-btn ${timeOfDay === 'morning' ? 'active' : ''}`}
            >
              <Sun size={16} />
              <span>Nắng sớm trong trẻo</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTimeOfDay('golden-hour')}
              className={`time-btn ${timeOfDay === 'golden-hour' ? 'active' : ''}`}
            >
              <Sunset size={16} />
              <span>Hoàng hôn phố cổ</span>
            </button>
          </div>
        </div>

        {/* Controls Guide */}
        <div className="controls-grid">
          <div className="control-item">
            <Keyboard size={16} />
            <div>
              <strong>W A S D</strong>
              <span>Di chuyển • Shift để chạy nhanh • Space nhảy</span>
            </div>
          </div>
          <div className="control-item">
            <Mouse size={16} />
            <div>
              <strong>Chuột</strong>
              <span>Nhấp vào màn hình hoặc kéo chuột để xoay góc nhìn</span>
            </div>
          </div>
          <div className="control-item">
            <Eye size={16} />
            <div>
              <strong>Phím V</strong>
              <span>Chuyển đổi Góc nhìn thứ nhất / thứ ba</span>
            </div>
          </div>
        </div>

        <button type="button" className="start-btn" onClick={onStart}>
          <Play size={18} fill="currentColor" />
          <span>Khám phá ngay</span>
        </button>

        <p className="menu-footnote">
          Bản dựng nền tảng 3D (Prototype): kiến trúc dùng hình khối & vật liệu PBR thủ công, sẵn sàng tích hợp mô hình GLB/GLTF thực tế.
        </p>
      </div>
    </div>
  );
};
