const { body } = require('express-validator');

const registerValidator = [
    body('username')
        .trim()
        .isLength({ min: 3, max: 50 })
        .withMessage('Username must be between 3 and 50 characters'),
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    body('account_type')
        .optional()
        .isIn(['free', 'premium'])
        .withMessage('Account type must be either free or premium')
];

const loginValidator = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
];

module.exports = { registerValidator, loginValidator };
