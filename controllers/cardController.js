const { validationResult } = require('express-validator');
const Card = require('../models/Card');
const List = require('../models/List');
const Board = require('../models/Board');

const createCard = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { list_id, title, description, due_date } = req.body;
        const userId = req.user.id;

        // Check if list exists
        const list = await List.findById(list_id);
        if (!list) {
            return res.status(404).json({ error: 'List not found' });
        }

        // Check if board belongs to user
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const cardId = await Card.create({ list_id, title, description, due_date });
        const card = await Card.findById(cardId);
        res.status(201).json({
            message: 'Card created successfully',
            card
        });
    } catch (error) {
        console.error('Create card error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getCards = async (req, res) => {
    try {
        const { listId } = req.params;
        const userId = req.user.id;

        // Check if list exists
        const list = await List.findById(listId);
        if (!list) {
            return res.status(404).json({ error: 'List not found' });
        }

        // Check if board belongs to user
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const cards = await Card.findByListId(listId);
        res.json(cards);
    } catch (error) {
        console.error('Get cards error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getCard = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const card = await Card.findById(id);
        if (!card) {
            return res.status(404).json({ error: 'Card not found' });
        }

        // Check if board belongs to user
        const list = await List.findById(card.list_id);
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json(card);
    } catch (error) {
        console.error('Get card error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const updateCard = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const userId = req.user.id;

        const card = await Card.findById(id);
        if (!card) {
            return res.status(404).json({ error: 'Card not found' });
        }

        // Check if board belongs to user
        const list = await List.findById(card.list_id);
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const { title, description, due_date } = req.body;
        await Card.update(id, { title, description, due_date });

        const updatedCard = await Card.findById(id);
        res.json({
            message: 'Card updated successfully',
            card: updatedCard
        });
    } catch (error) {
        console.error('Update card error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const deleteCard = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const card = await Card.findById(id);
        if (!card) {
            return res.status(404).json({ error: 'Card not found' });
        }

        // Check if board belongs to user
        const list = await List.findById(card.list_id);
        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        await Card.delete(id);
        res.json({ message: 'Card deleted successfully' });
    } catch (error) {
        console.error('Delete card error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const moveCard = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const { list_id, position } = req.body;
        const userId = req.user.id;

        const card = await Card.findById(id);
        if (!card) {
            return res.status(404).json({ error: 'Card not found' });
        }

        // Check if new list exists
        const newList = await List.findById(list_id);
        if (!newList) {
            return res.status(404).json({ error: 'List not found' });
        }

        // Check if both boards belong to user
        const oldList = await List.findById(card.list_id);
        if (!oldList) {
            return res.status(404).json({ error: 'Original list not found' });
        }

        const oldBoard = await Board.belongsToUser(oldList.board_id, userId);
        const newBoard = await Board.belongsToUser(newList.board_id, userId);

        if (!oldBoard || !newBoard) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // If moving to different board, verify it's the same board
        if (oldList.board_id !== newList.board_id) {
            return res.status(400).json({ error: 'Cards can only be moved within the same board' });
        }

        // If position not provided, place at end of new list
        let finalPosition = position;
        if (position === undefined || position === null) {
            const db = require('../config/database');
            const [rows] = await db.execute(
                'SELECT COALESCE(MAX(position), -1) as maxPos FROM cards WHERE list_id = ?',
                [list_id]
            );
            finalPosition = (rows[0].maxPos || -1) + 1;
        }

        // Move card
        await Card.moveToList(id, list_id, finalPosition);

        const updatedCard = await Card.findById(id);
        res.json({
            message: 'Card moved successfully',
            card: updatedCard
        });
    } catch (error) {
        console.error('Move card error:', error);
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
};

const moveCardWithinList = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const { position } = req.body;
        const userId = req.user.id;

        const card = await Card.findById(id);
        if (!card) {
            return res.status(404).json({ error: 'Card not found' });
        }

        // Check if board belongs to user
        const list = await List.findById(card.list_id);
        if (!list) {
            return res.status(404).json({ error: 'List not found' });
        }

        if (!(await Board.belongsToUser(list.board_id, userId))) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // If position not provided, place at end
        let finalPosition = position;
        if (position === undefined || position === null) {
            const db = require('../config/database');
            const [rows] = await db.execute(
                'SELECT COALESCE(MAX(position), -1) as maxPos FROM cards WHERE list_id = ? AND id != ?',
                [card.list_id, id]
            );
            finalPosition = (rows[0].maxPos || -1) + 1;
        }

        // Update position
        await Card.updatePosition(id, finalPosition);

        const updatedCard = await Card.findById(id);
        res.json({
            message: 'Card position updated successfully',
            card: updatedCard
        });
    } catch (error) {
        console.error('Move card within list error:', error);
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
};

module.exports = {
    createCard,
    getCards,
    getCard,
    updateCard,
    deleteCard,
    moveCard,
    moveCardWithinList
};
