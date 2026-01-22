const { validationResult } = require('express-validator');
const List = require('../models/List');
const Board = require('../models/Board');

const createList = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { board_id, name } = req.body;
        const userId = req.user.id;

        // Check if board exists and belongs to user
        const board = await Board.findById(board_id);
        if (!board) {
            return res.status(404).json({ error: 'Board not found' });
        }

        if (!(await Board.belongsToUser(board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const listId = await List.create({ board_id, name });
        const list = await List.findById(listId);
        res.status(201).json({
            message: 'List created successfully',
            list
        });
    } catch (error) {
        console.error('Create list error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getLists = async (req, res) => {
    try {
        const { boardId } = req.params;
        const userId = req.user.id;

        // Check if board belongs to user
        if (!(await Board.belongsToUser(boardId, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const lists = await List.findByBoardId(boardId);
        res.json(lists);
    } catch (error) {
        console.error('Get lists error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getList = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const list = await List.findById(id);
        if (!list) {
            return res.status(404).json({ error: 'List not found' });
        }

        // Check if board belongs to user
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json(list);
    } catch (error) {
        console.error('Get list error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const updateList = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const userId = req.user.id;

        const list = await List.findById(id);
        if (!list) {
            return res.status(404).json({ error: 'List not found' });
        }

        // Check if board belongs to user
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const { name } = req.body;
        await List.update(id, { name });

        const updatedList = await List.findById(id);
        res.json({
            message: 'List updated successfully',
            list: updatedList
        });
    } catch (error) {
        console.error('Update list error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const deleteList = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const list = await List.findById(id);
        if (!list) {
            return res.status(404).json({ error: 'List not found' });
        }

        // Check if board belongs to user
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        await List.delete(id);
        res.json({ message: 'List deleted successfully' });
    } catch (error) {
        console.error('Delete list error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { createList, getLists, getList, updateList, deleteList };
