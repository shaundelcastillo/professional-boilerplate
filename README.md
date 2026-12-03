# Professional Boilerplate API

RESTful backend API built with Node.js, TypeScript, Express, and TypeORM over MySQL, featuring JWT authentication, email verification, password reset, user management, and a user-scoped Tasks CRUD module.

## Live Demo
- **Backend API:** https://professional-boilerplate.onrender.com
- **API Base URL:** https://professional-boilerplate.onrender.com/api
- **Health Check:** https://professional-boilerplate.onrender.com/health
- **Demo Video:** https://youtu.be/3zvvoFjS12I

## Features
- JWT Authentication (`authMiddleware` + token verification)
- Email Verification & Forgot / Reset Password flows
- User CRUD Operations
- Tasks CRUD Operations (`pending` | `in_progress` | `completed`, `low` | `medium` | `high`, scoped by `userId`)
- Helmet security headers, CORS configuration, and rate limiting
- Request validation with Joi & DTOs
- Structured logging with Winston & response compression

## Tech Stack
- Node.js + TypeScript
- Express.js
- MySQL + TypeORM
- JSON Web Tokens (JWT)
- SendGrid / Nodemailer for transactional emails
- Winston for logging

## API Endpoints

### Health
- `GET /health` — Service and database connectivity check

### Authentication
- `POST /api/auth/register` — Register a new user account
- `POST /api/auth/login` — Authenticate and receive a JWT token
- `GET /api/auth/verify-email` — Verify email address via token
- `POST /api/auth/forgot-password` — Request a password reset link/token
- `POST /api/auth/reset-password` — Reset password using a valid reset token
- `GET /api/auth/me` — Retrieve authenticated current user profile

### Users (Protected)
- `GET /api/users` — Get all users
- `GET /api/users/:id` — Get user by ID
- `PUT /api/users/:id` — Update user
- `DELETE /api/users/:id` — Delete user

### Tasks (Protected)
- `GET /api/tasks` — List authenticated user's tasks (supports optional `?status=` filter)
- `GET /api/tasks/:id` — Get a single task owned by the authenticated user
- `POST /api/tasks` — Create a new task (`title`, `description`, `status`, `priority`)
- `PUT /api/tasks/:id` — Update an existing task owned by the authenticated user
- `DELETE /api/tasks/:id` — Delete a task owned by the authenticated user

## Setup Instructions
1. Clone the repository:
   
   git clone https://github.com/shaundelcastillo/professional-boilerplate.git
   cd professional-boilerplate
  
2. Install dependencies:
   
   npm install
  
3. Create your `.env` file from `.env.example` and configure database, JWT, frontend URL, and email variables.
4. Run database migrations:
   
   npm run migration:run
   
5. Start the development server (or build and run production mode):
   
   npm run dev
   
   
   npm run build
   npm start
   

## Environment Variables
See `.env.example` for all required variables (`NODE_ENV`, `PORT`, `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`, `DB_SSL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL`, and email credentials).

## Deployment
- **Backend:** Deployed on Render (`https://professional-boilerplate.onrender.com`)
- **Database:** MySQL (`u875409848_castillo`) on Hostinger managed via TypeORM migrations
- **Email Service:** SendGrid