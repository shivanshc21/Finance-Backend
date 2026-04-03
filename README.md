# Finance Backend

A secure, role-based backend application for financial management built with Node.js, Express, and MongoDB.

## Features

- **User Authentication** - Secure JWT-based authentication with bcryptjs password hashing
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
│   ├── authController.js      # User registration and login
│   ├── recordController.js    # Record CRUD operations
│   └── dashboardController.js # Dashboard summary
├── middlewares/
│   ├── authMiddleware.js      # JWT verification
│   └── roleMiddleware.js      # Role-based authorization
├── models/
│   ├── userModel.js      # User schema
│   └── recordModel.js    # Financial record schema
├── routes/
│   ├── authRoutes.js     # Authentication endpoints
│   └── recordRoutes.js   # Record management endpoints
└── services/             # Business logic layer (for future use)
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

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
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

- ✅ JWT-based authentication
- ✅ Password hashing with bcryptjs (10 salt rounds)
- ✅ CORS protection
- ✅ Security headers (Helmet)
- ✅ Record ownership validation
- ✅ Token expiration and validation
- ✅ Role-based access control

## Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `400` - Bad request
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not found or unauthorized access
- `500` - Server error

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
