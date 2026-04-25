const express = require("express");
const mongoose = require("mongoose");
const axios = require("axios");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const planRoutes = require("./routes/Plans");
const resourceRoutes = require("./routes/Resources");

const app = express();
const PORT = 5000;
const JWT_SECRET = "your-secret-key"; // Replace with secure key in production

app.use(cors({ 
  origin: "http://localhost:5173", 
  methods: ["GET", "POST", "DELETE"], 
  allowedHeaders: ["Content-Type", "Authorization"] 
}));
app.use(express.json({ limit: "10mb" }));

mongoose
  .connect("mongodb://localhost:27017/ai_tutor")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// User Schema
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
});
const User = mongoose.model("User", UserSchema);

// Middleware to verify JWT
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// User Routes
app.post("/api/users/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });
    res.status(201).json({ token });
  } catch (error) {
    res.status(400).json({ message: "Email already exists" });
  }
});

app.post("/api/users/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });
    res.json({ token });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Protected Routes
app.use("/api/plans", authMiddleware, planRoutes);
app.use("/api/resources", authMiddleware, resourceRoutes);

app.post("/api/fetch-resources", authMiddleware, async (req, res) => {
  try {
    const response = await axios.post("http://127.0.0.1:5001/fetch-resources", req.body);
    res.json(response.data);
  } catch (error) {
    console.error("Error fetching resources:", error);
    res.status(500).json({ error: "Error fetching resources" });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));