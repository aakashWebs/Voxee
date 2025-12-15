import React from 'react';

const FilePreviewList = ({ files, onRemoveFile, onSendFiles }) => {
  console.log('FilePreviewList render - files:', files?.length || 0);
  if (!files || files.length === 0) {
    console.log('FilePreviewList: No files to show');
    return null;
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (file) => {
    if (file.type.startsWith('image/')) return '🖼️';
    if (file.type.startsWith('video/')) return '🎥';
    if (file.type.includes('pdf')) return '📕';
    if (file.type.includes('word')) return '📘';
    if (file.type.includes('excel')) return '📗';
    if (file.type.includes('powerpoint')) return '📙';
    return '📄';
  };

  return (
    <div className="file-preview-container">
      <div className="file-preview-header">
        <span>📎 {files.length} file{files.length > 1 ? 's' : ''} selected</span>
        <button className="send-files-btn" onClick={onSendFiles}>
          Send Files 🚀
        </button>
      </div>
      
      <div className="file-preview-list">
        {files.map((file, index) => (
          <div key={index} className="file-preview-item">
            {file.type.startsWith('image/') ? (
              <div className="file-thumbnail">
                <img 
                  src={URL.createObjectURL(file)} 
                  alt={file.name}
                  className="thumbnail-image"
                />
              </div>
            ) : (
              <div className="file-icon-large">
                {getFileIcon(file)}
              </div>
            )}
            
            <div className="file-details">
              <div className="file-name">{file.name}</div>
              <div className="file-size">{formatFileSize(file.size)}</div>
            </div>
            
            <button 
              className="remove-file-btn"
              onClick={() => onRemoveFile(index)}
            >
              ✖
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FilePreviewList;