const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');
const { verifyToken, checkRole } = require('../middleware/auth');

// Any authenticated user can view
router.get('/', verifyToken, announcementController.getAllAnnouncements);
router.get('/stats', verifyToken, announcementController.getStats);
router.get('/:id', verifyToken, announcementController.getAnnouncementById);

// Admin only
router.post('/', verifyToken, checkRole(['admin']), announcementController.createAnnouncement);
router.put('/:id', verifyToken, checkRole(['admin']), announcementController.updateAnnouncement);
router.patch('/:id/pin', verifyToken, checkRole(['admin']), announcementController.togglePin);
router.delete('/:id', verifyToken, checkRole(['admin']), announcementController.deleteAnnouncement);

module.exports = router;
