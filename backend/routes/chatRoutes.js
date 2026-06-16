const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { verifyToken } = require('../middleware/auth');
const chatUpload = require('../middleware/chatUpload');

// All routes require authentication
router.use(verifyToken);

// Conversations
router.get('/conversations', chatController.getConversations);
router.post('/conversations', chatController.startConversation);

// Messages
router.get('/messages/:conversationId', chatController.getMessages);
router.post('/messages', chatController.sendMessage);
router.post('/messages/file', chatUpload.single('chatFile'), chatController.sendFile);

// Read receipts
router.patch('/read/:conversationId', chatController.markRead);

// Unread count
router.get('/unread', chatController.getUnreadCount);

// Chat partners
router.get('/partners', chatController.getChatPartners);

module.exports = router;
