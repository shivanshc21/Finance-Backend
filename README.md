# Finance Backend

A secure, role-based backend application for financial management built with Node.js, Express, and MongoDB.

## Features

- **User Authentication** - Secure JWT-based authentication with bcryptjs password hashing
- **Two-Factor Authentication (2FA)** - TOTP-based 2FA with authenticator apps (Google Authenticator, Authy, etc.)
- **Account Security** - Account locking after failed login attempts, backup codes for 2FA recovery
- **Input Validation** - Comprehensive validation for all inputs (email, password, amounts, dates, etc.)
- **Role-Based Access Control** - Three user roles: viewer, analyst, and admin
- **Financial Records Management** - Create, read, update, and delete income/expense records
- **User Ownership** - Records are tied to users; users can only access their own financial data
- **Dashboard Summary** - View total income, expenses, and net balance
- **Data Filtering** - Filter records by type (income/expense) and category
- **Pagination** - Records support pagination for better performance
- **Security** - CORS protection, helmet for security headers, JWT tokens, password hashing

## Prerequisites

- Node.js v16+
- MongoDB account with connection URI

## Installation

1. **Clone the repository**

```bash
git clone https://github.com/shivanshc21/Finance-Backend.git
cd Finance-Backend
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure environment variables**

```bash
cp .env.example .env
```

Edit `.env` file with your configuration:

```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?appName=Cluster0
JWT_SECRET=<your-secure-jwt-secret>
```

## Running the Application

**Production mode:**

```bash
npm start
```

**Development mode (with auto-reload):**

```bash
npm dev
```

The server will start on port 5000 (or the port specified in `.env`).

## Project Structure

```
src/
├── app.js                 # Express app setup and server initialization
├── config/
│   └── db.js             # MongoDB connection configuration
├── controllers/
│   ├── authController.js           # User registration and login
│   ├── recordController.js         # Record CRUD operations
│   ├── dashboardController.js      # Dashboard summary
│   └── twoFactorController.js      # Two-factor authentication logic
├── middlewares/
│   ├── authMiddleware.js           # JWT verification with error handling
│   └── roleMiddleware.js           # Role-based authorization
├── models/
│   ├── userModel.js                # User schema with 2FA fields
│   └── recordModel.js              # Financial record schema
├── routes/
│   ├── authRoutes.js               # Authentication endpoints
│   ├── recordRoutes.js             # Record management endpoints
│   └── twoFactorRoutes.js          # 2FA endpoints
├── utils/
│   └── validators.js               # Input validation rules
└── services/                        # Business logic layer (for future use)
```

## API Endpoints

### Authentication

**Register User**

```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "viewer"
}
```

**Login User**

```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}

Response (if 2FA disabled):
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer"
  }
}

Response (if 2FA enabled):
{
  "message": "2FA required",
  "tempToken": "temporary_jwt_token",
  "userId": "user_id",
  "requiresTwoFactor": true
}
```

### Two-Factor Authentication (2FA)

All 2FA endpoints use TOTP (Time-based One-Time Password) with authenticator apps like Google Authenticator, Microsoft Authenticator, or Authy.

**Enable 2FA - Get Secret & QR Code**

```
POST /api/2fa/enable
Authorization: Bearer <token>

Response:
{
  "message": "2FA setup initiated. Verify with your authenticator app.",
  "secret": "JBSWY3DPEBLW64TMMQ2HY2LOM4",
  "qrCode": "data:image/png;base64,iVBORw0KGgo...",
  "backupCodes": ["A1B2C3D4", "E5F6G7H8", ...]
}
```

**Verify 2FA Token & Enable**

```
POST /api/2fa/verify-enable
Authorization: Bearer <token>
Content-Type: application/json

{
  "token": "123456"
}

Response:
{
  "message": "2FA enabled successfully",
  "backupCodes": ["A1B2C3D4", "E5F6G7H8", ...]
}
```

**Verify 2FA During Login**

```
POST /api/2fa/verify-login
Content-Type: application/json

