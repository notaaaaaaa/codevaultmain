import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { auth } from "../firebase/config";
import CodeEditor from "./codeeditor.jsx";

const ProblemSolver = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [testResults, setTestResults] = useState([]);
  const [codeLoading, setCodeLoading] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        setUser({ name: firebaseUser.displayName || firebaseUser.email });
      } else {
        navigate("/");
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `http://localhost:5000/api/problems/${id}`
        );
        if (!response.ok) throw new Error("Problem not found");
        const data = await response.json();
        setProblem(data);

        // Set the starter code based on the problem
        let starterCode = data.starter_code || "";

        // If starter code is just a comment, add appropriate template based on problem title
        if (starterCode.trim() === "// Write your code here") {
          switch (data.title) {
            case "Two Sum":
              starterCode = `from typing import List

class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # Write your code here
        return []`;
              break;
            case "Valid Parentheses":
              starterCode = `class Solution:
    def isValid(self, s: str) -> bool:
        # Write your code here
        return False`;
              break;
            case "Merge Intervals":
              starterCode = `from typing import List

class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        # Write your code here
        return []`;
              break;
            case "Binary Tree Level Order Traversal":
              starterCode = `from typing import List, Optional

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        # Write your code here
        return []`;
              break;
            case "Longest Substring Without Repeating Characters":
              starterCode = `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        # Write your code here
        return 0`;
              break;
            default:
              starterCode = `# Write your solution here`;
          }
        }

        setCode(starterCode);
      } catch (err) {
        setProblem(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
  }, [id]);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "Easy":
        return "bg-success bg-opacity-10 text-success border-success";
      case "Medium":
        return "bg-warning bg-opacity-10 text-warning border-warning";
      case "Hard":
        return "bg-danger bg-opacity-10 text-danger border-danger";
      default:
        return "bg-secondary bg-opacity-10 text-secondary border-secondary";
    }
  };

  const runCode = async () => {
    setCodeLoading(true);
    setOutput("");
    setTestResults([]);
    try {
      const response = await fetch(
        "http://localhost:5000/api/problems/execute",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: code,
            problemId: id,
          }),
        }
      );
      const data = await response.json();

      if (data.error) {
        setOutput(data.error);
        return;
      }

      // Show only the first test case result for "Run Code"
      if (data.results && data.results.length > 0) {
        const result = data.results[0];
        setOutput(result.error || JSON.stringify(result.output, null, 2));
        setTestResults([
          {
            index: result.index,
            input: JSON.stringify(result.input, null, 2),
            expected: JSON.stringify(result.expected, null, 2),
            actual: JSON.stringify(result.output, null, 2),
            passed: result.passed,
            runtime: result.runtime,
          },
        ]);
      }
    } catch (error) {
      setOutput("Error: " + error.message);
    } finally {
      setCodeLoading(false);
    }
  };

  const submitCode = async () => {
    setCodeLoading(true);
    setOutput("");
    setTestResults([]);
    setSubmissionStatus(null);
    try {
      const response = await fetch(
        "http://localhost:5000/api/problems/execute",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: code,
            problemId: id,
          }),
        }
      );
      const data = await response.json();

      if (data.error) {
        setOutput(data.error);
        setSubmissionStatus("error");
        return;
      }

      // Process all test results for "Submit"
      if (data.results) {
        const results = data.results.map((result) => ({
          index: result.index + 1,
          input: result.hidden
            ? "Hidden"
            : JSON.stringify(result.input, null, 2),
          expected: result.hidden
            ? "Hidden"
            : JSON.stringify(result.expected, null, 2),
          actual: result.hidden
            ? "Hidden"
            : JSON.stringify(result.output, null, 2),
          passed: result.passed,
          runtime: result.runtime,
          error: result.error,
        }));

        setTestResults(results);

        // Calculate overall status
        const totalTests = results.length;
        const passedTests = results.filter((r) => r.passed).length;
        const allTestsPassed = passedTests === totalTests;

        setSubmissionStatus(allTestsPassed ? "success" : "fail");
        setOutput(`Passed ${passedTests} out of ${totalTests} test cases`);

        // Update the user's progress for this problem
        try {
          await fetch(`http://localhost:5000/api/problems/${id}/status`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              status: allTestsPassed ? "solved" : "attempting",
              userId: auth.currentUser?.uid, // Use Firebase auth current user ID
            }),
          });
        } catch (updateError) {
          console.error("Error updating problem status:", updateError);
        }
      }
    } catch (error) {
      setOutput("Error: " + error.message);
      setSubmissionStatus("error");
    } finally {
      setCodeLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-5">Loading problem...</div>;
  }
  if (!problem) {
    return (
      <div className="text-center py-5 text-danger">Problem not found.</div>
    );
  }

  return (
    <div className="min-vh-100 bg-light">
      {/* Header */}
      <header className="bg-white shadow-sm border-bottom">
        <div className="container-fluid">
          <div className="d-flex align-items-center justify-content-between py-3">
            <div className="d-flex align-items-center gap-3">
              <button
                onClick={() => navigate("/dashboard")}
                className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
              >
                <span className="d-inline-block">←</span>
                Back to Problems
              </button>
              <div className="d-flex align-items-center gap-2">
                <h1 className="h5 mb-0">{problem.title}</h1>
                <span
                  className={`badge rounded-pill ${getDifficultyColor(
                    problem.difficulty
                  )}`}
                >
                  {problem.difficulty}
                </span>
                <span className="badge rounded-pill bg-outline-secondary">
                  {problem.topic_name || "Unknown"}
                </span>
              </div>
            </div>
            <small className="text-muted">Logged in as {user?.name}</small>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container-fluid py-4">
        <div className="row g-4">
          {/* Left Side: Problem Description */}
          <div className="col-12 col-lg-6">
            <div className="card h-100">
              <div className="card-header d-flex align-items-center gap-2">
                <strong>📝 Problem Description</strong>
              </div>
              <div
                className="card-body overflow-auto"
                style={{ maxHeight: "calc(100vh - 220px)" }}
              >
                <div
                  dangerouslySetInnerHTML={{
                    __html: (problem.description || "").replace(/\n/g, "<br>"),
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right Side: Code Editor & Results */}
          <div className="col-12 col-lg-6">
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="card-title mb-0">Code Editor</h5>
                <small className="text-muted">
                  Write your Python solution below
                </small>
              </div>
              <div className="card-body">
                <CodeEditor
                  value={code}
                  onChange={setCode}
                  language="python"
                  height="300px"
                />
              </div>
            </div>

            <div className="d-flex gap-2 mb-4">
              <button
                onClick={runCode}
                disabled={codeLoading}
                className="btn btn-success d-flex align-items-center gap-2"
              >
                <span>▶️</span>
                {codeLoading ? "Running..." : "Run Code"}
              </button>
              <button
                onClick={submitCode}
                disabled={codeLoading}
                className="btn btn-primary d-flex align-items-center gap-2"
              >
                <span>📤</span>
                {codeLoading ? "Submitting..." : "Submit"}
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <h5 className="card-title mb-0">Test Results</h5>
              </div>
              {submissionStatus && (
                <div
                  className={`alert m-3 ${
                    submissionStatus === "success"
                      ? "alert-success"
                      : submissionStatus === "fail"
                      ? "alert-danger"
                      : "alert-warning"
                  }`}
                  role="alert"
                >
                  {submissionStatus === "success" && (
                    <div className="d-flex align-items-center">
                      <strong className="me-2">
                        ✅ All Test Cases Passed!
                      </strong>
                      Great job! Your solution works correctly.
                    </div>
                  )}
                  {submissionStatus === "fail" && (
                    <div className="d-flex align-items-center">
                      <strong className="me-2">❌ Some Tests Failed</strong>
                      Review the test results below and try again.
                    </div>
                  )}
                  {submissionStatus === "error" && (
                    <div className="d-flex align-items-center">
                      <strong className="me-2">⚠️ Execution Error</strong>
                      Check the error message below.
                    </div>
                  )}
                </div>
              )}
              <div className="card-body">
                <ul className="nav nav-tabs" id="testTab" role="tablist">
                  <li className="nav-item" role="presentation">
                    <button
                      className="nav-link active"
                      data-bs-toggle="tab"
                      data-bs-target="#output"
                      type="button"
                    >
                      Output
                    </button>
                  </li>
                  <li className="nav-item" role="presentation">
                    <button
                      className="nav-link"
                      data-bs-toggle="tab"
                      data-bs-target="#tests"
                      type="button"
                    >
                      Test Cases
                    </button>
                  </li>
                </ul>
                <div className="tab-content mt-3">
                  <div className="tab-pane fade show active" id="output">
                    <div
                      className="bg-dark text-light p-3 rounded"
                      style={{ minHeight: "120px" }}
                    >
                      <pre className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                        {output || "Run your code to see the output..."}
                      </pre>
                    </div>
                  </div>
                  <div className="tab-pane fade" id="tests">
                    <div
                      className="overflow-auto"
                      style={{ maxHeight: "250px" }}
                    >
                      {testResults.length > 0 ? (
                        testResults.map((result) => (
                          <div
                            key={result.index}
                            className="border rounded p-3 mb-2"
                          >
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <strong>Test Case {result.index}</strong>
                              <div className="d-flex align-items-center gap-2">
                                {result.passed ? (
                                  <span className="text-success">✅</span>
                                ) : (
                                  <span className="text-danger">❌</span>
                                )}
                                <small className="text-muted">
                                  <span>⏱️</span> {result.runtime?.toFixed(0)}ms
                                </small>
                              </div>
                            </div>
                            <small>
                              <div>
                                <strong>Input:</strong> {result.input}
                              </div>
                              <div>
                                <strong>Expected:</strong> {result.expected}
                              </div>
                              <div>
                                <strong>Output:</strong> {result.actual}
                              </div>
                            </small>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-muted py-4">
                          <p className="mb-0">
                            No test results yet. Run your code to see results.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProblemSolver;
