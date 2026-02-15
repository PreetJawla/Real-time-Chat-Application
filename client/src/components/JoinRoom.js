import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import './JoinRoom.css';

function JoinRoom({ onJoin, isConnecting }) {
  const { theme, toggleTheme } = useTheme();
  const [username, setUsername] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [mode, setMode] = useState('join'); // 'join' or 'create'

  const generateRoomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    
    const finalRoomCode = mode === 'create' ? generateRoomCode() : roomCode.toUpperCase();
    if (!finalRoomCode.trim()) return;
    
    onJoin(username.trim(), finalRoomCode);
  };

  return (
    <div className="join-container">
      <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === 'dark' ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="5"/>
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
        )}
      </button>

      <div className="join-card">
        <div className="join-header">
          <h1>Chat Room</h1>
          <p>Connect instantly with others</p>
        </div>

        <div className="mode-tabs">
          <button 
            className={`mode-tab ${mode === 'join' ? 'active' : ''}`}
            onClick={() => setMode('join')}
          >
            Join Room
          </button>
          <button 
            className={`mode-tab ${mode === 'create' ? 'active' : ''}`}
            onClick={() => setMode('create')}
          >
            Create Room
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">Your Name</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={20}
              autoComplete="off"
            />
          </div>

          {mode === 'join' && (
            <div className="input-group">
              <label htmlFor="roomCode">Room Code</label>
              <input
                id="roomCode"
                type="text"
                placeholder="Enter 6-character code"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={6}
                autoComplete="off"
              />
            </div>
          )}

          <button 
            type="submit" 
            className="join-button"
            disabled={!username.trim() || (mode === 'join' && !roomCode.trim()) || isConnecting}
          >
            {isConnecting ? 'Connecting...' : mode === 'create' ? 'Create & Join' : 'Join Room'}
          </button>
        </form>

        {mode === 'create' && (
          <p className="create-hint">
            A unique room code will be generated for you to share
          </p>
        )}
      </div>
    </div>
  );
}

export default JoinRoom;
