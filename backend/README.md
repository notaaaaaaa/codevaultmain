# CodeVault Backend

Backend API server for CodeVault - a coding platform with real-time code execution capabilities.

## 🛠️ Tech Stack

- **Node.js** - Runtime environment
- **Express** 5.1.0 - Web framework
- **PostgreSQL** - Database for storing problems, test cases, and user data
- **Docker/Dockerode** - Code execution in isolated containers
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## 📁 Project Structure

```
backend/
├── server.js              # Main Express server
├── db/
│   └── index.js          # Database connection and queries
├── routes/
│   ├── problems.js       # Problem CRUD operations
│   ├── topics.js         # Topic management
│   └── user.js           # User-related endpoints
├── docker/
│   ├── Dockerfile.runner # Docker image for code execution
│   └── runner.py         # Python script for running user code
└── scripts/
    └── add-test-cases.js # Script to populate test cases
```

## 🚀 API Endpoints

### Problems

- `GET /api/problems` - Get all problems
- `GET /api/problems/:id` - Get specific problem
- `POST /api/problems` - Create new problem
- `PUT /api/problems/:id` - Update problem
- `DELETE /api/problems/:id` - Delete problem

### Topics

- `GET /api/topics` - Get all topics
- `POST /api/topics` - Create new topic

### User

- `POST /api/user/submit` - Submit code for execution
- `GET /api/user/submissions/:userId` - Get user submissions

## ⚙️ Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Create a `.env` file:

   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/codevault
   PORT=3000
   NODE_ENV=development
   ```

3. **Set up PostgreSQL database**

   Create the necessary tables for problems, topics, test cases, and submissions.

4. **Build Docker image for code execution**

   ```bash
   cd docker
   docker build -f Dockerfile.runner -t code-runner .
   ```

5. **Start the server**
   ```bash
   npm start
   ```

## 🐳 Docker Code Execution

The backend uses Docker containers to execute user-submitted code in an isolated environment:

- Each code submission runs in a separate container
- Timeout limits prevent infinite loops
- Resource limits ensure fair usage
- Supports multiple programming languages

## 🔒 Security Features

- Isolated code execution in Docker containers
- Input validation and sanitization
- CORS configuration for frontend access
- Environment variable protection

## 📝 Database Schema

The database includes tables for:

- **problems** - Coding problem details
- **topics** - Problem categorization
- **test_cases** - Input/output test cases
- **submissions** - User code submissions and results

## 🤝 Contributing

When contributing to the backend:

1. Follow the existing code structure
2. Add appropriate error handling
3. Update API documentation
4. Test endpoints before committing

## 📄 License

ISC License
