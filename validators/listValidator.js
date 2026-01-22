const { body } = require('express-validator');

const createListValidator = [
    body('board_id')
        .isInt()
        .withMessage('Board ID must be a valid integer'),
    body('name')
        .trim()
        .notEmpty()
        .withMessage('List name is required')
        .isLength({ max: 255 })
        .withMessage('List name must not exceed 255 characters')
];

const updateListValidator = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('List name cannot be empty')
        .isLength({ max: 255 })
        .withMessage('List name must not exceed 255 characters')
];

module.exports = { createListValidator, updateListValidator };
