const db = require('../config/database');

class List {
    static async create(listData) {
        const { board_id, name } = listData;
        // Get max position for this board
        const [rows] = await db.execute(
            'SELECT COALESCE(MAX(position), 0) as maxPos FROM lists WHERE board_id = ?',
            [board_id]
        );
        const position = (rows[0].maxPos || 0) + 1;

        const [result] = await db.execute(
            'INSERT INTO lists (board_id, name, position) VALUES (?, ?, ?)',
            [board_id, name, position]
        );
        return result.insertId;
    }

    static async findById(id) {
        const [rows] = await db.execute('SELECT * FROM lists WHERE id = ?', [id]);
        return rows[0];
    }

    static async findByBoardId(boardId) {
        const [rows] = await db.execute(
            'SELECT * FROM lists WHERE board_id = ? ORDER BY position ASC',
            [boardId]
        );
        return rows;
    }

    static async update(id, listData) {
        const { name } = listData;
        await db.execute('UPDATE lists SET name = ? WHERE id = ?', [name, id]);
        return true;
    }

    static async delete(id) {
        await db.execute('DELETE FROM lists WHERE id = ?', [id]);
        return true;
    }

    static async updatePosition(id, newPosition) {
        await db.execute('UPDATE lists SET position = ? WHERE id = ?', [newPosition, id]);
        return true;
    }

    static async belongsToBoard(listId, boardId) {
        const [rows] = await db.execute(
            'SELECT id FROM lists WHERE id = ? AND board_id = ?',
            [listId, boardId]
        );
        return rows.length > 0;
    }
}

module.exports = List;
