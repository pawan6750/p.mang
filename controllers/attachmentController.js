const path = require('path');
const fs = require('fs');
const { validationResult } = require('express-validator');
const Attachment = require('../models/Attachment');
const Card = require('../models/Card');
const List = require('../models/List');
const Board = require('../models/Board');

const uploadAttachment = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { cardId } = req.params;
        const userId = req.user.id;

        // Check if card exists
        const card = await Card.findById(cardId);
        if (!card) {
            // Delete uploaded file if card doesn't exist
            fs.unlinkSync(req.file.path);
            return res.status(404).json({ error: 'Card not found' });
        }

        // Check if board belongs to user
        const list = await List.findById(card.list_id);
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            // Delete uploaded file if access denied
            fs.unlinkSync(req.file.path);
            return res.status(403).json({ error: 'Access denied' });
        }

        // Create attachment record
        const attachmentId = await Attachment.create({
            card_id: cardId,
            filename: req.file.originalname,
            file_path: req.file.path,
            file_size: req.file.size,
            mime_type: req.file.mimetype
        });

        const attachment = await Attachment.findById(attachmentId);
        res.status(201).json({
            message: 'Attachment uploaded successfully',
            attachment
        });
    } catch (error) {
        console.error('Upload attachment error:', error);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getAttachments = async (req, res) => {
    try {
        const { cardId } = req.params;
        const userId = req.user.id;

        // Check if card exists
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ error: 'Card not found' });
        }

        // Check if board belongs to user
        const list = await List.findById(card.list_id);
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const attachments = await Attachment.findByCardId(cardId);
        res.json(attachments);
    } catch (error) {
        console.error('Get attachments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const deleteAttachment = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const attachment = await Attachment.findById(id);
        if (!attachment) {
            return res.status(404).json({ error: 'Attachment not found' });
        }

        // Check if card belongs to user's board
        const card = await Card.findById(attachment.card_id);
        const list = await List.findById(card.list_id);
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        await Attachment.delete(id);
        res.json({ message: 'Attachment deleted successfully' });
    } catch (error) {
        console.error('Delete attachment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const downloadAttachment = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const attachment = await Attachment.findById(id);
        if (!attachment) {
            return res.status(404).json({ error: 'Attachment not found' });
        }

        // Check if card belongs to user's board
        const card = await Card.findById(attachment.card_id);
        const list = await List.findById(card.list_id);
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Check if file exists
        if (!fs.existsSync(attachment.file_path)) {
            return res.status(404).json({ error: 'File not found on server' });
        }

        res.download(attachment.file_path, attachment.filename);
    } catch (error) {
        console.error('Download attachment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    uploadAttachment,
    getAttachments,
    deleteAttachment,
    downloadAttachment
};
