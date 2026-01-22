const db = require('../config/database');

class Attachment {
    static async create(attachmentData) {
        const { card_id, filename, file_path, file_size, mime_type } = attachmentData;
        const [result] = await db.execute(
            'INSERT INTO attachments (card_id, filename, file_path, file_size, mime_type) VALUES (?, ?, ?, ?, ?)',
            [card_id, filename, file_path, file_size, mime_type]
        );
        return result.insertId;
    }

    static async findById(id) {
        const [rows] = await db.execute('SELECT * FROM attachments WHERE id = ?', [id]);
        return rows[0];
    }

    static async findByCardId(cardId) {
        const [rows] = await db.execute(
            'SELECT * FROM attachments WHERE card_id = ? ORDER BY created_at DESC',
            [cardId]
        );
        return rows;
    }

    static async delete(id) {
        const attachment = await this.findById(id);
        if (!attachment) return null;

        // Delete file from filesystem
        const fs = require('fs');
        const path = require('path');
        const filePath = path.join(attachment.file_path);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        await db.execute('DELETE FROM attachments WHERE id = ?', [id]);
        return true;
    }

    static async belongsToCard(attachmentId, cardId) {
        const [rows] = await db.execute(
            'SELECT id FROM attachments WHERE id = ? AND card_id = ?',
            [attachmentId, cardId]
        );
        return rows.length > 0;
    }
}

module.exports = Attachment;
