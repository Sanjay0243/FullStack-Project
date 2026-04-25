const express = require("express");
const router = express.Router();
const Plan = require("../models/Plan");
const Resource = require("../models/Resource");

router.get("/", async (req, res) => {
  try {
    const plans = await Plan.find({ userId: req.user.id });
    res.json(plans);
  } catch (error) {
    console.error("Error fetching plans:", error);
    res.status(500).json({ error: error.message });
  }
});

router.post("/add", async (req, res) => {
  try {
    const newPlan = new Plan({ ...req.body, userId: req.user.id });
    await newPlan.save();
    res.status(201).json({ message: "Plan saved successfully!", plan: newPlan });
  } catch (error) {
    console.error("Error saving plan:", error);
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const plan = await Plan.findOne({ _id: req.params.id, userId: req.user.id });
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }
    res.json(plan);
  } catch (error) {
    console.error("Error fetching plan:", error);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deletedPlan = await Plan.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deletedPlan) {
      return res.status(404).json({ message: "Plan not found" });
    }
    await Resource.deleteMany({ planId: req.params.id }); // Delete associated resources
    res.status(200).json({ message: "Plan and resources deleted successfully" });
  } catch (error) {
    console.error("Error deleting plan:", error);
    res.status(500).json({ error: "Failed to delete plan" });
  }
});

module.exports = router;