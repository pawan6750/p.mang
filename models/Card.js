const db = require('../config/database');

class Card {
    // Helper function to convert ISO 8601 date to MySQL DATETIME format
    static formatDateForMySQL(dateString) {
        if (!dateString) return null;
        try {
            // Handle both ISO 8601 strings and Date objects
            const date = dateString instanceof Date ? dateString : new Date(dateString);
            if (isNaN(date.getTime())) {
                console.error('Invalid date:', dateString);
                return null;
            }
            // Format: YYYY-MM-DD HH:MM:SS (MySQL DATETIME format)
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const seconds = String(date.getSeconds()).padStart(2, '0');
            const formatted = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
            return formatted;
        } catch (error) {
            console.error('Error formatting date:', error, dateString);
            return null;
        }
    }

    static async create(cardData) {
        const { list_id, title, description, due_date } = cardData;
        // Get max position for this list
        const [rows] = await db.execute(
            'SELECT COALESCE(MAX(position), 0) as maxPos FROM cards WHERE list_id = ?',
            [list_id]
        );
        const position = (rows[0].maxPos || 0) + 1;

        // Convert due_date to MySQL format
        const formattedDueDate = Card.formatDateForMySQL(due_date);
        
        // Debug log to verify conversion
        if (due_date) {
            console.log('Original due_date:', due_date);
            console.log('Formatted due_date:', formattedDueDate);
        }

        const [result] = await db.execute(
            'INSERT INTO cards (list_id, title, description, due_date, position) VALUES (?, ?, ?, ?, ?)',
            [list_id, title, description || null, formattedDueDate, position]
        );
        return result.insertId;
    }

    static async findById(id) {
        const [rows] = await db.execute('SELECT * FROM cards WHERE id = ?', [id]);
        return rows[0];
    }

    static async findByListId(listId) {
        const [rows] = await db.execute(
            'SELECT * FROM cards WHERE list_id = ? ORDER BY position ASC',
            [listId]
        );
        return rows;
    }

    static async update(id, cardData) {
        const { title, description, due_date } = cardData;
        // Convert due_date to MySQL format
        const formattedDueDate = this.formatDateForMySQL(due_date);
        await db.execute(
            'UPDATE cards SET title = ?, description = ?, due_date = ? WHERE id = ?',
            [title, description || null, formattedDueDate, id]
        );
        return true;
    }

    static async delete(id) {
        await db.execute('DELETE FROM cards WHERE id = ?', [id]);
        return true;
    }

    static async moveToList(cardId, newListId, newPosition) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Get current card info
            const [cardRows] = await connection.execute('SELECT list_id, position FROM cards WHERE id = ?', [cardId]);
            const oldListId = cardRows[0].list_id;
            const oldPosition = cardRows[0].position;

            // If moving to same list, use updatePosition logic
            if (oldListId === newListId) {
                await this.updatePositionInTransaction(connection, cardId, oldListId, oldPosition, newPosition);
            } else {
                // Moving to different list
                // Shift cards in old list (decrease positions of cards after the moved card)
                await connection.execute(
                    'UPDATE cards SET position = position - 1 WHERE list_id = ? AND position > ? AND id != ?',
                    [oldListId, oldPosition, cardId]
                );

                // Shift cards in new list (increase positions of cards at or after new position)
                await connection.execute(
                    'UPDATE cards SET position = position + 1 WHERE list_id = ? AND position >= ?',
                    [newListId, newPosition]
                );

                // Update the moved card
                await connection.execute(
                    'UPDATE cards SET list_id = ?, position = ? WHERE id = ?',
                    [newListId, newPosition, cardId]
                );
            }

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async updatePosition(cardId, newPosition) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Get current card info
            const [cardRows] = await connection.execute('SELECT list_id, position FROM cards WHERE id = ?', [cardId]);
            if (cardRows.length === 0) {
                throw new Error('Card not found');
            }

            const listId = cardRows[0].list_id;
            const oldPosition = cardRows[0].position;

            await this.updatePositionInTransaction(connection, cardId, listId, oldPosition, newPosition);

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    static async updatePositionInTransaction(connection, cardId, listId, oldPosition, newPosition) {
        if (oldPosition === newPosition) {
            return; // No change needed
        }

        if (newPosition > oldPosition) {
            // Moving down: shift cards between old and new position up
            await connection.execute(
                'UPDATE cards SET position = position - 1 WHERE list_id = ? AND position > ? AND position <= ? AND id != ?',
                [listId, oldPosition, newPosition, cardId]
            );
        } else {
            // Moving up: shift cards between new and old position down
            await connection.execute(
                'UPDATE cards SET position = position + 1 WHERE list_id = ? AND position >= ? AND position < ? AND id != ?',
                [listId, newPosition, oldPosition, cardId]
            );
        }

        // Update the card's position
        await connection.execute(
            'UPDATE cards SET position = ? WHERE id = ?',
            [newPosition, cardId]
        );
    }

    static async belongsToList(cardId, listId) {
        const [rows] = await db.execute(
            'SELECT id FROM cards WHERE id = ? AND list_id = ?',
            [cardId, listId]
        );
        return rows.length > 0;
    }

    static async getListId(cardId) {
        const [rows] = await db.execute('SELECT list_id FROM cards WHERE id = ?', [cardId]);
        return rows[0]?.list_id;
    }
}

module.exports = Card;
