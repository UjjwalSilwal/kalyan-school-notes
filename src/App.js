import React, { useState } from 'react';
import PhotoUpload from './components/PhotoUpload';
import PhotoGallery from './components/PhotoGallery';
import './App.css';

function App() {
  const [images, setImages] = useState([]);

  const handleUploadSuccess = (newImage) => {
    setImages((prev) => [newImage, ...prev]);
  };

  const handleDeleteImage = (publicId) => {
    setImages((prev) => prev.filter((img) => img.public_id !== publicId));
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>📸 Cloud Photo Gallery</h1>
        <p>Upload multiple photos - they stack up as you add more!</p>
      </header>
      
      <main className="app-main">
        <PhotoUpload onUploadSuccess={handleUploadSuccess} />
        <PhotoGallery 
          images={images} 
          onDeleteImage={handleDeleteImage} 
        />
      </main>
    </div>
  );
}

export default App;