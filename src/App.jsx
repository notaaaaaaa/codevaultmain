import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import CodeVaultAuth from "./pages/Login";
import CodeVaultDashboard from "./pages/Dashboard";
import ProblemSolver from "./pages/problemsolver";
import "bootstrap/dist/css/bootstrap.min.css";
import { useState, useEffect } from "react";
import { auth } from "./firebase/config";
import { onAuthStateChanged } from "firebase/auth";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true); // For initial auth state check

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user); // true if user exists
      setLoading(false); // done checking
    });

    return () => unsubscribe(); // cleanup listener
  }, []);

  if (loading) return <div>Loading...</div>; // or a spinner

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <CodeVaultAuth />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              <CodeVaultDashboard />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/problem/:id"
          element={
            isAuthenticated ? <ProblemSolver /> : <Navigate to="/" replace />
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
