import React from 'react';

const MediaPreview = ({ src, type, filename, isOpen, onClose }) => {
  if (!isOpen) return null;

  const isImage = type === 'image' || src.match(/\.(jpg|jpeg|png|gif|webp)$/i);

  return (
    <div className="media-preview-overlay" onClick={onClose}>
      <div className="media-preview-container" onClick={(e) => e.stopPropagation()}>
        <div className="media-preview-header">
          <span className="media-preview-title">
            {filename || src.split('/').pop()}
          </span>
          <button className="media-preview-close" onClick={onClose}>
            ✖
          </button>
        </div>
        
        <div className="media-preview-content">
          {isImage ? (
            <img 
              src={src} 
              alt="Preview" 
              className="media-preview-image"
            />
          ) : (
            <div className="media-preview-file">
              <div className="file-icon">📄</div>
              <div className="file-info">
                <div className="file-name">{filename || src.split('/').pop()}</div>
                <a 
                  href={src} 
                  download 
                  className="download-btn"
                  onClick={(e) => e.stopPropagation()}
                >
                  📥 Download
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MediaPreview;