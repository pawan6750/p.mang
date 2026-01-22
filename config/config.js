require('dotenv').config();

module.exports = {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production',
    jwtExpiry: '7d',
    maxBoardsForFreeAccount: 10,
    uploadPath: './uploads'
};