{
  "userId": "user_id",
  "token": "123456"
}

Response:
{
  "message": "2FA verified successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer"
  }
}
```

**Get 2FA Status**

```
GET /api/2fa/status
Authorization: Bearer <token>

Response:
{
  "twoFactorEnabled": true,
  "backupCodesRemaining": 8
}
```

**Disable 2FA**

```
POST /api/2fa/disable
Authorization: Bearer <token>
Content-Type: application/json

{
  "password": "your_password"
}

Response:
{
  "message": "2FA disabled successfully"
}
```

### Financial Records

**Create Record** (Admin only)

```
POST /api/records/
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1000,
  "type": "income",
  "category": "salary",
  "date": "2024-04-03T00:00:00Z",
  "notes": "Monthly salary"
}
```

**Get Records** (Admin & Analyst)

```
GET /api/records/?type=income&category=salary&page=1&limit=10
Authorization: Bearer <token>
```

**Update Record** (Admin only)

```
PUT /api/records/<record_id>
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1200,
  "category": "bonus"
}
```

**Delete Record** (Admin only)

```
DELETE /api/records/<record_id>
Authorization: Bearer <token>
```

## User Roles

- **Viewer** - Can only view their own records (read-only)
- **Analyst** - Can view and analyze financial data
- **Admin** - Full access to create, read, update, and delete records

## Security Features

- ✅ JWT-based authentication with token expiration
- ✅ Two-Factor Authentication (2FA) with TOTP support
- ✅ Backup codes for 2FA recovery (10 codes per user)
- ✅ Account locking after 5 failed login attempts (15 minutes)
- ✅ Password hashing with bcryptjs (10 salt rounds)
- ✅ CORS protection
- ✅ Security headers (Helmet)
- ✅ Record ownership validation
- ✅ Token expiration and validation
- ✅ Role-based access control
- ✅ Login attempt tracking

## Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `400` - Bad request (includes validation errors)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not found or unauthorized access
- `429` - Too many requests / Account locked
- `500` - Server error

## Input Validation

All endpoints validate input data to ensure data integrity and security.

**Validation Rules:**

### User Registration

- `name` - Required, minimum 2 characters
- `email` - Required, must be valid email format
- `password` - Required, minimum 8 characters, must include uppercase letter and number
- `role` - Optional, must be one of: viewer, analyst, admin

### User Login

- `email` - Required, must be valid email format
- `password` - Required

### Financial Records

- `amount` - Required, must be positive number
- `type` - Required, must be either "income" or "expense"
- `category` - Required, minimum 2 characters
- `date` - Optional, must be ISO 8601 format
- `notes` - Optional, maximum 500 characters

### 2FA Operations

- `token` - Required, 6-8 characters, alphanumeric
- `userId` - Required for 2FA login, must be valid MongoDB ID
- `password` - Required for disabling 2FA

**Example Validation Error Response:**

```json
{
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters"
    }
  ]
}
```

## Requirements

- Node.js v16+
- npm v7+
- MongoDB v4.4+
- Git

## Dependencies

- **express** - Web framework
- **mongoose** - MongoDB object modeling
- **jsonwebtoken** - JWT authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation and sanitization
- **speakeasy** - TOTP/2FA generation and verification
- **qrcode** - QR code generation for 2FA setup
- **dotenv** - Environment variable management
- **cors** - Cross-Origin Resource Sharing
- **helmet** - Security headers

## Development Dependencies

- **nodemon** - Auto-reload development server

## Environment Variables

Create a `.env` file in the root directory:

```env
# Server Port
PORT=5000

# MongoDB Connection String
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/?appName=Cluster0

# JWT Secret (generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=your-long-secure-random-string-here
```

## License

ISC

## Support

For bug reports and feature requests, please create an issue on [GitHub](https://github.com/shivanshc21/Finance-Backend/issues).

## Author

Shivansh Chaurasiya

---

**Note:** This is a backend API. For the frontend, please refer to the associated frontend repository.
