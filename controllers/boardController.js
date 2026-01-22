const { validationResult } = require('express-validator');
const Board = require('../models/Board');
const User = require('../models/User');
const config = require('../config/config');

const createBoard = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const userId = req.user.id;
        const user = await User.findById(userId);

        // Check board limit for free accounts
        if (user.account_type === 'free') {
            const boardCount = await User.getBoardCount(userId);
            if (boardCount >= config.maxBoardsForFreeAccount) {
                return res.status(403).json({
                    error: `Free accounts can have maximum ${config.maxBoardsForFreeAccount} boards. Please upgrade to premium.`
                });
            }
        }

        const { name, description } = req.body;
        const boardId = await Board.create({
            user_id: userId,
            name,
            description
        });

        const board = await Board.findById(boardId);
        res.status(201).json({
            message: 'Board created successfully',
            board
        });
    } catch (error) {
        console.error('Create board error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getBoards = async (req, res) => {
    try {
        const userId = req.user.id;
        const boards = await Board.findByUserId(userId);
        res.json(boards);
    } catch (error) {
        console.error('Get boards error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getBoard = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const board = await Board.findById(id);
        if (!board) {
            return res.status(404).json({ error: 'Board not found' });
        }

        // Check ownership
        if (!(await Board.belongsToUser(id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json(board);
    } catch (error) {
        console.error('Get board error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const updateBoard = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const userId = req.user.id;

        // Check ownership
        if (!(await Board.belongsToUser(id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const { name, description } = req.body;
        await Board.update(id, { name, description });

        const board = await Board.findById(id);
        res.json({
            message: 'Board updated successfully',
            board
        });
    } catch (error) {
        console.error('Update board error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const deleteBoard = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Check ownership
        if (!(await Board.belongsToUser(id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        await Board.delete(id);
        res.json({ message: 'Board deleted successfully' });
    } catch (error) {
        console.error('Delete board error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { createBoard, getBoards, getBoard, updateBoard, deleteBoard };
