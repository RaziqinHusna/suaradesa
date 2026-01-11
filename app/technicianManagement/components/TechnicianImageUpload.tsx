import React, { useState, useRef } from 'react';
import { PURPLE } from '../constants';

interface Props {
  imageUrl: string;
  onImageUpdate: (url: string) => void;
}

const TechnicianImageUpload: React.FC<Props> = ({ imageUrl, onImageUpdate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleFile = (file: File) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => onImageUpdate(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const dropZoneStyle: React.CSSProperties = {
    textAlign: 'center', padding: '30px 20px', border: `2px dashed ${PURPLE}`,
    borderRadius: '8px', cursor: 'pointer', transition: 'border-color 0.2s, background-color 0.2s',
    backgroundColor: (isDragOver || isHovered) ? '#f9f5fb' : 'white',
    marginTop: '10px', marginBottom: '10px', display: 'flex',
    flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
  };

  return (
    <>
      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Profile Picture</label>
      <div style={dropZoneStyle}
        onClick={() => fileInputRef.current?.click()}
        onDrop={(e) => { e.preventDefault(); setIsDragOver(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
        onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}
      >
        <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }}
          onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
        
        {imageUrl ? (
          <>
            <img src={imageUrl} alt="Profile Preview" style={{ width: '100px', objectFit: 'cover', borderRadius: '8px', marginBottom: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
            <p style={{ color: PURPLE, fontWeight: 'bold', margin: '0', fontSize: '0.9rem' }}>Click or Drop to Replace</p>
          </>
        ) : (
          <>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>☁️</div>
            <p style={{ color: '#333', margin: '0', fontWeight: 'bold' }}>Click to upload or drag and drop</p>
            <p style={{ color: '#888', margin: '5px 0 0 0', fontSize: '0.8em' }}>PNG, JPG, GIF</p>
          </>
        )}
      </div>
    </>
  );
};

export default TechnicianImageUpload;