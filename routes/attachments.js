const express = require('express');
const router = express.Router();
const attachmentController = require('../controllers/attachmentController');
const { authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/:cardId', authenticateToken, upload.single('file'), attachmentController.uploadAttachment);
router.get('/card/:cardId', authenticateToken, attachmentController.getAttachments);
router.delete('/:id', authenticateToken, attachmentController.deleteAttachment);
router.get('/:id/download', authenticateToken, attachmentController.downloadAttachment);

module.exports = router;
