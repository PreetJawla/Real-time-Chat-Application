import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useTheme } from './context/ThemeContext';
import JoinRoom from './components/JoinRoom';
import ChatRoom from './components/ChatRoom';
import './App.css';

// Server URL from environment variable (falls back to localhost for development)
const SOCKET_SERVER = process.env.REACT_APP_SERVER_URL || 'http://localhost:5000';

function App() {
  const { theme } = useTheme();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [username, setUsername] = useState('');
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(SOCKET_SERVER, {
      autoConnect: false
    });

    const socketInstance = socketRef.current;

    socketInstance.on('connect', () => {
      setIsConnected(true);
      setSocket(socketInstance);
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    socketInstance.on('room-joined', ({ roomCode, users }) => {
      setCurrentRoom(roomCode);
      setUsers(users);
    });

    socketInstance.on('user-joined', ({ users }) => {
      setUsers(users);
    });

    socketInstance.on('user-left', ({ users }) => {
      setUsers(users);
    });

    socketInstance.on('receive-message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const joinRoom = (name, roomCode) => {
    setUsername(name);
    socketRef.current.connect();
    
    socketRef.current.once('connect', () => {
      socketRef.current.emit('join-room', { username: name, roomCode });
    });

    if (socketRef.current.connected) {
      socketRef.current.emit('join-room', { username: name, roomCode });
    }
  };

  const sendMessage = (content) => {
    if (socket && content.trim()) {
      socket.emit('send-message', { content });
    }
  };

  const leaveRoom = () => {
    if (socket) {
      socket.emit('leave-room');
      socket.disconnect();
    }
    setCurrentRoom(null);
    setMessages([]);
    setUsers([]);
  };

  return (
    <div className={`app ${theme}`}>
      {!currentRoom ? (
        <JoinRoom onJoin={joinRoom} isConnecting={!isConnected && socketRef.current?.connecting} />
      ) : (
        <ChatRoom
          roomCode={currentRoom}
          username={username}
          users={users}
          messages={messages}
          onSendMessage={sendMessage}
          onLeave={leaveRoom}
          currentUserId={socket?.id}
        />
      )}
    </div>
  );
}

export default App;
