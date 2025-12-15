import React, { useRef } from 'react';

const AttachmentMenu = ({ isOpen, onClose, onFileSelect }) => {
  const photoInputRef = useRef(null);
  const documentInputRef = useRef(null);
  const videoInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileType = (type) => {
    onClose();
    // Use the main file input with different accept attributes
    const fileInput = document.getElementById('file-input');
    if (fileInput) {
      switch (type) {
        case 'photo':
          fileInput.accept = 'image/*';
          break;
        case 'document':
          fileInput.accept = '.pdf,.doc,.docx,.txt,.xlsx,.pptx';
          break;
        case 'video':
          fileInput.accept = 'video/*';
          break;
        default:
          fileInput.accept = 'image/*,video/*,.pdf,.doc,.docx,.txt';
      }
      fileInput.click();
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    console.log('Files selected:', files.length);
    if (files.length > 0) {
      files.forEach((file, index) => {
        console.log(`File ${index + 1}:`, file.name, file.type, file.size);
        onFileSelect(file);
      });
    }
    e.target.value = ''; // Reset input
  };

  return (
    <>
      <div className="attachment-overlay" onClick={onClose} />
      <div className="attachment-menu">
        <div className="attachment-item photo" onClick={() => handleFileType('photo')}>
          <div className="attachment-icon">📷</div>
          <span>Photos</span>
        </div>
        <div className="attachment-item document" onClick={() => handleFileType('document')}>
          <div className="attachment-icon">📄</div>
          <span>Documents</span>
        </div>
        <div className="attachment-item video" onClick={() => handleFileType('video')}>
          <div className="attachment-icon">🎥</div>
          <span>Videos</span>
        </div>
      </div>
      
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <input
        ref={documentInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx"
        multiple
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        multiple
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
    </>
  );
};

export default AttachmentMenu;