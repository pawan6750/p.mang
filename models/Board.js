const db = require('../config/database');

class Board {
    static async create(boardData) {
        const { user_id, name, description } = boardData;
        const [result] = await db.execute(
            'INSERT INTO boards (user_id, name, description) VALUES (?, ?, ?)',
            [user_id, name, description || null]
        );
        return result.insertId;
    }

    static async findById(id) {
        const [rows] = await db.execute('SELECT * FROM boards WHERE id = ?', [id]);
        return rows[0];
    }

    static async findByUserId(userId) {
        const [rows] = await db.execute(
            'SELECT * FROM boards WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );
        return rows;
    }

    static async update(id, boardData) {
        const { name, description } = boardData;
        await db.execute(
            'UPDATE boards SET name = ?, description = ? WHERE id = ?',
            [name, description || null, id]
        );
        return true;
    }

    static async delete(id) {
        await db.execute('DELETE FROM boards WHERE id = ?', [id]);
        return true;
    }

    static async belongsToUser(boardId, userId) {
        const [rows] = await db.execute(
            'SELECT id FROM boards WHERE id = ? AND user_id = ?',
            [boardId, userId]
        );
        return rows.length > 0;
    }
}

module.exports = Board;
