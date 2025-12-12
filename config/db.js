const mysql = require("mysql2/promise");

const db = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DB,
});

db.getConnection()
  .then(conn => {
    console.log("Connected to MySQL");
    conn.release();
  })
  .catch(err => console.error("DB connection error:", err));

module.exports = db;