require("dotenv").config();
const express = require("express");
const connectDB = require("./db");
const User = require("./models/User");

const app = express();
app.use(express.json());

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isValidUuid = (id) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

// Create
app.post("/users", async (req, res) => {
  try {
    const { name, email, age } = req.body;

    if (!name || !isValidEmail(email) || !Number.isInteger(age)) {
      return res.status(400).json({ error: "Invalid name, email or age" });
    }

    const user = await User.create({ name, email, age });
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Email already exists" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

// Read all
app.get("/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// Read one
app.get("/users/:id", async (req, res) => {
  if (!isValidUuid(req.params.id)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

// Update
app.put("/users/:id", async (req, res) => {
  if (!isValidUuid(req.params.id)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Email already exists" });
    }
    res.status(400).json({ error: err.message });
  }
});

// Delete
app.delete("/users/:id", async (req, res) => {
  if (!isValidUuid(req.params.id)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.status(204).end();
});

// Start server after DB connects
const PORT = process.env.PORT || 3000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  });