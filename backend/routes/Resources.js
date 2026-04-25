const express = require("express");
const router = express.Router();
const Resource = require("../models/Resource");
const Plan = require("../models/Plan");

router.post("/add", async (req, res) => {
  try {
    const plan = await Plan.findOne({ _id: req.body[0].planId, userId: req.user.id });
    if (!plan) return res.status(404).json({ message: "Plan not found" });
    const resources = await Resource.insertMany(req.body);
    res.status(201).json({ message: "Resources saved successfully", resources });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/plan/:planId", async (req, res) => {
  try {
    const plan = await Plan.findOne({ _id: req.params.planId, userId: req.user.id });
    if (!plan) return res.status(404).json({ message: "Plan not found" });
    const resources = await Resource.find({ planId: req.params.planId });
    res.json(resources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;