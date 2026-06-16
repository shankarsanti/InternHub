const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create chat uploads directory
const chatUploadsDir = path.join(__dirname, '../uploads/chat');
if (!fs.existsSync(chatUploadsDir)) {
  fs.mkdirSync(chatUploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, chatUploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + req.userId;
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const chatUpload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB for chat files
  }
});

module.exports = chatUpload;
