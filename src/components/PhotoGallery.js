import React, { useState } from 'react';
import { AdvancedImage } from '@cloudinary/react';
import { fill } from "@cloudinary/url-gen/actions/resize";
import { Cloudinary } from '@cloudinary/url-gen';

const PhotoGallery = ({ images, onDeleteImage }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  
  // Initialize Cloudinary
  const cld = new Cloudinary({
    cloud: {
      cloudName: process.env.REACT_APP_CLOUDINARY_CLOUD_NAME
    }
  });

  if (images.length === 0) {
    return (
      <div className="empty-gallery">
        <p>📷 No photos yet. Upload your first photo above!</p>
      </div>
    );
  }

  return (
    <div className="gallery-section">
      <div className="gallery-header">
        <h2>Your Photos ({images.length})</h2>
      </div>

      <div className="gallery-grid">
        {images.map((image, index) => {
          // Create an image instance with the specific public_id
          const myImage = cld.image(image.public_id);
          
          // Add transformations (fill 400x400)
          myImage.resize(fill().width(400).height(400));

          return (
            <div key={image.public_id} className="gallery-item">
              <div className="image-wrapper">
                <AdvancedImage cldImg={myImage} alt={`Photo ${index + 1}`} />
                
                <div className="image-overlay">
                  <button
                    className="view-btn"
                    onClick={() => setSelectedImage(image)}
                  >
                    🔍 View
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => onDeleteImage(image.public_id)}
                  >
                    🗑 Delete
                  </button>
                </div>
              </div>
              <div className="image-info">
                <span>{image.format?.toUpperCase()}</span>
                <span>{image.width} × {image.height}</span>
              </div>
            </div>
          );
        })}
      </div>

      {selectedImage && (
        <div className="lightbox" onClick={() => setSelectedImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close"
              onClick={() => setSelectedImage(null)}
            >
              ✕
            </button>
            <img src={selectedImage.url} alt="Full size" />
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoGallery;