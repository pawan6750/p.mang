const db = require('../config/database');

class User {
    static async create(userData) {
        const { username, email, password, account_type = 'free' } = userData;
        const [result] = await db.execute(
            'INSERT INTO users (username, email, password, account_type) VALUES (?, ?, ?, ?)',
            [username, email, password, account_type]
        );
        return result.insertId;
    }

    static async findByEmail(email) {
        const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    }

    static async findByUsername(username) {
        const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
        return rows[0];
    }

    static async findById(id) {
        const [rows] = await db.execute('SELECT id, username, email, account_type, created_at FROM users WHERE id = ?', [id]);
        return rows[0];
    }

    static async getBoardCount(userId) {
        const [rows] = await db.execute('SELECT COUNT(*) as count FROM boards WHERE user_id = ?', [userId]);
        return rows[0].count;
    }
}

module.exports = User;
