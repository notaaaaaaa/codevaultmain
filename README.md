# CodeVault

A full-stack coding platform built with React, Vite, and Node.js that allows users to solve programming problems in an interactive code editor with real-time code execution.

## 🚀 Features

- **User Authentication**: Secure login/signup using Firebase Authentication
- **Interactive Code Editor**: Monaco Editor integration for a VS Code-like experience
- **Problem Dashboard**: Browse and solve coding problems organized by topics
- **Real-time Code Execution**: Execute code in isolated Docker containers
- **Multiple Language Support**: Support for various programming languages
- **Problem Management**: Create and manage coding problems with test cases
- **Responsive Design**: Modern UI built with React and Bootstrap

## 🛠️ Tech Stack

### Frontend

- **React** 19.1.0 - UI library
- **Vite** 7.0.0 - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Monaco Editor** - Code editor
- **Bootstrap** 5.3.7 - UI framework
- **Lucide React** - Icon library
- **Firebase** - Authentication

### Backend

- **Node.js** - Runtime environment
- **Express** 5.1.0 - Web framework
- **PostgreSQL** - Database
- **Docker** - Code execution environment
- **Dockerode** - Docker API client

## 📁 Project Structure

```
ownApp7/
├── src/                    # Frontend source code
│   ├── pages/             # React pages/components
│   │   ├── Login.jsx      # Authentication page
│   │   ├── Dashboard.jsx  # Main dashboard
│   │   └── problemsolver.jsx  # Code editor page
│   ├── firebase/          # Firebase configuration
│   └── assets/            # Static assets
├── backend/               # Backend server
│   ├── server.js          # Express server
│   ├── db/                # Database configuration
│   ├── routes/            # API routes
│   │   ├── problems.js    # Problem endpoints
│   │   ├── topics.js      # Topic endpoints
│   │   └── user.js        # User endpoints
│   ├── docker/            # Docker configuration
│   └── scripts/           # Utility scripts
└── public/                # Public assets
```

## 🚦 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- Docker (for code execution)
- Firebase account

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/notaaaaaaa/codevaultmain.git
   cd codevaultmain
   ```

2. **Install frontend dependencies**

   ```bash
   npm install
   ```

3. **Install backend dependencies**

   ```bash
   cd backend
   npm install
   cd ..
   ```

4. **Configure environment variables**

   Create a `.env` file in the root directory with your Firebase configuration:

   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

   Create a `.env` file in the backend directory:

   ```env
   DATABASE_URL=your_postgresql_connection_string
   PORT=3000
   ```

5. **Set up the database**

   Run database migrations and setup scripts as needed.

### Running the Application

1. **Start the backend server**

   ```bash
   cd backend
   npm start
   ```

2. **Start the frontend development server**

   ```bash
   npm run dev
   ```

3. The application will be available at `http://localhost:5173`

## 📝 Available Scripts

### Frontend

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Backend

- `npm start` - Start the server

## 🔒 Security

- Firebase Authentication for secure user management
- Docker containers for isolated code execution
- Environment variables for sensitive configuration

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📄 License

This project is open source and available under the ISC License.

## 👨‍💻 Author

Built with ❤️ by the CodeVault team
