require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const authRoutes = require("./routes/auth");
const profileRoutes = require("./routes/profile");
const payRoutes = require("./routes/profile");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Mount routes
app.use(authRoutes);
app.use(profileRoutes);
app.use(payRoutes);

// Test route
app.get("/hello", (req, res) => res.json({ message: "Hello from backend!" }));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));