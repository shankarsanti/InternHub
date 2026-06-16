const pool = require('../config/database');

const Chat = {
  // Get or create a conversation between two users
  getOrCreateConversation: async (user1Id, user2Id) => {
    // Always store the lower ID first for consistency
    const participantA = Math.min(user1Id, user2Id);
    const participantB = Math.max(user1Id, user2Id);

    const [existing] = await pool.query(
      'SELECT * FROM conversations WHERE participantA = ? AND participantB = ?',
      [participantA, participantB]
    );

    if (existing.length > 0) return existing[0];

    const [result] = await pool.query(
      'INSERT INTO conversations (participantA, participantB) VALUES (?, ?)',
      [participantA, participantB]
    );

    return { id: result.insertId, participantA, participantB };
  },

  // Get all conversations for a user with last message + other user info
  getConversationsForUser: async (userId) => {
    const [rows] = await pool.query(`
      SELECT c.*,
        CASE WHEN c.participantA = ? THEN c.participantB ELSE c.participantA END AS otherUserId,
        u.fullName AS otherUserName,
        u.role AS otherUserRole,
        u.email AS otherUserEmail,
        (SELECT COUNT(*) FROM messages m WHERE m.conversationId = c.id AND m.senderId != ? AND m.isRead = 0) AS unreadCount,
        (SELECT m2.content FROM messages m2 WHERE m2.conversationId = c.id ORDER BY m2.createdAt DESC LIMIT 1) AS lastMessage,
        (SELECT m3.createdAt FROM messages m3 WHERE m3.conversationId = c.id ORDER BY m3.createdAt DESC LIMIT 1) AS lastMessageTime,
        (SELECT m4.messageType FROM messages m4 WHERE m4.conversationId = c.id ORDER BY m4.createdAt DESC LIMIT 1) AS lastMessageType
      FROM conversations c
      JOIN users u ON u.id = CASE WHEN c.participantA = ? THEN c.participantB ELSE c.participantA END
      WHERE c.participantA = ? OR c.participantB = ?
      ORDER BY lastMessageTime DESC
    `, [userId, userId, userId, userId, userId]);

    return rows;
  },

  // Send a message
  sendMessage: async (data) => {
    const { conversationId, senderId, content, messageType, fileName, fileSize } = data;
    const [result] = await pool.query(
      'INSERT INTO messages (conversationId, senderId, content, messageType, fileName, fileSize) VALUES (?, ?, ?, ?, ?, ?)',
      [conversationId, senderId, content, messageType || 'text', fileName || null, fileSize || null]
    );
    return { id: result.insertId, ...data, createdAt: new Date() };
  },

  // Get messages for a conversation (paginated)
  getMessages: async (conversationId, limit = 50, offset = 0) => {
    const [rows] = await pool.query(`
      SELECT m.*, u.fullName AS senderName, u.role AS senderRole
      FROM messages m
      JOIN users u ON m.senderId = u.id
      WHERE m.conversationId = ?
      ORDER BY m.createdAt ASC
      LIMIT ? OFFSET ?
    `, [conversationId, limit, offset]);
    return rows;
  },

  // Mark messages as read
  markAsRead: async (conversationId, userId) => {
    await pool.query(
      'UPDATE messages SET isRead = 1 WHERE conversationId = ? AND senderId != ? AND isRead = 0',
      [conversationId, userId]
    );
  },

  // Get total unread count for a user
  getUnreadCount: async (userId) => {
    const [rows] = await pool.query(`
      SELECT COUNT(*) AS count FROM messages m
      JOIN conversations c ON m.conversationId = c.id
      WHERE (c.participantA = ? OR c.participantB = ?)
        AND m.senderId != ? AND m.isRead = 0
    `, [userId, userId, userId]);
    return rows[0].count;
  },

  // Get available chat partners
  // Students can chat with companies, companies can chat with students, admin can chat with everyone
  getChatPartners: async (userId, userRole) => {
    let query;
    if (userRole === 'student') {
      // Students see all company users
      query = `
        SELECT id, fullName, email, role
        FROM users
        WHERE role = 'company' AND id != ?
        ORDER BY fullName
      `;
    } else if (userRole === 'company') {
      // Companies see all student users
      query = `
        SELECT id, fullName, email, role
        FROM users
        WHERE role = 'student' AND id != ?
        ORDER BY fullName
      `;
    } else {
      // Admin can chat with anyone
      query = `SELECT id, fullName, email, role FROM users WHERE id != ? ORDER BY fullName`;
    }
    const [rows] = await pool.query(query, [userId]);
    return rows;
  }
};

module.exports = Chat;
