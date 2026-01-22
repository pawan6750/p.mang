# Trello-like Project Management API

A Node.js REST API for a Trello-like project management application built with Express.js and MySQL.

## Features

- ✅ User registration and authentication (JWT)
- ✅ Two account types: Free and Premium
- ✅ Free accounts limited to 10 boards maximum
- ✅ Multiple boards per account
- ✅ Lists within boards
- ✅ Cards within lists with due dates
- ✅ File attachments for cards
- ✅ Move cards within lists
- ✅ Move cards between lists (within same board)
- ✅ RESTful API design
- ✅ Input validation
- ✅ Authentication middleware
- ✅ Error handling

## Technology Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **express-validator** - Input validation

## Project Structure

```
├── config/
│   ├── config.js          # Configuration settings
│   └── database.js        # MySQL connection pool
├── controllers/
│   ├── authController.js  # Authentication logic
│   ├── boardController.js # Board CRUD operations
│   ├── listController.js  # List CRUD operations
│   ├── cardController.js  # Card CRUD operations
│   └── attachmentController.js # Attachment management
├── database/
│   └── schema.sql         # Database schema
├── middleware/
│   ├── auth.js            # JWT authentication middleware
│   └── upload.js          # File upload middleware
├── models/
│   ├── User.js            # User model
│   ├── Board.js           # Board model
│   ├── List.js            # List model
│   ├── Card.js            # Card model
│   └── Attachment.js      # Attachment model
├── routes/
│   ├── auth.js            # Authentication routes
│   ├── boards.js          # Board routes
│   ├── lists.js           # List routes
│   ├── cards.js           # Card routes
│   └── attachments.js     # Attachment routes
├── validators/
│   ├── authValidator.js   # Auth validation rules
│   ├── boardValidator.js  # Board validation rules
│   ├── listValidator.js   # List validation rules
│   └── cardValidator.js   # Card validation rules
├── public/
│   └── index.html         # Basic frontend for testing
├── uploads/               # File upload directory (created automatically)
├── server.js              # Main server file
├── package.json           # Dependencies
└── README.md             # This file
```

## Database Schema

The application uses the following database structure:

- **users** - Stores user accounts (username, email, password, account_type)
- **boards** - User's boards (name, description)
- **lists** - Lists within boards (name, position)
- **cards** - Cards within lists (title, description, due_date, position)
- **attachments** - File attachments for cards (filename, file_path, file_size, mime_type)

All tables include proper foreign key relationships with CASCADE delete.

## Installation

1. **Clone the repository** (or ensure you're in the project directory)

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up MySQL database:**
   - Create a MySQL database
   - Run the schema file:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   Or import it through your MySQL client (phpMyAdmin, MySQL Workbench, etc.)

4. **Configure environment variables:**
   - Copy `.env.example` to `.env` (if not using .env.example):
   ```bash
   cp .env.example .env
   ```
   - Edit `.env` and set your database credentials:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=trello_app
   DB_PORT=3306
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   PORT=3000
   ```

5. **Create uploads directory:**
   ```bash
   mkdir uploads
   ```
   (This will be created automatically if it doesn't exist)

6. **Start the server:**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
  ```json
  {
    "username": "john_doe",
    "email": "john@example.com",
    "password": "password123",
    "account_type": "free"
  }
  ```

- `POST /api/auth/login` - Login user
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```

- `GET /api/auth/profile` - Get current user profile (requires authentication)

### Boards

- `POST /api/boards` - Create a new board (requires authentication)
  ```json
  {
    "name": "My Project",
    "description": "Project description"
  }
  ```

- `GET /api/boards` - Get all user's boards (requires authentication)
- `GET /api/boards/:id` - Get a specific board (requires authentication)
- `PUT /api/boards/:id` - Update a board (requires authentication)
- `DELETE /api/boards/:id` - Delete a board (requires authentication)

### Lists

- `POST /api/lists` - Create a new list (requires authentication)
  ```json
  {
    "board_id": 1,
    "name": "To Do"
  }
  ```

- `GET /api/lists/board/:boardId` - Get all lists in a board (requires authentication)
- `GET /api/lists/:id` - Get a specific list (requires authentication)
- `PUT /api/lists/:id` - Update a list (requires authentication)
- `DELETE /api/lists/:id` - Delete a list (requires authentication)

### Cards

- `POST /api/cards` - Create a new card (requires authentication)
  ```json
  {
    "list_id": 1,
    "title": "Complete task",
    "description": "Task description",
    "due_date": "2024-12-31T23:59:59.000Z"
  }
  ```

- `GET /api/cards/list/:listId` - Get all cards in a list (requires authentication)
- `GET /api/cards/:id` - Get a specific card (requires authentication)
- `PUT /api/cards/:id` - Update a card (requires authentication)
- `DELETE /api/cards/:id` - Delete a card (requires authentication)
- `POST /api/cards/:id/move` - Move card to different list (requires authentication)
  ```json
  {
    "list_id": 2,
    "position": 0
  }
  ```
- `POST /api/cards/:id/move-within-list` - Move card within same list (requires authentication)
  ```json
  {
    "position": 2
  }
  ```

### Attachments

- `POST /api/attachments/:cardId` - Upload attachment (requires authentication)
  - Use `multipart/form-data` with field name `file`

- `GET /api/attachments/card/:cardId` - Get all attachments for a card (requires authentication)
- `DELETE /api/attachments/:id` - Delete an attachment (requires authentication)
- `GET /api/attachments/:id/download` - Download an attachment (requires authentication)

### Other

- `GET /api/health` - Health check endpoint
- `GET /` - API information

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

The token is returned upon successful registration or login.

## Business Rules

1. **Free Account Limit**: Free accounts can have a maximum of 10 boards. Attempting to create more will return a 403 error.
2. **Card Movement**: Cards can only be moved within the same board (not across different boards).
3. **Position Management**: Lists and cards use position fields for ordering.
4. **File Uploads**: Maximum file size is 10MB per attachment.

## Testing the API

You can test the API using:

1. **Basic Frontend**: Open `public/index.html` in your browser (served statically)
2. **Postman**: Import the endpoints and test with the token
3. **cURL**: Use curl commands with the JWT token
4. **Any REST client**: Such as Insomnia, HTTPie, etc.

### Example cURL commands:

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123","account_type":"free"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get boards (replace TOKEN with actual token)
curl http://localhost:3000/api/boards \
  -H "Authorization: Bearer TOKEN"
```

## Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (access denied, e.g., board limit reached)
- `404` - Not Found
- `500` - Internal Server Error

Error responses follow this format:
```json
{
  "error": "Error message"
}
```

## Security Features

- Password hashing using bcryptjs
- JWT-based authentication
- Input validation on all endpoints
- SQL injection protection via parameterized queries
- File upload size limits
- Authorization checks on all protected routes

## License

ISC

## Notes

- The frontend in `public/index.html` is basic and intended for API testing only
- For production use, consider:
  - Using environment-specific configuration
  - Implementing rate limiting
  - Adding logging
  - Setting up proper error tracking
  - Using HTTPS
  - Implementing refresh tokens
  - Adding CORS restrictions
  - Database connection pooling optimization
#   p . m a n g  
 