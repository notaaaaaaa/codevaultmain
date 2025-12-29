const express = require("express");
const router = express.Router();
const db = require("../db");
const { exec, execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

function toDockerPath(winPath) {
  // Only convert if on Windows
  if (process.platform === "win32") {
    return winPath.replace(/\\/g, "/").replace(/^([A-Za-z]):/, (match, p1) => `/${p1.toLowerCase()}`);
  }
  return winPath;
}

// Get all problems with topic name and user progress
router.get("/", async (req, res) => {
  const userId = req.query.userId;
  
  try {
    const result = await db.query(
      `SELECT 
         p.*,
         t.name AS topic_name,
         CASE 
           WHEN up.solved IS NULL THEN 'not_attempted'
           WHEN up.solved THEN 'solved'
           ELSE 'attempting'
         END as status,
         up.last_solved_at
       FROM problems p
       LEFT JOIN topics t ON p.topic_id = t.id
       LEFT JOIN user_progress up ON p.id = up.problem_id AND up.user_id = $1
       ORDER BY p.id ASC`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching problems:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Add a new problem (create topic if needed)
router.post("/", async (req, res) => {
  const { title, description, difficulty, starter_code, topic_name } = req.body;
  if (!title || !description || !difficulty || !starter_code || !topic_name) {
    return res.status(400).json({ error: "All fields are required" });
  }
  try {
    // Check if topic exists
    let topicResult = await db.query(
      "SELECT id FROM topics WHERE name = $1",
      [topic_name]
    );
    let topic_id;
    if (topicResult.rows.length === 0) {
      // Create topic if not exists
      const insertTopic = await db.query(
        "INSERT INTO topics (name) VALUES ($1) RETURNING id",
        [topic_name]
      );
      topic_id = insertTopic.rows[0].id;
    } else {
      topic_id = topicResult.rows[0].id;
    }
    // Insert problem
    const problemResult = await db.query(
      `INSERT INTO problems (title, description, difficulty, starter_code, topic_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [title, description, difficulty, starter_code, topic_id]
    );
    res.status(201).json(problemResult.rows[0]);
  } catch (err) {
    console.error("Error adding problem:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get a single problem by id
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      `SELECT problems.*, topics.name AS topic_name
       FROM problems
       LEFT JOIN topics ON problems.topic_id = topics.id
       WHERE problems.id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Problem not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching problem by id:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Execute Python code
router.post("/execute", async (req, res) => {
  console.log("Received execute request");
  const { code, problemId } = req.body;
  
  if (!code) {
    return res.status(400).json({ error: "Code is required" });
  }

  if (!problemId) {
    return res.status(400).json({ error: "Problem ID is required" });
  }

  try {
    // First, check if Docker is available
    try {
      console.log("Checking Docker...");
      execSync("docker --version");
      console.log("Docker is available");
    } catch (error) {
      console.error("Docker check failed:", error);
      return res.status(500).json({ 
        error: "Docker is not available. Please make sure Docker Desktop is running." 
      });
    }

    // Fetch test cases from database
    const testCasesResult = await db.query(
      `SELECT * FROM test_cases WHERE problem_id = $1 ORDER BY order_index ASC`,
      [problemId]
    );
    const testCases = testCasesResult.rows;

    if (testCases.length === 0) {
      return res.status(404).json({ error: "No test cases found for this problem" });
    }

    // Create a temporary Python file
    const tempDir = path.join(os.tmpdir(), 'codevault');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    const pythonFile = path.join(tempDir, `code_${Date.now()}.py`);
    
    // Create the runner script that includes the user's code and test execution
    const runnerScript = `
import json
import sys
from typing import List

${code}

def run_test_case(test_input, expected_output, problem_id):
    try:
        solution = Solution()
        start_time = __import__('time').time()
        
        if problem_id == 1:  # Two Sum
            nums = test_input["nums"]
            target = test_input["target"]
            result = solution.twoSum(nums, target)
            # Convert result to sorted string for comparison
            result_str = json.dumps(sorted(result))
            expected_str = json.dumps(sorted(expected_output))
        
        elif problem_id == 2:  # Valid Parentheses
            s = test_input["s"]
            result = solution.isValid(s)
            result_str = json.dumps(result)
            expected_str = json.dumps(expected_output)
        
        elif problem_id == 3:  # Merge Intervals
            intervals = test_input["intervals"]
            result = solution.merge(intervals)
            result_str = json.dumps(sorted(result))
            expected_str = json.dumps(sorted(expected_output))
        
        elif problem_id == 4:  # Binary Tree Level Order Traversal
            # Convert input array to TreeNode
            def arrayToTree(arr, i=0):
                if i >= len(arr) or arr[i] is None:
                    return None
                root = TreeNode(arr[i])
                root.left = arrayToTree(arr, 2*i + 1)
                root.right = arrayToTree(arr, 2*i + 2)
                return root
                
            root_arr = test_input["root"]
            root = arrayToTree(root_arr) if root_arr else None
            result = solution.levelOrder(root)
            result_str = json.dumps(result)
            expected_str = json.dumps(expected_output)
        
        elif problem_id == 5:  # Longest Substring Without Repeating Characters
            s = test_input["s"]
            result = solution.lengthOfLongestSubstring(s)
            result_str = json.dumps(result)
            expected_str = json.dumps(expected_output)
        
        else:
            raise ValueError(f"Unknown problem ID: {problem_id}")
            
        end_time = __import__('time').time()
        runtime = (end_time - start_time) * 1000  # Convert to milliseconds
        
        return {
            "passed": result_str == expected_str,
            "output": result,
            "runtime": runtime
        }
    except Exception as e:
        return {
            "passed": False,
            "error": str(e),
            "runtime": 0
        }

# Run all test cases
results = []
test_cases_json = '''${JSON.stringify(testCases)}'''
problem_id = ${problemId}  # Get problem ID from the request
test_cases = json.loads(test_cases_json)

for test_case in test_cases:
    input_data = test_case["input"]
    expected = test_case["expected_output"]
    result = run_test_case(input_data, expected, problem_id)
    
    results.append({
        "index": test_case["order_index"],
        "passed": result.get("passed", False),
        "runtime": result.get("runtime", 0),
        "error": result.get("error", None),
        "output": result.get("output", None),
        "input": input_data,
        "expected": expected,
        "hidden": test_case["is_hidden"]
    })

print(json.dumps({"results": results}))
`;

    // Write the runner script to the file
    fs.writeFileSync(pythonFile, runnerScript);
    
    // Convert Windows path to Docker path
    const dockerPath = pythonFile.replace(/\\/g, '/').replace(/^([A-Za-z]):/, (_, drive) => `/${drive.toLowerCase()}`);
    
    // Run the Python file in Docker
    const dockerCmd = `"${process.platform === 'win32' ? 'C:\\Program Files\\Docker\\Docker\\resources\\bin\\docker.exe' : 'docker'}" run --rm -v "${dockerPath}:/app/code.py" python:3.11-slim python /app/code.py`;

    exec(dockerCmd, { 
      timeout: 10000, // Increased timeout to 10 seconds for multiple test cases
      windowsHide: true,
      shell: true
    }, (error, stdout, stderr) => {
      // Clean up the temporary file
      try {
        fs.unlinkSync(pythonFile);
      } catch (cleanupError) {
        console.error('Error cleaning up file:', cleanupError);
      }

      if (error && error.killed) {
        return res.status(200).json({ 
          error: "Execution timed out after 10 seconds"
        });
      }

      if (stderr) {
        return res.status(200).json({
          error: stderr
        });
      }

      try {
        const results = JSON.parse(stdout);
        res.status(200).json(results);
      } catch (parseError) {
        res.status(500).json({ 
          error: "Failed to parse execution results"
        });
      }
    });
  } catch (err) {
    console.error('Unexpected error:', err);
    res.status(500).json({ 
      error: `Server error: ${err.message}` 
    });
  }
});

// Get test cases for a problem
router.get("/:id/test-cases", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      `SELECT * FROM test_cases 
       WHERE problem_id = $1 
       ORDER BY order_index ASC`,
      [id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching test cases:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Add test cases for a problem
router.post("/:id/test-cases", async (req, res) => {
  const { id } = req.params;
  const testCases = req.body;

  console.log('Received request for problem ID:', id);
  console.log('Test cases:', JSON.stringify(testCases, null, 2));

  if (!Array.isArray(testCases)) {
    console.log('Error: Test cases is not an array');
    return res.status(400).json({ error: "Test cases must be an array" });
  }

  try {
    // First verify that the problem exists
    console.log('Checking if problem exists...');
    const problemCheck = await db.query(
      "SELECT id FROM problems WHERE id = $1",
      [id]
    );
    console.log('Problem check result:', problemCheck.rows);
    
    if (problemCheck.rows.length === 0) {
      console.log('Problem not found');
      return res.status(404).json({ error: "Problem not found" });
    }

    // Insert all test cases in a transaction
    const insertedTestCases = [];
    for (let i = 0; i < testCases.length; i++) {
      const { input, expected_output, is_hidden = false } = testCases[i];
      
      if (!input || !expected_output) {
        console.log('Invalid test case:', testCases[i]);
        return res.status(400).json({ 
          error: "Each test case must have input and expected_output",
          testCase: testCases[i]
        });
      }

      console.log('Inserting test case:', i + 1);
      const result = await db.query(
        `INSERT INTO test_cases 
         (problem_id, input, expected_output, is_hidden, order_index)
         VALUES ($1, $2::jsonb, $3::jsonb, $4, $5)
         RETURNING *`,
        [id, JSON.stringify(input), JSON.stringify(expected_output), is_hidden, i]
      );
      insertedTestCases.push(result.rows[0]);
    }

    console.log('Successfully inserted all test cases');
    res.status(201).json(insertedTestCases);
  } catch (err) {
    console.error("Error adding test cases:", err);
    res.status(500).json({ error: "Database error: " + err.message });
  }
});

// Delete a test case
router.delete("/:problemId/test-cases/:testCaseId", async (req, res) => {
  const { problemId, testCaseId } = req.params;
  try {
    const result = await db.query(
      "DELETE FROM test_cases WHERE id = $1 AND problem_id = $2 RETURNING *",
      [testCaseId, problemId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Test case not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error deleting test case:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Update a test case
router.put("/:problemId/test-cases/:testCaseId", async (req, res) => {
  const { problemId, testCaseId } = req.params;
  const { input, expected_output, is_hidden, order_index } = req.body;

  try {
    const result = await db.query(
      `UPDATE test_cases 
       SET input = $1, 
           expected_output = $2, 
           is_hidden = $3,
           order_index = $4
       WHERE id = $5 AND problem_id = $6
       RETURNING *`,
      [input, expected_output, is_hidden, order_index, testCaseId, problemId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Test case not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating test case:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Update user's problem progress
router.put("/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status, userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }

  const isSolved = status === 'solved';

  try {
    // First check if a record exists
    const existingRecord = await db.query(
      `SELECT * FROM user_progress 
       WHERE problem_id = $1 AND user_id = $2`,
      [id, userId]
    );

    let result;
    if (existingRecord.rows.length === 0) {
      // Insert new record
      result = await db.query(
        `INSERT INTO user_progress (problem_id, user_id, solved, last_solved_at)
         VALUES ($1, $2, $3, CASE WHEN $3 THEN CURRENT_TIMESTAMP ELSE NULL END)
         RETURNING *`,
        [id, userId, isSolved]
      );
    } else {
      // Update existing record
      result = await db.query(
        `UPDATE user_progress 
         SET solved = $1,
             last_solved_at = CASE 
               WHEN $1 THEN CURRENT_TIMESTAMP 
               ELSE last_solved_at 
             END
         WHERE problem_id = $2 AND user_id = $3
         RETURNING *`,
        [isSolved, id, userId]
      );
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating user progress:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
