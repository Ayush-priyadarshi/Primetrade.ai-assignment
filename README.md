# PrimeTrade Backend Developer Intern Assignment

This project is a complete full-stack submission for the Backend Developer Intern assignment. It includes:

- A secure REST API with JWT authentication and role-based access control
- A task management CRUD module as the secondary entity
- API versioning with `/api/v1`
- Swagger API documentation and a Postman collection
- A basic React frontend to register, log in, access a protected dashboard, and perform CRUD operations
- A short scalability note for future growth

## Tech Stack

- Backend: Node.js, Express.js, MongoDB, Mongoose, JWT, Zod, Swagger
- Frontend: React.js, Vite, plain CSS
- Auth: bcrypt password hashing + bearer token authentication

## Project Structure

```text
.
|-- backend
|   |-- src
|   |   |-- config
|   |   |-- constants
|   |   |-- docs
|   |   |-- middlewares
|   |   |-- modules
|   |   |-- routes
|   |   |-- scripts
|   |   `-- utils
|   `-- postman_collection.json
|-- frontend
|   `-- src
`-- README.md
```

## Features Implemented

### Backend

- User registration and login
- Password hashing with `bcryptjs`
- JWT-based authentication
- Role-based access control with `user` and `admin`
- Task CRUD APIs
- Centralized validation and error handling
- MongoDB schema design using Mongoose
- API docs with Swagger and Postman
- Rate limiting, Helmet, CORS, and request sanitization

### Frontend

- Register and login forms
- JWT-based protected dashboard
- Task creation, listing, update, and deletion
- API response messages for success and error states
- Responsive UI for desktop and mobile

## API Endpoints

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

### Tasks

- `GET /api/v1/tasks`
- `POST /api/v1/tasks`
- `GET /api/v1/tasks/:taskId`
- `PATCH /api/v1/tasks/:taskId`
- `DELETE /api/v1/tasks/:taskId`
- `GET /api/v1/tasks/admin/all` for admins only

## Local Setup

### 1. Install dependencies

```powershell
npm.cmd install
```

### 2. Configure environment variables

Copy the example files:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Update values as needed, especially:

- `MONGODB_URI`
- `JWT_SECRET`
- `CLIENT_URL`
- `VITE_API_BASE_URL`

### 3. Start MongoDB

Run a local MongoDB instance, or point `MONGODB_URI` to MongoDB Atlas.

### 4. Seed an admin user

```powershell
npm.cmd run seed:admin --workspace backend
```

### 5. Run the backend

```powershell
npm.cmd run dev --workspace backend
```

Server runs on `http://localhost:5000`

Swagger docs: `http://localhost:5000/api-docs`

### 6. Run the frontend

In a second terminal:

```powershell
npm.cmd run dev --workspace frontend
```

Frontend runs on `http://localhost:5173`

## Security Practices

- Passwords are hashed before storage
- JWTs are required for protected routes
- Public registration is restricted to the `user` role only
- RBAC prevents unauthorized access
- Zod validates request bodies, params, and query strings
- Mongo sanitization helps block NoSQL operator injection
- Helmet secures common HTTP headers
- Rate limiting reduces brute-force risk

## Database Schema

### User

- `name`
- `email` unique
- `password`
- `role`
- timestamps

### Task

- `title`
- `description`
- `status`
- `priority`
- `dueDate`
- `owner` reference to user
- timestamps

## Scalability Note

This monolithic API is intentionally structured for scale:

- Feature modules isolate auth, users, and tasks so new modules can be added without refactoring the core
- API versioning with `/api/v1` allows future backward-compatible releases
- RBAC is middleware-driven, which makes expanding permission rules straightforward
- MongoDB indexes support efficient filtering by owner and status
- The next steps for production would be Redis caching, structured logging, Docker, CI/CD, and horizontal scaling behind a load balancer
- The architecture can later be split into microservices such as auth-service, task-service, and notification-service if traffic or team size grows

## Submission Checklist

- Backend with authentication and CRUD
- Role-based authorization
- Basic frontend connected to the API
- Swagger documentation
- Postman collection
- README with setup and scaling explanation
