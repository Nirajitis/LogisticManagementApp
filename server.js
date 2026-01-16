const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Load = require('./models/Load');
const app = express();

app.use(express.json());
app.use(cors()); // ✅ allow frontend (127.0.0.1:5500) to call backend (localhost:5000)

// ✅ Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/logisticsDB")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// Sample route
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// ✅ Create load
app.post('/api/loads', async (req, res) => {
  try {
    const newLoad = new Load({
      ...req.body,
      status: "Pending" // ✅ ensures it's always set
    });
    await newLoad.save();
    res.status(201).json({ message: "Load created successfully", load: newLoad });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// ✅ Get all loads
app.get("/api/loads", async (req, res) => {
  try {
    const loads = await Load.find();
    res.json(loads);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Update load by ID
app.put("/api/loads/:id", async (req, res) => {
  try {
    const updatedLoad = await Load.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedLoad);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Delete load by ID
app.delete("/api/loads/:id", async (req, res) => {
  try {
    await Load.findByIdAndDelete(req.params.id);
    res.json({ message: "Load deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));