# 💬 Real-Time Chat Application

A modern, production-ready real-time chat application built with React, Node.js, Socket.IO, and MongoDB. Features a beautiful, responsive UI with dark/light mode, typing indicators, read receipts, and online status tracking.

![Chat Application](https://img.shields.io/badge/Status-Production%20Ready-success)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

### 🎨 User Interface
- **Modern & Futuristic Design** - Clean, minimal UI inspired by WhatsApp, Discord, and Telegram
- **Dark/Light Mode** - Smooth theme switching with system preference detection
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices
- **Smooth Animations** - Polished transitions and micro-interactions
- **Glassmorphism Effects** - Modern visual aesthetics

### 💬 Chat Features
- **Real-Time Messaging** - Instant message delivery using Socket.IO
- **One-to-One Private Chats** - Secure direct messaging between users
- **Typing Indicators** - See when someone is typing
- **Read Receipts** - Message status (sent ✓, delivered ✓✓, read ✓✓)
- **Online/Offline Status** - Real-time user presence tracking
- **Last Seen Timestamps** - Know when users were last active
- **Message History** - Persistent chat history stored in database
- **User Search** - Find and start conversations with any user
- **Auto-Scroll** - Automatically scroll to latest messages

### 🔐 Authentication & Security
- **Secure Registration & Login** - JWT-based authentication
- **Password Hashing** - bcrypt encryption (10 rounds)
- **Session Persistence** - Stay logged in across page refreshes
- **Protected Routes** - Secure access control
- **Input Validation** - Server-side validation with express-validator
- **CORS Configuration** - Proper cross-origin resource sharing
- **Rate Limiting** - Prevent abuse with request throttling
- **Security Headers** - Helmet.js for enhanced security

### 🚀 Technical Features
- **TypeScript** - Full type safety on both frontend and backend
- **Socket.IO** - Reliable real-time bidirectional communication
- **MongoDB** - Scalable NoSQL database with Mongoose ODM
- **React 18** - Modern React with hooks and context API
- **Vite** - Lightning-fast development and build tool
- **Express.js** - Robust Node.js web framework
- **Clean Architecture** - Modular, maintainable code structure

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v6 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** - Comes with Node.js

## 🛠️ Installation

### 1. Clone the Repository

```bash
cd realtime-chat-app
```

### 2. Set Up the Server

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env file
copy .env.example .env

# Edit .env file with your configuration
# Update MongoDB URI, JWT secret, etc.
```

**Server `.env` Configuration:**

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/realtime-chat
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE=5242880
UPLOAD_DIR=uploads
```

### 3. Set Up the Client

```bash
# Navigate to client directory (from root)
cd ../client

# Install dependencies
npm install

# Create .env file
copy .env.example .env
```

**Client `.env` Configuration:**

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# Windows (if installed as service)
# MongoDB should start automatically

# macOS (using Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

## 🚀 Running the Application

### Development Mode

You'll need two terminal windows:

**Terminal 1 - Start the Server:**

```bash
cd server
npm run dev
```

The server will start on `http://localhost:5000`

**Terminal 2 - Start the Client:**

```bash
cd client
npm run dev
```

The client will start on `http://localhost:5173`

### Production Build

**Build the Server:**

```bash
cd server
npm run build
npm start
```

**Build the Client:**

```bash
cd client
npm run build
npm run preview
```

## 📁 Project Structure

```
realtime-chat-app/
├── client/                    # Frontend React application
│   ├── public/               # Static assets
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── auth/        # Authentication components
│   │   │   ├── chat/        # Chat components
│   │   │   ├── common/      # Reusable components
│   │   │   └── layout/      # Layout components
│   │   ├── contexts/        # React contexts
│   │   ├── hooks/           # Custom hooks
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── styles/          # Global styles
│   │   ├── types/           # TypeScript types
│   │   ├── App.tsx          # Main app component
│   │   └── main.tsx         # Entry point
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── server/                   # Backend Node.js application
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # Express routes
│   │   ├── services/        # Business logic
│   │   ├── socket/          # Socket.IO handlers
│   │   ├── types/           # TypeScript types
│   │   ├── utils/           # Utility functions
│   │   └── server.ts        # Main server file
│   ├── uploads/             # Uploaded files
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
└── README.md
```

## 🗄️ Database Schema

### User Collection

```typescript
{
  _id: ObjectId,
  username: string (unique, 3-30 chars),
  email: string (unique, valid email),
  password: string (hashed with bcrypt),
  profilePicture: string (optional),
  isOnline: boolean,
  lastSeen: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Message Collection

```typescript
{
  _id: ObjectId,
  conversationId: ObjectId (ref: Conversation),
  sender: ObjectId (ref: User),
  receiver: ObjectId (ref: User),
  content: string (max 5000 chars),
  status: 'sent' | 'delivered' | 'read',
  createdAt: Date,
  updatedAt: Date
}
```

### Conversation Collection

```typescript
{
  _id: ObjectId,
  participants: [ObjectId] (refs to User, exactly 2),
  lastMessage: ObjectId (ref: Message),
  createdAt: Date,
  updatedAt: Date
}
```

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user (protected)
- `GET /api/auth/me` - Get current user (protected)

### Users

- `GET /api/users` - Get all users (protected)
- `GET /api/users/search?q=username` - Search users (protected)
- `GET /api/users/:id` - Get user by ID (protected)
- `PUT /api/users/profile` - Update profile (protected)

### Messages

- `GET /api/messages/conversations` - Get all conversations (protected)
- `GET /api/messages/:userId` - Get messages with user (protected)
- `PUT /api/messages/:conversationId/read` - Mark as read (protected)

## 🔄 Socket.IO Events

### Client → Server

- `send_message` - Send a message
- `typing_start` - Start typing indicator
- `typing_stop` - Stop typing indicator
- `message_delivered` - Mark message as delivered
- `message_read` - Mark message as read
- `mark_conversation_read` - Mark all messages in conversation as read

### Server → Client

- `receive_message` - Receive new message
- `message_sent` - Message sent confirmation
- `message_status_updated` - Message status changed
- `user_typing` - User started typing
- `user_stopped_typing` - User stopped typing
- `user_online` - User came online
- `user_offline` - User went offline
- `online_users` - List of online users
- `conversation_read` - Conversation marked as read

## 🎨 Customization

### Changing Theme Colors

Edit `client/src/styles/index.css`:

```css
:root {
  --primary: #0084ff;        /* Primary color */
  --success: #00c851;        /* Success/online color */
  --danger: #ff3547;         /* Error/danger color */
  /* ... more variables */
}
```

### Modifying Server Port

Edit `server/.env`:

```env
PORT=5000  # Change to your desired port
```

## 🐛 Troubleshooting

### MongoDB Connection Issues

**Error:** `MongooseServerSelectionError: connect ECONNREFUSED`

**Solution:**
- Ensure MongoDB is running: `mongod --version`
- Check MongoDB URI in `.env` file
- Verify MongoDB is listening on the correct port (default: 27017)

### Socket.IO Connection Failed

**Error:** `WebSocket connection failed`

**Solution:**
- Ensure server is running on the correct port
- Check `VITE_SOCKET_URL` in client `.env`
- Verify CORS settings in `server/src/server.ts`

### Port Already in Use

**Error:** `EADDRINUSE: address already in use`

**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

## 📝 Development Tips

### Hot Reload

Both client and server support hot reload:
- **Client:** Vite HMR (Hot Module Replacement)
- **Server:** Nodemon watches for file changes

### Debugging

**Server:**
```bash
# Add to server/src/server.ts
console.log('Debug info:', variable);
```

**Client:**
```bash
# Use React DevTools browser extension
# Check browser console for logs
```

### Testing Socket Events

Use browser console:
```javascript
// Get socket instance
const socket = window.socket;

// Emit event
socket.emit('send_message', { receiverId: 'xxx', content: 'test' });

// Listen to event
socket.on('receive_message', (data) => console.log(data));
```

## 🚀 Deployment

### Deploying to Production

1. **Set Environment Variables:**
   - Update `NODE_ENV=production`
   - Use strong `JWT_SECRET`
   - Configure production MongoDB URI

2. **Build Applications:**
   ```bash
   cd server && npm run build
   cd ../client && npm run build
   ```

3. **Deploy Options:**
   - **Heroku** - Easy deployment with MongoDB Atlas
   - **DigitalOcean** - VPS with full control
   - **AWS** - Scalable cloud infrastructure
   - **Vercel/Netlify** (client) + **Railway** (server)

### Environment Variables for Production

**Server:**
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/chat
JWT_SECRET=very-strong-secret-key-here
CLIENT_URL=https://your-frontend-domain.com
```

**Client:**
```env
VITE_API_URL=https://your-backend-domain.com
VITE_SOCKET_URL=https://your-backend-domain.com
```

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

## 🙏 Acknowledgments

- Inspired by WhatsApp, Discord, and Telegram
- Built with modern web technologies
- Designed for real-world production use

---

**Built with ❤️ using React, Node.js, Socket.IO, and MongoDB**
