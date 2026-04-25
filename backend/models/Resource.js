const mongoose = require("mongoose");

const ResourceSchema = new mongoose.Schema({
  planId: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },
  category: { type: String, enum: ["articles", "blogs", "videos", "courses"], required: true },
  title: { type: String, required: true },
  url: { type: String, required: true },
  content: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

const Resource = mongoose.model("Resource", ResourceSchema);
module.exports = Resource;