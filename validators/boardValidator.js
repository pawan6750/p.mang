const { body } = require('express-validator');

const createBoardValidator = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Board name is required')
        .isLength({ max: 255 })
        .withMessage('Board name must not exceed 255 characters'),
    body('description')
        .optional()
        .trim()
];

const updateBoardValidator = [
    body('name')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Board name cannot be empty')
        .isLength({ max: 255 })
        .withMessage('Board name must not exceed 255 characters'),
    body('description')
        .optional()
        .trim()
];

module.exports = { createBoardValidator, updateBoardValidator };
