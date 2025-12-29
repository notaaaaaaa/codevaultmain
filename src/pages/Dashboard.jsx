import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import {
  Search,
  LogOut,
  CheckCircle,
  Circle,
  Trophy,
  Target,
  Clock,
} from "lucide-react";
import { auth } from "../firebase/config";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const CodeVaultDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({ name: "Regular User" });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [problems, setProblems] = useState([]);
  const [topics, setTopics] = useState([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const displayName = firebaseUser.displayName || firebaseUser.email;
        setUser({ name: displayName });
      }
    });

    return () => unsubscribe();
  }, []);
  const [stats, setStats] = useState({
    problemsSolved: 0,
    totalProblems: 0,
    successRate: 0,
    currentStreak: 7,
    totalTime: "24h",
  });

  // Fetch problems from backend and set problems and topics
  const fetchProblems = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/problems?userId=${auth.currentUser?.uid}`
      );
      const data = await response.json();
      setProblems(data);

      // Calculate problem statistics from user_progress data
      const totalProblems = data.length;
      const solvedProblems = data.filter(
        (problem) => problem.status === "solved"
      ).length;
      const attemptingProblems = data.filter(
        (problem) => problem.status === "attempting"
      ).length;
      const notAttemptedProblems = data.filter(
        (problem) => problem.status === "not_attempted"
      ).length;
      const successRate =
        solvedProblems + attemptingProblems > 0
          ? Math.round(
              (solvedProblems / (solvedProblems + attemptingProblems)) * 100
            )
          : 0;

      setStats((prevStats) => ({
        ...prevStats,
        problemsSolved: solvedProblems,
        totalProblems: totalProblems,
        successRate: successRate,
      }));

      // Build topics list from problems
      const topicCounts = {};
      data.forEach((problem) => {
        const topic = problem.topic_name || "Unknown";
        topicCounts[topic] = (topicCounts[topic] || 0) + 1;
      });
      const topicsArr = Object.entries(topicCounts).map(([name, count]) => ({
        name,
        count,
        active: name === selectedTopic,
      }));
      topicsArr.unshift({
        name: "All",
        count: data.length,
        active: selectedTopic === "All",
      });
      setTopics(topicsArr);
    } catch (err) {
      console.error("Failed to fetch problems:", err);
    }
  };

  // Fetch problems when component mounts and when auth state changes
  useEffect(() => {
    if (auth.currentUser) {
      fetchProblems();
    }
  }, [auth.currentUser]);

  // Refresh data when window regains focus
  useEffect(() => {
    const onFocus = () => {
      if (auth.currentUser) {
        fetchProblems();
      }
    };

    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const handleTopicClick = (topicName) => {
    setSelectedTopic(topicName);
    setTopics(
      topics.map((topic) => ({
        ...topic,
        active: topic.name === topicName,
      }))
    );
  };

  const handleProblemClick = (problemId) => {
    navigate(`/problem/${problemId}`);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      console.log("Attempting to sign out...");
      //await signOut(auth);
      console.log("Signed out successfully");
    } catch (error) {
      console.error("Error signing out:", error);
      alert("Failed to log out. Please try again.");
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "Easy":
        return "badge bg-success";
      case "Medium":
        return "badge bg-warning text-dark";
      case "Hard":
        return "badge bg-danger";
      default:
        return "badge bg-secondary";
    }
  };

  const filteredProblems =
    selectedTopic === "All"
      ? problems
      : problems.filter(
          (problem) => (problem.topic_name || "Unknown") === selectedTopic
        );

  return (
    <>
      <style jsx>{`
        .sidebar {
          width: 250px;
          height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          background-color: #ffffff;
          border-right: 1px solid #dee2e6;
          box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
          z-index: 1000;
        }

        .main-content {
          margin-left: 250px;
          min-height: 100vh;
          background-color: #f8f9fa;
          width: calc(100% - 250px);
          position: relative;
        }

        .logo-container {
          width: 32px;
          height: 32px;
          background-color: #0d6efd;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 14px;
        }

        .topic-btn {
          width: 100%;
          border: none;
          background: none;
          padding: 8px 12px;
          border-radius: 6px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
          transition: all 0.2s;
          text-align: left;
        }

        .topic-btn:hover {
          background-color: #f8f9fa;
        }

        .topic-btn.active {
          background-color: #e7f1ff;
          color: #0d6efd;
          font-weight: 500;
        }

        .topic-count {
          font-size: 12px;
          padding: 2px 8px;
          border-radius: 12px;
          background-color: #e9ecef;
          color: #6c757d;
        }

        .topic-btn.active .topic-count {
          background-color: #cce5ff;
          color: #0d6efd;
        }

        .stats-card {
          background: white;
          border: 1px solid #dee2e6;
          border-radius: 8px;
          padding: 24px;
          box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
        }

        .stat-value {
          font-size: 2rem;
          font-weight: bold;
          margin: 8px 0;
        }

        .stat-label {
          font-size: 14px;
          color: #6c757d;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
        }

        .stat-description {
          font-size: 14px;
          color: #6c757d;
        }

        .problem-item {
          padding: 24px;
          border-bottom: 1px solid #dee2e6;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .problem-item:hover {
          background-color: #f8f9fa;
        }

        .problem-item:last-child {
          border-bottom: none;
        }

        .search-container {
          position: relative;
        }

        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #6c757d;
        }

        .search-input {
          padding-left: 40px;
        }

        .top-nav {
          background: white;
          border-bottom: 1px solid #dee2e6;
          padding: 16px 24px;
        }

        .problems-header {
          background: white;
          border-bottom: 1px solid #dee2e6;
          padding: 24px;
        }

        .problems-container {
          background: white;
          border: 1px solid #dee2e6;
          border-radius: 8px;
          box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
          overflow: hidden;
        }
      `}</style>

      <div className="d-flex">
        {/* Sidebar */}
        <div className="sidebar">
          {/* Header */}
          <div className="p-4 border-bottom">
            <div className="d-flex align-items-center mb-3">
              <div className="logo-container me-3">&lt;/&gt;</div>
              <h5 className="mb-0 fw-bold">CodeVault</h5>
            </div>
            <p className="text-muted mb-0 small">Hello, {user.name}</p>
          </div>

          {/* Topics */}
          <div className="p-4">
            <h6 className="text-dark mb-3">Topics</h6>
            <div className="d-flex flex-column gap-1">
              {topics.map((topic) => (
                <button
                  key={topic.name}
                  onClick={() => handleTopicClick(topic.name)}
                  className={`topic-btn ${topic.active ? "active" : ""}`}
                >
                  <span>{topic.name}</span>
                  <span className="topic-count">{topic.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content">
          {/* Top Navigation */}
          <div className="top-nav">
            <div className="d-flex justify-content-between align-items-center">
              <div className="search-container">
                <Search className="search-icon" size={16} />
                <input
                  type="text"
                  className="form-control search-input"
                  placeholder="Search problems..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ width: "300px" }}
                />
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-link text-decoration-none text-muted d-flex align-items-center"
              >
                <LogOut size={16} className="me-2" />
                Logout
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="p-4">
            <div className="row g-4">
              <div className="col-md-3">
                <div className="stats-card">
                  <div className="stat-label">
                    <CheckCircle size={20} color="#198754" />
                    Problems Solved
                  </div>
                  <div className="stat-value text-success">
                    {stats.problemsSolved}
                  </div>
                  <div className="stat-description">
                    out of {stats.totalProblems} problems
                  </div>
                </div>
              </div>

              <div className="col-md-3">
                <div className="stats-card">
                  <div className="stat-label">
                    <Trophy size={20} color="#ffc107" />
                    Success Rate
                  </div>
                  <div className="stat-value text-warning">
                    {stats.successRate}%
                  </div>
                  <div className="stat-description">completion rate</div>
                </div>
              </div>

              <div className="col-md-3">
                <div className="stats-card">
                  <div className="stat-label">
                    <Target size={20} color="#0d6efd" />
                    Current Streak
                  </div>
                  <div className="stat-value text-primary">
                    {stats.currentStreak}
                  </div>
                  <div className="stat-description">days in a row</div>
                </div>
              </div>

              <div className="col-md-3">
                <div className="stats-card">
                  <div className="stat-label">
                    <Clock size={20} color="#6f42c1" />
                    Total Time
                  </div>
                  <div className="stat-value" style={{ color: "#6f42c1" }}>
                    {stats.totalTime}
                  </div>
                  <div className="stat-description">coding time</div>
                </div>
              </div>
            </div>
          </div>

          {/* Problems List */}
          <div className="p-4">
            <div className="problems-container">
              <div className="problems-header">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h4 className="mb-1 fw-bold">Problems</h4>
                    <p className="text-muted mb-0 small">All problems</p>
                  </div>
                  <div className="text-muted small">
                    {filteredProblems.length} problems
                  </div>
                </div>
              </div>

              <div>
                {filteredProblems.map((problem) => (
                  <div
                    key={problem.id}
                    onClick={() => handleProblemClick(problem.id)}
                    className="problem-item"
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        <div className="me-3">
                          {problem.status === "solved" ? (
                            <CheckCircle size={20} color="#198754" />
                          ) : problem.status === "attempting" ? (
                            <Circle size={20} color="#ffc107" strokeWidth={3} />
                          ) : (
                            <Circle size={20} color="#6c757d" />
                          )}
                        </div>
                        <div>
                          <h6 className="mb-2 fw-medium">{problem.title}</h6>
                          <div className="d-flex align-items-center gap-3">
                            <span
                              className={getDifficultyColor(problem.difficulty)}
                            >
                              {problem.difficulty}
                            </span>
                            <span className="text-muted small">
                              {problem.topic_name || "Unknown"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="text-muted small">
                          {problem.acceptance} acceptance
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CodeVaultDashboard;
