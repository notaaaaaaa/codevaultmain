const db = require('../db');

const testCases = [
  {
    "input": "nums = [2,7,11,15], target = 9",
    "expected_output": "[0,1]",
    "is_hidden": false
  },
  {
    "input": "nums = [3,2,4], target = 6",
    "expected_output": "[1,2]",
    "is_hidden": false
  },
  {
    "input": "nums = [3,3], target = 6",
    "expected_output": "[0,1]",
    "is_hidden": false
  },
  {
    "input": "nums = [1,5,3,4], target = 8",
    "expected_output": "[1,3]",
    "is_hidden": false
  },
  {
    "input": "nums = [-1,-2,-3,-4,-5], target = -8",
    "expected_output": "[2,4]",
    "is_hidden": false
  },
  {
    "input": "nums = [0,4,3,0], target = 0",
    "expected_output": "[0,3]",
    "is_hidden": false
  },
  {
    "input": "nums = [1,2,3,4,5,6], target = 11",
    "expected_output": "[4,5]",
    "is_hidden": false
  },
  {
    "input": "nums = [2,5,5,11], target = 10",
    "expected_output": "[1,2]",
    "is_hidden": false
  },
  {
    "input": "nums = [1,2], target = 3",
    "expected_output": "[0,1]",
    "is_hidden": false
  },
  {
    "input": "nums = [10,20,30,40,50], target = 90",
    "expected_output": "[3,4]",
    "is_hidden": false
  },
  {
    "input": "nums = [0,1,2,3,4,5], target = 1",
    "expected_output": "[0,1]",
    "is_hidden": false
  },
  {
    "input": "nums = [1,3,4,2], target = 6",
    "expected_output": "[1,2]",
    "is_hidden": false
  },
  {
    "input": "nums = [5,75,25], target = 100",
    "expected_output": "[1,2]",
    "is_hidden": false
  },
  {
    "input": "nums = [-10,-1,-18,-19], target = -19",
    "expected_output": "[1,2]",
    "is_hidden": false
  },
  {
    "input": "nums = [2,4,6,8], target = 10",
    "expected_output": "[1,2]",
    "is_hidden": false
  },
  {
    "input": "nums = [1,1,1,2,3], target = 4",
    "expected_output": "[2,4]",
    "is_hidden": false
  },
  {
    "input": "nums = [1,9,7,8], target = 15",
    "expected_output": "[1,2]",
    "is_hidden": false
  },
  {
    "input": "nums = [1,2,3,4,4], target = 8",
    "expected_output": "[3,4]",
    "is_hidden": false
  },
  {
    "input": "nums = [0,2,4,6,8,10], target = 12",
    "expected_output": "[2,5]",
    "is_hidden": false
  },
  {
    "input": "nums = [1,2,3,4,5,6,7,8,9], target = 17",
    "expected_output": "[7,8]",
    "is_hidden": false
  }
];

async function addTestCases(problemId) {
  try {
    // First verify that the problem exists
    const problemCheck = await db.query(
      "SELECT id FROM problems WHERE id = $1",
      [problemId]
    );
    
    if (problemCheck.rows.length === 0) {
      console.error('Problem not found');
      process.exit(1);
    }

    // Insert all test cases
    for (let i = 0; i < testCases.length; i++) {
      const { input, expected_output, is_hidden } = testCases[i];
      await db.query(
        `INSERT INTO test_cases 
         (problem_id, input, expected_output, is_hidden, order_index)
         VALUES ($1, $2, $3, $4, $5)`,
        [problemId, input, expected_output, is_hidden, i]
      );
      console.log(`Added test case ${i + 1}/${testCases.length}`);
    }

    console.log('All test cases added successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error adding test cases:', err);
    process.exit(1);
  }
}

// Get problem ID from command line argument
const problemId = process.argv[2];
if (!problemId) {
  console.error('Please provide a problem ID');
  process.exit(1);
}

addTestCases(problemId); 