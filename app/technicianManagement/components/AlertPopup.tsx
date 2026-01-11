import React from 'react';

interface Props {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

const AlertPopup: React.FC<Props> = ({ message, type, onClose }) => (
  <div style={{
    position: 'fixed', bottom: 20, right: 20,
    backgroundColor: type === 'success' ? '#4BB543' : '#f44336',
    color: 'white', padding: '10px 20px', borderRadius: '8px',
    zIndex: 9999, boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
  }}>
    {message}
    <button style={{ marginLeft: 10, background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '16px' }} onClick={onClose}>&times;</button>
  </div>
);

export default AlertPopup;