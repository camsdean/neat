require('dotenv').config();

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors())
app.use(express.json());
const PORT = 3000;

const db = mysql.createConnection({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DB,
});

db.connect(err => {
    if (err) {
        console.error('DB connect error:', err);
        return;
    }
    console.log('Connected to MySQL');
});

app.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
    }

    const sql = "INSERT INTO users (username, password) VALUES (?, ?)";
    db.query(sql, [username, password], (err, result) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "User registered successfully!" });
    });
});

app.get("/hello", (req, res) =>{
    res.json({ message: "Hello from Node.js backend!" });
});

app.post("/echo", (req, res) =>{
    res.json({youSent: req.body});
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});