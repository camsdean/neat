require('dotenv').config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());
const { authenticateToken } = require("./middleware/auth");

// MySQL connection pool
const db = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DB,
});

// Test DB connection
db.getConnection()
  .then(conn => {
    console.log("Connected to MySQL");
    conn.release();
  })
  .catch(err => console.error("DB connection error:", err));

// -------- REGISTER ROUTE --------
app.post("/register", async (req, res) => {
  try {
    const { username, password, pay } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }

    // Check if user already exists
    const [existing] = await db.query("SELECT * FROM users WHERE username = ?", [username]);
    if (existing.length > 0) {
      return res.status(400).json({ message: "Username already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    await db.query("INSERT INTO users (username, password, pay) VALUES (?, ?, ?)", [username, hashedPassword]);
    res.json({ message: "User registered successfully!" });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------- LOGIN ROUTE --------
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }

    // Fetch user from DB
    const [rows] = await db.query("SELECT * FROM users WHERE username = ?", [username]);

    if (rows.length === 0) {
      return res.status(401).json({ message: "User not found" });
    }

    const user = rows[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    // Create JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------- PROFILE ROUTE --------
app.get("/profile", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user info from database
    const [rows] = await db.query("SELECT id, username, pay FROM users WHERE id = ?", [decoded.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(rows[0]); // return user row
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(401).json({ message: "Invalid or expired token" });
  }
});

// -------- PAY ROUTE --------
app.put("/updatePay", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { pay } = req.body;

    if (pay === undefined) {
      return res.status(400).json({ message: "Pay value is required" });
    }

    // Use MySQL query with placeholders
    const [result] = await db.query("UPDATE users SET pay = ? WHERE id = ?", [pay, userId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "Pay updated successfully" });
  } catch (err) {
    console.error("Error updating pay:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------- TEST ROUTE --------
app.get("/hello", (req, res) => {
  res.json({ message: "Hello from Node.js backend!" });
});

// -------- START SERVER --------
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
