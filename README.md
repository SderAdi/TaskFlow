# TaskFlow – Task Management Application

TaskFlow is a full-stack task management application built with the MERN stack. It allows users to register, log in securely, and manage their personal tasks through authenticated REST APIs.

## Features

- User Registration and Login
- JWT-Based Authentication
- Protected Routes using Express Middleware
- Create, Read, Update and Delete Tasks (CRUD)
- MongoDB Database Integration
- RESTful API Architecture

## Tech Stack

| Technology | Purpose |
|---|---|
| html, css, js| Frontend |
| Node.js | Backend Runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database Modeling |
| JWT | Authentication |

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│
├── .gitignore
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/SderAdi/TaskFlow.git
cd TaskFlow
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 4. Start the backend

```bash
npm run dev
```

### 5. Run the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## Authentication

TaskFlow uses JSON Web Tokens (JWT) to authenticate users and protect private API routes.

## Future Improvements

- Task filtering and sorting
- Task priority and deadlines
- Responsive UI improvements
- Live deployment

## Author

**Aditya Sharma**

GitHub: https://github.com/SderAdi
