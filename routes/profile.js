const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const db = require("../config/db");
const multer = require("multer");
const path = require("path");


const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Make sure this folder exists
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error("Only images are allowed"));
  },
});

// router.get("/profile", authenticateToken, async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const [rows] = await db.query("SELECT id, username, pay FROM users WHERE id = ?", [userId]);
//     if (rows.length === 0) return res.status(404).json({ message: "User not found" });
//     res.json(rows[0]);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// });

router.get("/profile", authenticateToken, async (req, res) => {
  console.log("req.user:", req.user)
  const userId = req.user.id;
  try {
    const [users] = await db.query(
      "SELECT id, username, pay, profile_image FROM users WHERE id = ?",
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const [equipment] = await db.query(
      "SELECT * FROM equipment WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    const [links] = await db.query(
      "SELECT * FROM links WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    res.json({
      ...users[0],
      equipment,
      links,
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/updatePay", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { pay } = req.body;
    if (pay === undefined) return res.status(400).json({ message: "Pay value is required" });

    const [result] = await db.query("UPDATE users SET pay = ? WHERE id = ?", [pay, userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

    res.json({ message: "Pay updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/profile/image", authenticateToken, upload.single("image"), async (req, res) => {
  try {
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ message: "No image provided" });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    
    await db.query("UPDATE users SET profile_image = ? WHERE id = ?", [imageUrl, userId]);

    res.json({ message: "Profile image updated", profileImage: imageUrl });
  } catch (error) {
    console.error("Error updating profile image:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// =============================================
// EQUIPMENT ROUTES
// =============================================

// Get all equipment for user
router.get("/equipment", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query(
      "SELECT * FROM equipment WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    res.json(rows);
  } catch (error) {
    console.error("Error fetching equipment:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Add equipment
router.post("/equipment", authenticateToken, upload.single("photo"), async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, description, link } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const photo = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await db.query(
      "INSERT INTO equipment (user_id, name, description, photo, link) VALUES (?, ?, ?, ?, ?)",
      [userId, name, description || null, photo, link || null]
    );

    res.status(201).json({
      id: result.insertId,
      name,
      description,
      photo,
      link,
    });
  } catch (error) {
    console.error("Error adding equipment:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete equipment
router.delete("/equipment/:id", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Verify ownership before deleting
    const [rows] = await db.query(
      "SELECT * FROM equipment WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Equipment not found" });
    }

    await db.query("DELETE FROM equipment WHERE id = ?", [id]);

    res.json({ message: "Equipment deleted" });
  } catch (error) {
    console.error("Error deleting equipment:", error);
    res.status(500).json({ message: "Server error" });
  }
});


// =============================================
// LINKS ROUTES
// =============================================

// Get all links for user
router.get("/links", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query(
      "SELECT * FROM links WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    res.json(rows);
  } catch (error) {
    console.error("Error fetching links:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Add link
router.post("/links", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, url } = req.body;

    if (!title || !url) {
      return res.status(400).json({ message: "Title and URL are required" });
    }

    const [result] = await db.query(
      "INSERT INTO links (user_id, title, url) VALUES (?, ?, ?)",
      [userId, title, url]
    );

    res.status(201).json({
      id: result.insertId,
      title,
      url,
    });
  } catch (error) {
    console.error("Error adding link:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete link
router.delete("/links/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [rows] = await db.query(
      "SELECT * FROM links WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Link not found" });
    }

    await db.query("DELETE FROM links WHERE id = ?", [id]);

    res.json({ message: "Link deleted" });
  } catch (error) {
    console.error("Error deleting link:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
