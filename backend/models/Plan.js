const mongoose = require("mongoose");

const PlanSchema = new mongoose.Schema({
  planName: { type: String, required: true },
  goal: { type: String, required: true },
  background: { type: String, required: true },
  preferences: { type: [String], required: true },
  deadline: { type: Date, required: true },
  hoursPerWeek: { type: Number, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Plan = mongoose.model("Plan", PlanSchema);
module.exports = Plan;