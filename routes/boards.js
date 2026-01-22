const express = require('express');
const router = express.Router();
const boardController = require('../controllers/boardController');
const { authenticateToken } = require('../middleware/auth');
const { createBoardValidator, updateBoardValidator } = require('../validators/boardValidator');

router.post('/', authenticateToken, createBoardValidator, boardController.createBoard);
router.get('/', authenticateToken, boardController.getBoards);
router.get('/:id', authenticateToken, boardController.getBoard);
router.put('/:id', authenticateToken, updateBoardValidator, boardController.updateBoard);
router.delete('/:id', authenticateToken, boardController.deleteBoard);

module.exports = router;
