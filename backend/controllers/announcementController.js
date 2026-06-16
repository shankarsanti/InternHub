const Announcement = require('../models/Announcement');

exports.createAnnouncement = async (req, res) => {
  try {
    const { title, content, category, priority } = req.body;

    if (!title || !content || !category) {
      return res.status(400).json({ message: 'Title, content, and category are required' });
    }

    const validCategories = ['placement_news', 'internship_alert', 'event', 'general'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    const announcement = await Announcement.create({
      title,
      content,
      category,
      priority: priority || 'normal',
      postedBy: req.userId
    });

    res.status(201).json({
      message: 'Announcement posted successfully',
      data: announcement
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating announcement', error: error.message });
  }
};

exports.getAllAnnouncements = async (req, res) => {
  try {
    const { category, priority, limit } = req.query;
    const announcements = await Announcement.getAll({ category, priority, limit });

    res.status(200).json({
      message: 'Announcements retrieved successfully',
      data: announcements
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving announcements', error: error.message });
  }
};

exports.getAnnouncementById = async (req, res) => {
  try {
    const announcement = await Announcement.getById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    res.status(200).json({ message: 'Announcement retrieved', data: announcement });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving announcement', error: error.message });
  }
};

exports.updateAnnouncement = async (req, res) => {
  try {
    const { title, content, category, priority } = req.body;
    if (!title || !content || !category) {
      return res.status(400).json({ message: 'Title, content, and category are required' });
    }

    const announcement = await Announcement.update(req.params.id, {
      title, content, category, priority: priority || 'normal'
    });

    res.status(200).json({
      message: 'Announcement updated successfully',
      data: announcement
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating announcement', error: error.message });
  }
};

exports.togglePin = async (req, res) => {
  try {
    await Announcement.togglePin(req.params.id);
    res.status(200).json({ message: 'Pin status toggled' });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling pin', error: error.message });
  }
};

exports.deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.delete(req.params.id);
    res.status(200).json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting announcement', error: error.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const stats = await Announcement.getStats();
    res.status(200).json({ message: 'Stats retrieved', data: stats });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving stats', error: error.message });
  }
};
