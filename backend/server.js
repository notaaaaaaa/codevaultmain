// backend/server.js

const express = require("express");
const cors = require("cors");
const userRoutes = require("./routes/user");
const problemsRoutes = require("./routes/problems");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/users", userRoutes);
app.use("/api/problems", problemsRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`)); 