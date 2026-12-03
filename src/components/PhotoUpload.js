import React, { useState, useRef } from 'react';
import axios from 'axios';

const PhotoUpload = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previews, setPreviews] = useState([]);
  const fileInputRef = useRef(null);

  const CLOUD_NAME = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
  const UPLOAD_PRESET = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    
    // Create local previews
    const newPreviews = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removePreview = (index) => {
    setPreviews((prev) => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('folder', 'photo-gallery');

    const response = await axios.post(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      formData,
      {
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percent);
        },
      }
    );

    return response.data;
  };

  const handleUpload = async () => {
    if (previews.length === 0) return;

    setUploading(true);
    setProgress(0);

    try {
      for (let i = 0; i < previews.length; i++) {
        const result = await uploadToCloudinary(previews[i].file);
        onUploadSuccess({
          public_id: result.public_id,
          url: result.secure_url,
          width: result.width,
          height: result.height,
          format: result.format,
          created_at: result.created_at,
        });
      }

      // Clear previews after successful upload
      previews.forEach((p) => URL.revokeObjectURL(p.url));
      setPreviews([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed. Please check your Cloudinary configuration.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="upload-section">
      <div 
        className="drop-zone"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const dt = e.dataTransfer;
          const files = Array.from(dt.files).filter((f) =>
            f.type.startsWith('image/')
          );
          const newPreviews = files.map((file) => ({
            file,
            url: URL.createObjectURL(file),
          }));
          setPreviews((prev) => [...prev, ...newPreviews]);
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          hidden
        />
        <div className="drop-zone-content">
          <span className="upload-icon">☁️</span>
          <p>Click or drag images here to upload</p>
          <small>Supports multiple files</small>
        </div>
      </div>

      {previews.length > 0 && (
        <div className="preview-section">
          <h3>Ready to upload ({previews.length})</h3>
          <div className="preview-grid">
            {previews.map((preview, index) => (
              <div key={index} className="preview-item">
                <img src={preview.url} alt={`Preview ${index}`} />
                <button
                  className="remove-btn"
                  onClick={() => removePreview(index)}
                  disabled={uploading}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {uploading && (
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
              <span className="progress-text">{progress}%</span>
            </div>
          )}

          <button
            className="upload-btn"
            onClick={handleUpload}
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : `Upload ${previews.length} Photo(s)`}
          </button>
        </div>
      )}
    </div>
  );
};

export default PhotoUpload;