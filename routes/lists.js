const express = require('express');
const router = express.Router();
const listController = require('../controllers/listController');
const { authenticateToken } = require('../middleware/auth');
const { createListValidator, updateListValidator } = require('../validators/listValidator');

router.post('/', authenticateToken, createListValidator, listController.createList);
router.get('/board/:boardId', authenticateToken, listController.getLists);
router.get('/:id', authenticateToken, listController.getList);
router.put('/:id', authenticateToken, updateListValidator, listController.updateList);
router.delete('/:id', authenticateToken, listController.deleteList);

module.exports = router;
