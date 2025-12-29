import React, { useState } from "react";
import { auth } from "../firebase/config";
import {
  signInWithPopup,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";

const CodeVaultAuth = ({ onLoginSuccess }) => {
  const [isSignIn, setIsSignIn] = useState(true);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAuthSuccess = () => {
    onLoginSuccess();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignIn) {
        const userCredential = await signInWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );
        const user = userCredential.user;
        await upsertUserToBackend(
          user.uid,
          user.email,
          user.displayName || formData.fullName || user.email.split("@")[0]
        );
      } else {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );
        const user = userCredential.user;
        await upsertUserToBackend(
          user.uid,
          user.email,
          formData.fullName || user.email.split("@")[0]
        );
      }
      handleAuthSuccess();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      await upsertUserToBackend(
        user.uid,
        user.email,
        user.displayName || user.email.split("@")[0]
      );
      handleAuthSuccess();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleForm = () => {
    setIsSignIn(!isSignIn);
    setFormData({ fullName: "", email: "", password: "" });
  };

  async function upsertUserToBackend(uid, email, username, role = "user") {
    try {
      await fetch("http://localhost:5000/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: uid, email, username, role }),
      });
    } catch (err) {
      console.error("Failed to upsert user to backend:", err);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f8f9fa",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      <div style={{ width: "100%", maxWidth: "500px", padding: "0 20px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              backgroundColor: "#4f46e5",
              marginBottom: "1rem",
            }}
          >
            <span
              style={{ color: "white", fontSize: "24px", fontWeight: "bold" }}
            >
              {"<>"}
            </span>
          </div>
          <h2
            style={{
              fontWeight: "bold",
              marginBottom: "0.5rem",
              color: "#1f2937",
              fontSize: "2rem",
            }}
          >
            CodeVault
          </h2>
          <p style={{ color: "#6b7280", margin: 0 }}>
            Master coding challenges and boost your skills
          </p>
        </div>

        {/* Auth Card */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "12px",
            boxShadow:
              "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
            padding: "2rem",
          }}
        >
          <h3
            style={{
              textAlign: "center",
              fontWeight: "bold",
              marginBottom: "0.5rem",
              color: "#1f2937",
            }}
          >
            Welcome Back
          </h3>
          <p
            style={{
              textAlign: "center",
              color: "#6b7280",
              marginBottom: "2rem",
            }}
          >
            Sign in to your account or create a new one
          </p>

          {/* Toggle Buttons */}
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2rem" }}>
            <button
              onClick={() => setIsSignIn(true)}
              style={{
                flex: 1,
                padding: "0.75rem 1rem",
                backgroundColor: isSignIn ? "#f3f4f6" : "transparent",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                color: "#374151",
                cursor: "pointer",
                fontWeight: "500",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
              }}
            >
              → Sign In
            </button>
            <button
              onClick={() => setIsSignIn(false)}
              style={{
                flex: 1,
                padding: "0.75rem 1rem",
                backgroundColor: !isSignIn ? "#f3f4f6" : "transparent",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                color: "#374151",
                cursor: "pointer",
                fontWeight: "500",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
              }}
            >
              👤 Sign Up
            </button>
          </div>

          {/* Form Fields */}
          <div>
            {!isSignIn && (
              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    fontWeight: "500",
                    color: "#374151",
                    marginBottom: "0.5rem",
                  }}
                >
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    boxSizing: "border-box",
                    outline: "none",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#4f46e5";
                    e.target.style.boxShadow =
                      "0 0 0 3px rgba(79, 70, 229, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#d1d5db";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>
            )}

            <div style={{ marginBottom: "1.5rem" }}>
              <label
                style={{
                  display: "block",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "0.5rem",
                }}
              >
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "14px",
                  boxSizing: "border-box",
                  outline: "none",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#4f46e5";
                  e.target.style.boxShadow = "0 0 0 3px rgba(79, 70, 229, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#d1d5db";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <label
                style={{
                  display: "block",
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: "0.5rem",
                }}
              >
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder={
                  isSignIn ? "Enter your password" : "Create a password"
                }
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "14px",
                  boxSizing: "border-box",
                  outline: "none",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#4f46e5";
                  e.target.style.boxShadow = "0 0 0 3px rgba(79, 70, 229, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#d1d5db";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div
                style={{
                  backgroundColor: "#fee2e2",
                  color: "#dc2626",
                  padding: "0.75rem",
                  borderRadius: "8px",
                  marginBottom: "1rem",
                  fontSize: "14px",
                }}
              >
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                width: "100%",
                padding: "0.75rem",
                backgroundColor: loading
                  ? "#9ca3af"
                  : isSignIn
                  ? "#4f46e5"
                  : "#10b981",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "16px",
                fontWeight: "500",
                cursor: loading ? "not-allowed" : "pointer",
                marginBottom: "2rem",
              }}
              onMouseOver={(e) => {
                if (!loading) e.target.style.opacity = "0.9";
              }}
              onMouseOut={(e) => {
                if (!loading) e.target.style.opacity = "1";
              }}
            >
              {loading
                ? "Processing..."
                : isSignIn
                ? "Sign In"
                : "Create Account"}
            </button>

            {/* Divider */}
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
              <span style={{ color: "#6b7280", fontSize: "14px" }}>
                OR CONTINUE WITH
              </span>
            </div>

            {/* Google Button */}
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              style={{
                width: "100%",
                padding: "0.75rem",
                backgroundColor: "white",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                color: "#374151",
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.75rem",
                fontSize: "14px",
              }}
              onMouseOver={(e) => {
                if (!loading) e.target.style.backgroundColor = "#f8f9fa";
              }}
              onMouseOut={(e) => {
                if (!loading) e.target.style.backgroundColor = "white";
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path
                  fill="#4285f4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34a853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#fbbc05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#ea4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeVaultAuth;
