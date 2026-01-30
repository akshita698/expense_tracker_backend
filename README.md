# Expense Tracker Backend

This is the backend API for the Expense Tracker application, built with Node.js, Express, and MongoDB.

## Features

- User authentication (signup, login, JWT)
- Email verification
- Password reset via email
- Protected routes
- Rate limiting
- Input validation

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or remote)
- SMTP credentials (Mailtrap recommended for development)

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and update with your configuration:
   ```bash
   cp .env.example .env
   ```
4. Update the following variables in `.env`:
   - `MONGODB_URI`: Your MongoDB connection string
   - `JWT_SECRET`: A secure secret for JWT signing
   - Email configuration (use Mailtrap for development)
   - `FRONTEND_URL`: Your frontend URL (e.g., http://localhost:3000)

## Running the Server

### Development
```bash
npm run dev
```
Starts the server in development mode with hot-reload using nodemon.

### Production
```bash
npm start
```
Starts the server in production mode.

## API Endpoints

### Authentication

- `POST /api/v1/auth/signup` - Register a new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/forgot-password` - Request password reset
- `PATCH /api/v1/auth/reset-password` - Reset password with token
- `GET /api/v1/auth/verify-email/:token` - Verify email
- `POST /api/v1/auth/resend-verification` - Resend verification email
- `PATCH /api/v1/auth/update-password` - Update password (requires authentication)

## Testing Forgot/Reset Password Flow

1. **Request Password Reset**
   ```bash
   curl -X POST http://localhost:5000/api/v1/auth/forgot-password \
     -H "Content-Type: application/json" \
     -d '{"email": "user@example.com"}'
   ```
   This will send a password reset email to the provided email address if it exists.

2. **Reset Password**
   Use the token from the email to reset the password:
   ```bash
   curl -X PATCH http://localhost:5000/api/v1/auth/reset-password \
     -H "Content-Type: application/json" \
     -d '{
       "token": "token-from-email",
       "password": "NewSecurePassword123",
       "passwordConfirm": "NewSecurePassword123"
     }'
   ```

## Frontend Integration

See [frontend-api-examples.md](frontend-api-examples.md) for JavaScript fetch examples to integrate with your frontend.

## Environment Variables

- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT signing
- `JWT_EXPIRES_IN` - JWT expiration time
- `JWT_COOKIE_EXPIRES_IN` - JWT cookie expiration in days
- `EMAIL_HOST` - SMTP server host
- `EMAIL_PORT` - SMTP server port
- `EMAIL_USER` - SMTP username
- `EMAIL_PASS` - SMTP password
- `EMAIL_FROM` - Sender email address
- `FRONTEND_URL` - Frontend URL for email links
- `RATE_LIMIT_WINDOW_MS` - Rate limiting window (ms)
- `RATE_LIMIT_MAX` - Max requests per window

## Security

- Passwords are hashed using bcrypt
- JWT tokens expire after 90 days
- Rate limiting to prevent brute force attacks
- Input validation and sanitization
- Secure HTTP headers with helmet
- CSRF protection
- XSS protection

## License

MIT
