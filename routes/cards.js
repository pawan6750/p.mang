const express = require('express');
const router = express.Router();
const cardController = require('../controllers/cardController');
const { authenticateToken } = require('../middleware/auth');
const {
    createCardValidator,
    updateCardValidator,
    moveCardValidator,
    moveCardWithinListValidator
} = require('../validators/cardValidator');

router.post('/', authenticateToken, createCardValidator, cardController.createCard);
router.get('/list/:listId', authenticateToken, cardController.getCards);
// Move routes should come before generic :id routes to avoid conflicts
router.post('/:id/move', authenticateToken, moveCardValidator, cardController.moveCard);
router.post('/:id/move-within-list', authenticateToken, moveCardWithinListValidator, cardController.moveCardWithinList);
router.get('/:id', authenticateToken, cardController.getCard);
router.put('/:id', authenticateToken, updateCardValidator, cardController.updateCard);
router.delete('/:id', authenticateToken, cardController.deleteCard);

module.exports = router;
