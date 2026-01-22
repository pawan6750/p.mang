const { body } = require('express-validator');

const createCardValidator = [
    body('list_id')
        .isInt()
        .withMessage('List ID must be a valid integer'),
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Card title is required')
        .isLength({ max: 255 })
        .withMessage('Card title must not exceed 255 characters'),
    body('description')
        .optional()
        .trim(),
    body('due_date')
        .optional()
        .isISO8601()
        .withMessage('Due date must be a valid ISO 8601 date')
];

const updateCardValidator = [
    body('title')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Card title cannot be empty')
        .isLength({ max: 255 })
        .withMessage('Card title must not exceed 255 characters'),
    body('description')
        .optional()
        .trim(),
    body('due_date')
        .optional()
        .isISO8601()
        .withMessage('Due date must be a valid ISO 8601 date')
];

const moveCardValidator = [
    body('list_id')
        .isInt()
        .withMessage('List ID must be a valid integer'),
    body('position')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Position must be a non-negative integer')
];

const moveCardWithinListValidator = [
    body('position')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Position must be a non-negative integer')
];

module.exports = {
    createCardValidator,
    updateCardValidator,
    moveCardValidator,
    moveCardWithinListValidator
};
