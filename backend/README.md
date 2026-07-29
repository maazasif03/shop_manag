# Shop Management System - Backend

Node.js + Express + MongoDB backend API for the Shop Management System.

## Architecture (MVC)

```
backend/
├── config/           # Database configuration
├── controllers/      # Business logic
├── middleware/       # Auth, validation middleware
├── models/         # Mongoose schemas
├── routes/         # API routes
├── utils/          # Utility functions
├── .env            # Environment variables
├── .env.example    # Environment template
├── package.json    # Dependencies
└── server.js       # Entry point
```

## Prerequisites

1. **Node.js** (v16 or higher)
2. **MongoDB** (local installation or MongoDB Atlas)
3. **MongoDB Compass** (optional, for GUI database management)

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

The `.env` file is already created with default values. Update if needed:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/shop_management

# JWT Secret (change for production)
JWT_SECRET=shop_management_jwt_secret_2024

# Admin Key for signup
ADMIN_KEY=ADMIN2026

# Server Port
PORT=5000

# Environment
NODE_ENV=development
```

### 3. Start MongoDB

**Option A: MongoDB Local (if installed)**
```bash
mongod
```

**Option B: MongoDB Compass**
- Open MongoDB Compass
- Connect to `mongodb://localhost:27017`
- The database `shop_management` will be created automatically

### 4. Start the Server

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server will start at `http://localhost:5000`

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/signup` | Register new admin | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/me` | Get current user | Yes |
| PUT | `/api/auth/profile` | Update profile | Yes |
| PUT | `/api/auth/password` | Update password | Yes |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |

## API Request/Response Examples

### Signup

**Request:**
```http
POST /api/auth/signup
Content-Type: application/json

{
  "email": "admin@shop.com",
  "password": "password123",
  "adminKey": "ADMIN2026",
  "shopName": "My Shop",
  "ownerName": "John Doe",
  "businessType": "Retail Store",
  "phone": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "zipCode": "10001"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "_id": "...",
      "email": "admin@shop.com",
      "shopName": "My Shop",
      ...
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Invalid admin key"
}
```

### Login

**Request:**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@shop.com",
  "password": "password123"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "...",
      "email": "admin@shop.com",
      "shopName": "My Shop",
      ...
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Get Current User (Protected)

**Request:**
```http
GET /api/auth/me
Authorization: Bearer <token>
```

## Features Implemented

- ✅ **User Registration** with admin key validation
- ✅ **User Login** with JWT token generation
- ✅ **Password Hashing** using bcrypt (salt rounds: 10)
- ✅ **JWT Authentication** with 7-day expiration
- ✅ **Input Validation** using express-validator
- ✅ **Protected Routes** middleware
- ✅ **Profile Management** (update profile, change password)
- ✅ **Error Handling** with proper HTTP status codes
- ✅ **MongoDB Integration** with Mongoose ODM

## Security Features

- Passwords are hashed with bcrypt before storage
- JWT tokens for stateless authentication
- Input validation and sanitization
- Password excluded from query results by default
- Environment variables for sensitive configuration

## Next Steps (Future Phases)

The backend is structured to easily add:

1. **Product Management** (CRUD operations)
2. **Order Management** 
3. **Stock Management**
4. **Customer Management**
5. **Vendor Management**
6. **Reports & Analytics**

Each module will follow the same MVC pattern with models, controllers, and routes.

## Development Notes

- Use `npm run dev` for development with nodemon (auto-reload on file changes)
- Server logs all requests in development mode
- Check console for MongoDB connection status
- JWT token must be included in `Authorization` header for protected routes
