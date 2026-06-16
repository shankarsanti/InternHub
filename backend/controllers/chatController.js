const Chat = require('../models/Chat');
const path = require('path');

const chatController = {
  // Get all conversations for the logged-in user
  getConversations: async (req, res) => {
    try {
      const conversations = await Chat.getConversationsForUser(req.userId);
      res.json({ data: conversations });
    } catch (error) {
      console.error('Get conversations error:', error);
      res.status(500).json({ error: 'Failed to fetch conversations' });
    }
  },

  // Get or create a conversation with another user
  startConversation: async (req, res) => {
    try {
      const { otherUserId } = req.body;
      if (!otherUserId) {
        return res.status(400).json({ error: 'otherUserId is required' });
      }
      const conversation = await Chat.getOrCreateConversation(req.userId, parseInt(otherUserId));
      res.json({ data: conversation });
    } catch (error) {
      console.error('Start conversation error:', error);
      res.status(500).json({ error: 'Failed to start conversation' });
    }
  },

  // Get messages for a conversation
  getMessages: async (req, res) => {
    try {
      const { conversationId } = req.params;
      const limit = parseInt(req.query.limit) || 50;
      const offset = parseInt(req.query.offset) || 0;

      const messages = await Chat.getMessages(conversationId, limit, offset);

      // Mark messages as read
      await Chat.markAsRead(conversationId, req.userId);

      res.json({ data: messages });
    } catch (error) {
      console.error('Get messages error:', error);
      res.status(500).json({ error: 'Failed to fetch messages' });
    }
  },

  // Send a text message (REST fallback)
  sendMessage: async (req, res) => {
    try {
      const { conversationId, content } = req.body;
      if (!conversationId || !content) {
        return res.status(400).json({ error: 'conversationId and content are required' });
      }

      const message = await Chat.sendMessage({
        conversationId,
        senderId: req.userId,
        content,
        messageType: 'text'
      });

      res.status(201).json({ data: message });
    } catch (error) {
      console.error('Send message error:', error);
      res.status(500).json({ error: 'Failed to send message' });
    }
  },

  // Send a file message
  sendFile: async (req, res) => {
    try {
      const { conversationId } = req.body;
      if (!conversationId || !req.file) {
        return res.status(400).json({ error: 'conversationId and file are required' });
      }

      const message = await Chat.sendMessage({
        conversationId,
        senderId: req.userId,
        content: `/api/chat/files/${path.basename(req.file.path)}`,
        messageType: 'file',
        fileName: req.file.originalname,
        fileSize: req.file.size
      });

      res.status(201).json({ data: message });
    } catch (error) {
      console.error('Send file error:', error);
      res.status(500).json({ error: 'Failed to send file' });
    }
  },

  // Mark messages as read
  markRead: async (req, res) => {
    try {
      const { conversationId } = req.params;
      await Chat.markAsRead(conversationId, req.userId);
      res.json({ message: 'Messages marked as read' });
    } catch (error) {
      console.error('Mark read error:', error);
      res.status(500).json({ error: 'Failed to mark messages as read' });
    }
  },

  // Get unread count
  getUnreadCount: async (req, res) => {
    try {
      const count = await Chat.getUnreadCount(req.userId);
      res.json({ count });
    } catch (error) {
      console.error('Get unread count error:', error);
      res.status(500).json({ error: 'Failed to get unread count' });
    }
  },

  // Get available chat partners
  getChatPartners: async (req, res) => {
    try {
      const partners = await Chat.getChatPartners(req.userId, req.userRole);
      res.json({ data: partners });
    } catch (error) {
      console.error('Get chat partners error:', error);
      res.status(500).json({ error: 'Failed to get chat partners' });
    }
  }
};

module.exports = chatController;
