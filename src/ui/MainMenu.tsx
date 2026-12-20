import React from 'react';
import { Compass, Eye, Keyboard, Moon, Mouse, Play, Sun, Sunrise, Sunset } from 'lucide-react';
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
          <div className="time-toggle-row" style={{ flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => onChangeTimeOfDay('dawn')}
              className={`time-btn ${timeOfDay === 'dawn' ? 'active' : ''}`}
            >
              <Sunrise size={16} />
              <span>Bình minh</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTimeOfDay('day')}
              className={`time-btn ${timeOfDay === 'day' ? 'active' : ''}`}
            >
              <Sun size={16} />
              <span>Ban ngày</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTimeOfDay('sunset')}
              className={`time-btn ${timeOfDay === 'sunset' ? 'active' : ''}`}
            >
              <Sunset size={16} />
              <span>Hoàng hôn</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTimeOfDay('night')}
              className={`time-btn ${timeOfDay === 'night' ? 'active' : ''}`}
            >
              <Moon size={16} />
              <span>Ban đêm</span>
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
          Hybrid / Semi-Realistic 3D • Chu kỳ Ngày &amp; Đêm động • Phố cổ, Chùa Cầu &amp; Bến thuyền Sông Hoài
        </p>
      </div>
    </div>
  );
};
