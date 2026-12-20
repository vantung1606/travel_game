import React from 'react';
import { AlertTriangle, Loader2, RotateCcw } from 'lucide-react';

interface LoadingOverlayProps {
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  message = 'Đang khởi tạo không gian 3D & vật liệu PBR...',
}) => {
  return (
    <div className="loading-overlay">
      <div className="loading-box">
        <Loader2 size={32} className="spin-icon" />
        <h2>Đang tải thế giới 3D</h2>
        <p>{message}</p>
      </div>
    </div>
  );
};

interface SceneErrorFallbackProps {
  errorMessage: string;
  onRetry: () => void;
}

export const SceneErrorFallback: React.FC<SceneErrorFallbackProps> = ({
  errorMessage,
  onRetry,
}) => {
  return (
    <div className="loading-overlay">
      <div className="loading-box error">
        <AlertTriangle size={32} />
        <h2>Không thể khởi tạo khung cảnh 3D</h2>
        <p>{errorMessage}</p>
        <button type="button" className="retry-btn" onClick={onRetry}>
          <RotateCcw size={15} />
          <span>Thử tải lại</span>
        </button>
      </div>
    </div>
  );
};

