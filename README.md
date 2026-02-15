# Real-Time Chat Application

A lightweight, room-based chat application built with React, Express, Node.js, and Socket.IO. Features real-time messaging, dark/light mode, and a modern minimalist design.

## Features

- **Real-Time Messaging**: Instant message exchange using Socket.IO WebSockets
- **Room-Based Chat**: Create or join rooms using a 6-character code
- **User Presence**: See who's currently in the room
- **Dark/Light Mode**: Toggle between themes (persisted in localStorage)
- **Stateless Backend**: No database - messages exist only during active sessions
- **System Notifications**: Join/leave announcements
- **Copy Room Code**: Share room code easily with others

## Tech Stack

- **Frontend**: React 18
- **Backend**: Node.js, Express.js
- **Real-Time**: Socket.IO
- **Styling**: Custom CSS (no frameworks)

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm

### Installation

1. **Install server dependencies**:
   ```bash
   cd server
   npm install
   ```

2. **Install client dependencies**:
   ```bash
   cd client
   npm install
   ```

### Running the Application

1. **Start the server** (runs on port 5000):
   ```bash
   cd server
   npm start
   ```

2. **Start the client** (runs on port 3000):
   ```bash
   cd client
   npm start
   ```

3. Open http://localhost:3000 in your browser.

### Development Mode

For auto-reload on server changes:
```bash
cd server
npm run dev
```

## Usage

1. Enter your name
2. Either:
   - **Create a Room**: Click "Create Room" tab and click "Create & Join"
   - **Join a Room**: Enter a 6-character room code shared by someone else
3. Share the room code with others to chat
4. Click the users icon to see participants
5. Use the sun/moon icon to toggle dark/light mode

## Project Structure

```
Chat Application/
├── server/
│   ├── package.json
│   ├── index.js          # Express + Socket.IO server
│   └── .env              # Environment variables
├── client/
│   ├── package.json
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── index.js
│       ├── App.js
│       ├── App.css
│       ├── components/
│       │   ├── JoinRoom.js
│       │   ├── JoinRoom.css
│       │   ├── ChatRoom.js
│       │   └── ChatRoom.css
│       └── context/
│           └── ThemeContext.js
└── README.md
```

## Deployment

### Environment Variables

**Server** (`server/.env`):
```
PORT=5000
CLIENT_URL=https://your-frontend-domain.com
```

**Client** (`client/.env`):
```
REACT_APP_SERVER_URL=https://your-server-domain.com
```

### Deployment Steps

1. **Deploy the server** (e.g., Railway, Render, Heroku, VPS):
   - Set `PORT` and `CLIENT_URL` environment variables
   - Run `npm install && npm start`

2. **Build and deploy the client** (e.g., Vercel, Netlify, GitHub Pages):
   - Set `REACT_APP_SERVER_URL` to your deployed server URL
   - Run `npm run build` to generate production files
   - Deploy the `build/` folder

### Important Notes

- The `REACT_APP_` prefix is required for React to expose env variables to the browser
- Update `CLIENT_URL` on the server to allow CORS from your frontend domain
- For multiple frontend origins, use comma-separated values: `CLIENT_URL=https://domain1.com,https://domain2.com`

## Socket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join-room` | Client → Server | Join a chat room |
| `room-joined` | Server → Client | Confirmation of room join |
| `send-message` | Client → Server | Send a message |
| `receive-message` | Server → Client | Receive a message |
| `user-joined` | Server → Client | User joined notification |
| `user-left` | Server → Client | User left notification |
| `leave-room` | Client → Server | Leave current room |
