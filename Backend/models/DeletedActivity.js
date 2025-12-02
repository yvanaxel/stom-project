// models/DeletedActivity.js
const mongoose = require("mongoose");

const deletedActivitySchema = new mongoose.Schema({
  originalActivityId: String,
  actionType: String,
  entity: String,
  description: String,
  performedBy: String,
  timestamp: Date,
  dataSnapshot: Object,
  deletedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("DeletedActivity", deletedActivitySchema);
