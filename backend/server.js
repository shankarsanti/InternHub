const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config();

const pool = require('./config/database');

const authRoutes = require('./routes/authRoutes');
const internshipRoutes = require('./routes/internshipRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const reportRoutes = require('./routes/reportRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const performanceRoutes = require('./routes/performanceRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const certificateRoutes = require('./routes/certificateRoutes');
const resumeAnalyzerRoutes = require('./routes/resumeAnalyzerRoutes');
const chatRoutes = require('./routes/chatRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const taskRoutes = require('./routes/taskRoutes');
const Chat = require('./models/Chat');

const app = express();
const server = http.createServer(app);

// Socket.io setup with CORS
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve chat uploaded files
app.use('/api/chat/files', express.static(path.join(__dirname, 'uploads/chat')));

// Database initialization
const initializeDatabase = async () => {
  try {
    const connection = await pool.getConnection();

    // Create users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'company', 'student') NOT NULL,
        fullName VARCHAR(255) NOT NULL,
        phone VARCHAR(15),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create internships table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS internships (
        id INT AUTO_INCREMENT PRIMARY KEY,
        companyId INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        location VARCHAR(255) NOT NULL,
        duration VARCHAR(100) NOT NULL,
        stipend DECIMAL(10, 2),
        skills TEXT,
        startDate DATE,
        logo VARCHAR(255),
        status ENUM('open', 'closed') DEFAULT 'open',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (companyId) REFERENCES users(id)
      )
    `);

    // Create applications table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        studentId INT NOT NULL,
        internshipId INT NOT NULL,
        resume TEXT,
        coverLetter TEXT,
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (studentId) REFERENCES users(id),
        FOREIGN KEY (internshipId) REFERENCES internships(id)
      )
    `);

    // Create reports table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS reports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        studentId INT NOT NULL,
        internshipId INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (studentId) REFERENCES users(id),
        FOREIGN KEY (internshipId) REFERENCES internships(id)
      )
    `);

    // Add logo column to internships table if it doesn't exist
    try {
      await connection.query(`
        ALTER TABLE internships ADD COLUMN logo VARCHAR(255) AFTER startDate
      `);
    } catch (error) {
      if (error.code !== 'ER_DUP_FIELDNAME') {
        console.log('Logo column may already exist or other error:', error.message);
      }
    }

    // Add endDate column to internships table if it doesn't exist
    try {
      await connection.query(`
        ALTER TABLE internships ADD COLUMN endDate DATE AFTER startDate
      `);
    } catch (error) {
      if (error.code !== 'ER_DUP_FIELDNAME') {
        console.log('endDate column may already exist or other error:', error.message);
      }
    }

    // Create assessments table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS assessments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        studentId INT NOT NULL,
        internshipId INT NOT NULL,
        evaluatorId INT NOT NULL,
        assessmentType ENUM('performance', 'competency', 'project') NOT NULL,
        competencies JSON,
        overallScore INT CHECK (overallScore >= 0 AND overallScore <= 100),
        comments TEXT,
        status ENUM('pending', 'completed', 'reviewed') DEFAULT 'completed',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (studentId) REFERENCES users(id),
        FOREIGN KEY (internshipId) REFERENCES internships(id),
        FOREIGN KEY (evaluatorId) REFERENCES users(id)
      )
    `);

    // Create certificates table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS certificates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        studentId INT NOT NULL,
        internshipId INT NOT NULL,
        certificateNumber VARCHAR(255) UNIQUE NOT NULL,
        issuanceDate DATE,
        expiryDate DATE,
        certificateFile VARCHAR(255),
        status ENUM('generated', 'issued', 'expired', 'revoked') DEFAULT 'generated',
        issueLevel ENUM('standard', 'merit', 'distinction') DEFAULT 'standard',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (studentId) REFERENCES users(id),
        FOREIGN KEY (internshipId) REFERENCES internships(id)
      )
    `);

    // Create attendance table if it doesn't exist
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS attendance (
          id INT AUTO_INCREMENT PRIMARY KEY,
          studentId INT NOT NULL,
          internshipId INT NOT NULL,
          date DATE NOT NULL,
          status ENUM('present', 'absent', 'leave', 'late') DEFAULT 'present',
          checkIn TIME,
          checkOut TIME,
          workingHours DECIMAL(4,2),
          remarks VARCHAR(255),
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (studentId) REFERENCES users(id),
          FOREIGN KEY (internshipId) REFERENCES internships(id)
        )
      `);
      // Add new columns if table already exists (safe migration)
      try {
        await connection.query(`ALTER TABLE attendance ADD COLUMN checkIn TIME AFTER status`);
      } catch (e) {}
      try {
        await connection.query(`ALTER TABLE attendance ADD COLUMN checkOut TIME AFTER checkIn`);
      } catch (e) {}
      try {
        await connection.query(`ALTER TABLE attendance ADD COLUMN workingHours DECIMAL(4,2) AFTER checkOut`);
      } catch (e) {}
      try {
        await connection.query(`ALTER TABLE attendance ADD COLUMN remarks VARCHAR(255) AFTER workingHours`);
      } catch (e) {}
      try {
        await connection.query(`ALTER TABLE attendance MODIFY COLUMN status ENUM('present', 'absent', 'leave', 'late') DEFAULT 'present'`);
      } catch (e) {}
    } catch (error) {
      console.log('Attendance table may already exist:', error.message);
    }

    // Create performance_evaluations table if it doesn't exist
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS performance_evaluations (
          id INT AUTO_INCREMENT PRIMARY KEY,
          student_id INT NOT NULL,
          internship_id INT NOT NULL,
          evaluator_id INT NOT NULL,
          technical_skills INT,
          communication INT,
          teamwork INT,
          punctuality INT,
          proactiveness INT,
          comments TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (student_id) REFERENCES users(id),
          FOREIGN KEY (internship_id) REFERENCES internships(id),
          FOREIGN KEY (evaluator_id) REFERENCES users(id)
        )
      `);
    } catch (error) {
      console.log('Performance evaluations table may already exist:', error.message);
    }

    // Create leave requests table if it doesn't exist
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS leave_requests (
          id INT AUTO_INCREMENT PRIMARY KEY,
          studentId INT NOT NULL,
          internshipId INT NOT NULL,
          startDate DATE NOT NULL,
          endDate DATE NOT NULL,
          reason TEXT,
          status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (studentId) REFERENCES users(id),
          FOREIGN KEY (internshipId) REFERENCES internships(id)
        )
      `);
    } catch (error) {
      console.log('Leave requests table may already exist:', error.message);
    }

    // Create conversations table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS conversations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        participantA INT NOT NULL,
        participantB INT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_participants (participantA, participantB),
        FOREIGN KEY (participantA) REFERENCES users(id),
        FOREIGN KEY (participantB) REFERENCES users(id)
      )
    `);

    // Create messages table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        conversationId INT NOT NULL,
        senderId INT NOT NULL,
        content TEXT NOT NULL,
        messageType ENUM('text', 'file', 'image') DEFAULT 'text',
        fileName VARCHAR(255),
        fileSize INT,
        isRead TINYINT(1) DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (conversationId) REFERENCES conversations(id),
        FOREIGN KEY (senderId) REFERENCES users(id)
      )
    `);

    // Create interviews table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS interviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        applicationId INT NOT NULL,
        companyId INT NOT NULL,
        studentId INT NOT NULL,
        internshipId INT NOT NULL,
        interviewDate DATE NOT NULL,
        interviewTime VARCHAR(20) NOT NULL,
        meetLink VARCHAR(500),
        notes TEXT,
        status ENUM('scheduled', 'completed', 'cancelled', 'rescheduled') DEFAULT 'scheduled',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (applicationId) REFERENCES applications(id),
        FOREIGN KEY (companyId) REFERENCES users(id),
        FOREIGN KEY (studentId) REFERENCES users(id),
        FOREIGN KEY (internshipId) REFERENCES internships(id)
      )
    `);

    // Create tasks table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        internshipId INT NOT NULL,
        assignedTo INT NOT NULL,
        assignedBy INT NOT NULL,
        priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
        status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
        dueDate DATE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (internshipId) REFERENCES internships(id),
        FOREIGN KEY (assignedTo) REFERENCES users(id),
        FOREIGN KEY (assignedBy) REFERENCES users(id)
      )
    `);

    // Create announcements table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS announcements (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        category ENUM('placement_news', 'internship_alert', 'event', 'general') NOT NULL DEFAULT 'general',
        priority ENUM('normal', 'important', 'urgent') DEFAULT 'normal',
        pinned TINYINT(1) DEFAULT 0,
        posted_by INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (posted_by) REFERENCES users(id)
      )
    `);

    connection.release();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
};

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/resume-analyzer', resumeAnalyzerRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/tasks', taskRoutes);

const announcementRoutes = require('./routes/announcementRoutes');
app.use('/api/announcements', announcementRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running' });
});

// ============================================================
// SOCKET.IO — Real-time Chat
// ============================================================

// Track online users: userId -> socketId
const onlineUsers = new Map();

// Authenticate socket connections using JWT
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication required'));
  }

  const tokenWithoutBearer = token.startsWith('Bearer ') ? token.slice(7) : token;

  jwt.verify(tokenWithoutBearer, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return next(new Error('Invalid token'));
    }
    socket.userId = decoded.userId;
    socket.userRole = decoded.role;
    next();
  });
});

io.on('connection', (socket) => {
  const userId = socket.userId;
  onlineUsers.set(userId, socket.id);
  console.log(`[Socket] User ${userId} connected`);

  // Broadcast online status
  io.emit('user_online', { userId });

  // Join user to their conversation rooms
  socket.on('join_conversation', (conversationId) => {
    socket.join(`conv_${conversationId}`);
  });

  // Leave conversation room
  socket.on('leave_conversation', (conversationId) => {
    socket.leave(`conv_${conversationId}`);
  });

  // Handle sending messages
  socket.on('send_message', async (data) => {
    try {
      const { conversationId, content, messageType, fileName, fileSize } = data;

      // Save to database
      const message = await Chat.sendMessage({
        conversationId,
        senderId: userId,
        content,
        messageType: messageType || 'text',
        fileName,
        fileSize
      });

      // Get sender info
      const [senderRows] = await pool.query(
        'SELECT fullName, role FROM users WHERE id = ?', [userId]
      );
      const senderInfo = senderRows[0] || {};

      const fullMessage = {
        ...message,
        senderName: senderInfo.fullName,
        senderRole: senderInfo.role
      };

      // Broadcast to conversation room
      io.to(`conv_${conversationId}`).emit('new_message', fullMessage);

      // Notify the other participant if they're online but not in the room
      const [conv] = await pool.query(
        'SELECT participantA, participantB FROM conversations WHERE id = ?',
        [conversationId]
      );
      if (conv.length > 0) {
        const otherUserId = conv[0].participantA === userId
          ? conv[0].participantB
          : conv[0].participantA;

        const otherSocketId = onlineUsers.get(otherUserId);
        if (otherSocketId) {
          io.to(otherSocketId).emit('message_notification', {
            conversationId,
            senderName: senderInfo.fullName,
            content: messageType === 'file' ? `📎 ${fileName}` : content,
            timestamp: new Date()
          });
        }
      }
    } catch (error) {
      console.error('[Socket] Send message error:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    socket.to(`conv_${data.conversationId}`).emit('user_typing', {
      userId,
      conversationId: data.conversationId
    });
  });

  socket.on('stop_typing', (data) => {
    socket.to(`conv_${data.conversationId}`).emit('user_stop_typing', {
      userId,
      conversationId: data.conversationId
    });
  });

  // Handle mark as read
  socket.on('mark_read', async (data) => {
    try {
      await Chat.markAsRead(data.conversationId, userId);
      socket.to(`conv_${data.conversationId}`).emit('messages_read', {
        conversationId: data.conversationId,
        readBy: userId
      });
    } catch (error) {
      console.error('[Socket] Mark read error:', error);
    }
  });

  // Get online users
  socket.on('get_online_users', () => {
    socket.emit('online_users', Array.from(onlineUsers.keys()));
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    onlineUsers.delete(userId);
    io.emit('user_offline', { userId });
    console.log(`[Socket] User ${userId} disconnected`);
  });
});

// Start server
const PORT = process.env.PORT || 5000;

initializeDatabase().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Socket.io ready for real-time chat`);
  });

  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Please free the port and restart the server.`);
      process.exit(1);
    } else {
      console.error('Server error:', err);
    }
  });
}).catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
